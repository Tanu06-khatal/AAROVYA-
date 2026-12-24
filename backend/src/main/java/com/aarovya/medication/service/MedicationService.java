package com.aarovya.medication.service;

import java.time.LocalDate;
import java.time.Instant;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.medication.dto.*;
import com.aarovya.medication.entity.*;
import com.aarovya.medication.enums.*;

import com.aarovya.medication.repository.MedicationRepository;
import com.aarovya.medication.repository.MedicationScheduleRepository;
import com.aarovya.medication.repository.DoseReportRepository;

import com.aarovya.consultation.entity.PrescriptionItem;
import com.aarovya.consultation.enums.PrescriptionStatus;

import com.aarovya.common.dto.PageResponse;
import com.aarovya.common.util.DateTimeUtils;
import com.aarovya.common.util.ValidationUtils;
import com.aarovya.common.util.PaginationUtils;

import com.aarovya.clinical.exception.BadRequestException;
import com.aarovya.clinical.exception.ConflictException;
import com.aarovya.clinical.exception.ForbiddenException;
import com.aarovya.clinical.exception.ResourceNotFoundException;

import com.aarovya.integration.IdentityGateway;
import com.aarovya.integration.AuditGateway;

import com.aarovya.security.CurrentUserService;
import com.aarovya.security.AuthorizationService;
import com.aarovya.security.PatientAccessPermission;

import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;


@Service
@Transactional(readOnly = true)
public class MedicationService {

    // ==========================================
    // DEPENDENCIES
    // ==========================================

    private final MedicationRepository
            medicationRepository;

    private final MedicationScheduleRepository
            scheduleRepository;

    private final DoseReportRepository
            doseReportRepository;

    private final CurrentUserService
            currentUserService;

    private final AuthorizationService
            authorizationService;

    private final IdentityGateway
            identityGateway;

    private final AuditGateway
            auditGateway;

    private final EntityManager
            entityManager;

    private final MedicationReminderService reminderService;


    // ==========================================
    // CONSTRUCTOR INJECTION
    // ==========================================

    public MedicationService(
            MedicationRepository medicationRepository,
            MedicationScheduleRepository scheduleRepository,
            DoseReportRepository doseReportRepository,
            CurrentUserService currentUserService,
            AuthorizationService authorizationService,
            IdentityGateway identityGateway,
            AuditGateway auditGateway,
            EntityManager entityManager,
            MedicationReminderService reminderService) {

        this.medicationRepository =
                medicationRepository;

        this.scheduleRepository =
                scheduleRepository;

        this.doseReportRepository =
                doseReportRepository;

        this.currentUserService =
                currentUserService;

        this.authorizationService =
                authorizationService;

        this.identityGateway =
                identityGateway;

        this.auditGateway =
                auditGateway;

        this.entityManager =
                entityManager;

        this.reminderService = reminderService;
    }


    // ==========================================
    // 1. CREATE MEDICATION
    // ==========================================

    @Transactional
    public MedicationResponse createMedication(
            Long patientId,
            MedicationRequest request) {

        requirePatientAccess(
                patientId,
                PatientAccessPermission.MEDICATION_MANAGE);

        ValidationUtils.requireNonNull(
                request,
                "Medication request");

        MedicationSource source =
                ValidationUtils.requireNonNull(
                        request.getSource(),
                        "Medication source");

        LocalDate startDate =
                ValidationUtils.requireNonNull(
                        request.getStartDate(),
                        "Medication start date");

        LocalDate endDate =
                request.getEndDate();

        validateDateRange(
                startDate,
                endDate);

        PrescriptionItem prescriptionItem = null;

        String medicineName;

        String dosage;


        // Prescription-based medication

        if (source == MedicationSource.PRESCRIPTION) {

            ValidationUtils.requirePositiveId(
                    request.getPrescriptionItemId(),
                    "Prescription item ID");

            authorizationService
                .requirePatientOrGuardianAccess(
                    patientId,
                    PatientAccessPermission.PRESCRIPTION_READ);

            prescriptionItem =
                    entityManager.find(
                            PrescriptionItem.class,
                            request.getPrescriptionItemId());

            if (prescriptionItem == null

                    || prescriptionItem.getPrescription()
                        .getStatus()
                        != PrescriptionStatus.ISSUED

                    || !Objects.equals(
                        prescriptionItem.getPrescription()
                            .getConsultation()
                            .getAppointment()
                            .getPatientId(),
                        patientId)) {

                throw new ResourceNotFoundException(
                        "Issued prescription item not found");
            }

            medicineName =
                    prescriptionItem.getMedicineName();

            dosage =
                    prescriptionItem.getDosage();

            if (request.getMedicineName() != null
                    && !medicineName.equals(
                        request.getMedicineName().strip())) {

                throw new BadRequestException(
                        "Medicine name must match prescription");
            }

            if (request.getDosage() != null
                    && !dosage.equals(
                        request.getDosage().strip())) {

                throw new BadRequestException(
                        "Dosage must match prescription");
            }

        } else {

            // Patient-reported medication

            if (request.getPrescriptionItemId() != null) {

                throw new BadRequestException(
                        "Patient-reported medication cannot reference a prescription item");
            }

            medicineName =
                    ValidationUtils.normalizeRequiredText(
                            request.getMedicineName(),
                            200,
                            "Medicine name");

            dosage =
                    ValidationUtils.normalizeRequiredText(
                            request.getDosage(),
                            100,
                            "Dosage");
        }


        // Create medication entity

        Medication medication =
                new Medication();

        medication.setPatientId(
                patientId);

        medication.setPrescriptionItem(
                prescriptionItem);

        medication.setMedicineName(
                medicineName);

        medication.setDosage(
                dosage);

        medication.setSource(
                source);

        medication.setStartDate(
                startDate);

        medication.setEndDate(
                endDate);

        medication.setStatus(
                MedicationStatus.ACTIVE);

        medication.setCreatedAt(
                DateTimeUtils.nowUtc());


        // Save medication

        Medication saved =
                medicationRepository.saveAndFlush(
                        medication);

        recordAudit(
                patientId,
                "MEDICATION",
                saved.getMedicationId(),
                "MEDICATION_CREATED");

        return toMedicationResponse(saved);
    }


    // ==========================================
    // 2. GET PATIENT MEDICATIONS
    // ==========================================

    public java.util.List<MedicationScheduleResponse> getMedicationSchedules(Long medicationId) {
        ValidationUtils.requirePositiveId(medicationId, "Medication ID");
        Medication medication = medicationRepository.findById(medicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Medication not found"));
        requirePatientAccess(medication.getPatientId(), PatientAccessPermission.MEDICATION_READ);
        return scheduleRepository.findByMedication_MedicationIdOrderByDoseTimeAsc(medicationId)
                .stream().map(this::toScheduleResponse).toList();
    }

    public PageResponse<MedicationResponse> getMedications(
            Long patientId,
            MedicationStatus status,
            int page,
            int size) {

        requirePatientAccess(
                patientId,
                PatientAccessPermission.MEDICATION_READ);

        Pageable pageable =
                PaginationUtils.create(
                        page,
                        size);

        if (pageable.getOffset() > Integer.MAX_VALUE) {

            throw new BadRequestException(
                    "Page offset is too large");
        }

        String condition =
                status == null
                    ? ""
                    : " AND m.status = :status";

        var query =
                entityManager.createQuery(

                    "SELECT m FROM Medication m "
                    + "WHERE m.patientId = :patientId"
                    + condition
                    + " ORDER BY m.createdAt DESC,"
                    + " m.medicationId DESC",

                    Medication.class);

        var countQuery =
                entityManager.createQuery(

                    "SELECT COUNT(m) FROM Medication m "
                    + "WHERE m.patientId = :patientId"
                    + condition,

                    Long.class);

        query.setParameter(
                "patientId",
                patientId);

        countQuery.setParameter(
                "patientId",
                patientId);

        if (status != null) {

            query.setParameter(
                    "status",
                    status);

            countQuery.setParameter(
                    "status",
                    status);
        }

        List<MedicationResponse> responses =
                query.setFirstResult(
                        (int) pageable.getOffset())

                    .setMaxResults(
                        pageable.getPageSize())

                    .getResultList()

                    .stream()

                    .map(this::toMedicationResponse)

                    .toList();

        return PageResponse.from(
                new PageImpl<>(
                        responses,
                        pageable,
                        countQuery.getSingleResult()));
    }


    // ==========================================
    // 3. UPDATE MEDICATION
    // ==========================================

    @Transactional
    public MedicationResponse updateMedication(
            Long medicationId,
            MedicationUpdateRequest request) {

        ValidationUtils.requireNonNull(
                request,
                "Medication update request");

        Medication medication =
                lockMedication(medicationId);

        requirePatientAccess(
                medication.getPatientId(),
                PatientAccessPermission.MEDICATION_MANAGE);

        if (request.getMedicineName() == null
                && request.getDosage() == null
                && request.getEndDate() == null
                && request.getStatus() == null) {

            throw new BadRequestException(
                    "At least one update field is required");
        }

        if (medication.getStatus()
                != MedicationStatus.ACTIVE) {

            throw new ConflictException(
                    "Completed or discontinued medication cannot be modified");
        }


        // Protect prescription details

        if (medication.getSource()
                == MedicationSource.PRESCRIPTION

                && (request.getMedicineName() != null
                    || request.getDosage() != null)) {

            throw new ConflictException(
                    "Prescription medicine and dosage cannot be changed");
        }


        // Protect historical dose details

        if (request.getMedicineName() != null
                || request.getDosage() != null) {

            Long scheduleCount =
                    entityManager.createQuery(
                        """
                        SELECT COUNT(s)
                        FROM MedicationSchedule s
                        WHERE s.medication.medicationId = :id
                        """,
                        Long.class)

                        .setParameter(
                                "id",
                                medicationId)

                        .getSingleResult();

            if (scheduleCount > 0) {

                throw new ConflictException(
                        "Create a new medication entry to change scheduled medicine or dosage");
            }
        }

        if (request.getMedicineName() != null) {

            medication.setMedicineName(
                    ValidationUtils.normalizeRequiredText(
                            request.getMedicineName(),
                            200,
                            "Medicine name"));
        }

        if (request.getDosage() != null) {

            medication.setDosage(
                    ValidationUtils.normalizeRequiredText(
                            request.getDosage(),
                            100,
                            "Dosage"));
        }


        // Update medication end date

        if (request.getEndDate() != null) {

            validateDateRange(
                    medication.getStartDate(),
                    request.getEndDate());

            Long invalidReports =
                    entityManager.createQuery(
                        """
                        SELECT COUNT(d)
                        FROM DoseReport d
                        WHERE d.schedule.medication.medicationId = :id
                        AND d.scheduledAt > :boundary
                        """,
                        Long.class)

                        .setParameter(
                                "id",
                                medicationId)

                        .setParameter(
                                "boundary",
                                request.getEndDate()
                                    .plusDays(2)
                                    .atStartOfDay()
                                    .atOffset(
                                        java.time.ZoneOffset.UTC))

                        .getSingleResult();

            // Do not shorten a medication with existing
            // dose history without explicit reconciliation.

            Long reportCount =
                    entityManager.createQuery(
                        """
                        SELECT COUNT(d)
                        FROM DoseReport d
                        WHERE d.schedule.medication.medicationId = :id
                        """,
                        Long.class)

                        .setParameter(
                                "id",
                                medicationId)

                        .getSingleResult();

            if (invalidReports > 0
                    || (reportCount > 0

                        && (medication.getEndDate() == null

                            || request.getEndDate().isBefore(
                                medication.getEndDate())))) {

                throw new ConflictException(
                        "Medication date reduction requires dose history reconciliation");
            }

            medication.setEndDate(
                    request.getEndDate());

            cancelPendingReminders(
                    medicationId);
        }


        // Update medication status

        if (request.getStatus() != null) {

            medication.setStatus(
                    request.getStatus());

            if (request.getStatus()
                    != MedicationStatus.ACTIVE) {

                deactivateSchedules(
                        medicationId);

                cancelPendingReminders(
                        medicationId);
            }
        }

        Medication saved =
                medicationRepository.saveAndFlush(
                        medication);

        recordAudit(
                saved.getPatientId(),
                "MEDICATION",
                medicationId,
                "MEDICATION_UPDATED");

        if (request.getEndDate() != null
                && saved.getStatus() == MedicationStatus.ACTIVE) {
            regenerateMedicationReminders(medicationId);
        }

        return toMedicationResponse(saved);
    }


    // ==========================================
    // 4. CREATE MEDICATION SCHEDULE
    // ==========================================

    @Transactional
    public MedicationScheduleResponse createSchedule(
            Long medicationId,
            MedicationScheduleRequest request) {

        ValidationUtils.requireNonNull(
                request,
                "Medication schedule request");

        Medication medication =
                lockMedication(medicationId);

        requirePatientAccess(
                medication.getPatientId(),
                PatientAccessPermission.MEDICATION_MANAGE);

        requireActiveMedication(
                medication);

        LocalTime doseTime =
                ValidationUtils.requireNonNull(
                        request.getDoseTime(),
                        "Dose time");

        String timezone =
                validateTimezone(
                        request.getTimezone());

        String frequency =
                validateFrequency(
                        request.getFrequency());

        LocalDate effectiveFrom =
                ValidationUtils.requireNonNull(
                        request.getEffectiveFrom(),
                        "Effective start date");

        LocalDate effectiveUntil =
                request.getEffectiveUntil();

        if (effectiveUntil == null) {

            effectiveUntil =
                    medication.getEndDate();
        }

        validateScheduleDates(
                medication,
                effectiveFrom,
                effectiveUntil,
                timezone);

        requireNoOverlappingSchedule(
                medicationId,
                doseTime,
                timezone,
                effectiveFrom,
                effectiveUntil,
                null);

        MedicationSchedule schedule =
                new MedicationSchedule();

        schedule.setMedication(
                medication);

        schedule.setDoseTime(
                doseTime);

        schedule.setTimezone(
                timezone);

        schedule.setFrequency(
                frequency);

        schedule.setEffectiveFrom(
                effectiveFrom);

        schedule.setEffectiveUntil(
                effectiveUntil);

        schedule.setStatus(
                ScheduleStatus.ACTIVE);

        MedicationSchedule saved =
                scheduleRepository.saveAndFlush(
                        schedule);

        recordAudit(
                medication.getPatientId(),
                "MEDICATION_SCHEDULE",
                saved.getScheduleId(),
                "MEDICATION_SCHEDULE_CREATED");

        reminderService.generateReminders(saved.getScheduleId());

        return toScheduleResponse(saved);
    }


    // ==========================================
    // 5. UPDATE MEDICATION SCHEDULE
    // ==========================================

    @Transactional
    public MedicationScheduleResponse updateSchedule(
            Long scheduleId,
            MedicationScheduleUpdateRequest request) {

        ValidationUtils.requireNonNull(
                request,
                "Schedule update request");

        MedicationSchedule schedule =
                lockSchedule(scheduleId);

        Medication medication =
                schedule.getMedication();

        requirePatientAccess(
                medication.getPatientId(),
                PatientAccessPermission.MEDICATION_MANAGE);

        if (schedule.getStatus()
                != ScheduleStatus.ACTIVE) {

            throw new ConflictException(
                    "Inactive schedule cannot be modified");
        }

        requireActiveMedication(
                medication);

        boolean hasChanges =
                request.getDoseTime() != null
                || request.getTimezone() != null
                || request.getFrequency() != null
                || request.getEffectiveFrom() != null
                || request.getEffectiveUntil() != null;

        if (!hasChanges
                && request.getStatus() == null) {

            throw new BadRequestException(
                    "At least one update field is required");
        }


        // Deactivate schedule

        if (request.getStatus()
                == ScheduleStatus.INACTIVE) {

            if (hasChanges) {

                throw new BadRequestException(
                        "Deactivate or revise a schedule separately");
            }

            closeSchedule(
                    schedule);

            scheduleRepository.saveAndFlush(
                    schedule);

            cancelScheduleReminders(
                    scheduleId);

            recordAudit(
                    medication.getPatientId(),
                    "MEDICATION_SCHEDULE",
                    scheduleId,
                    "MEDICATION_SCHEDULE_DEACTIVATED");

            return toScheduleResponse(schedule);
        }

        if (!hasChanges) {

            return toScheduleResponse(schedule);
        }


        // Prevent branching from an already revised schedule.
        if (scheduleRepository.existsByPreviousSchedule_ScheduleId(scheduleId)) {
            throw new ConflictException(
                    "Revise the latest schedule instead");
        }

        // Create future schedule revision

        LocalTime doseTime =
                request.getDoseTime() == null
                    ? schedule.getDoseTime()
                    : request.getDoseTime();

        String timezone =
                request.getTimezone() == null
                    ? schedule.getTimezone()
                    : validateTimezone(
                        request.getTimezone());

        // Timezone changes require separate reconciliation.

        if (!timezone.equals(
                schedule.getTimezone())) {

            throw new ConflictException(
                    "Deactivate and create a new schedule to change timezone");
        }

        String frequency =
                request.getFrequency() == null
                    ? schedule.getFrequency()
                    : validateFrequency(
                        request.getFrequency());

        LocalDate tomorrow =
                LocalDate.now(
                        ZoneId.of(timezone))
                        .plusDays(1);

        LocalDate effectiveFrom =
                request.getEffectiveFrom() == null
                    ? tomorrow
                    : request.getEffectiveFrom();

        if (effectiveFrom.isBefore(tomorrow)) {

            throw new BadRequestException(
                    "Schedule revisions must begin tomorrow or later");
        }

        if (!effectiveFrom.isAfter(
                schedule.getEffectiveFrom())) {

            throw new ConflictException(
                    "Revision must start after the original schedule");
        }

        LocalDate effectiveUntil =
                request.getEffectiveUntil() == null
                    ? schedule.getEffectiveUntil()
                    : request.getEffectiveUntil();

        if (effectiveUntil == null) {

            effectiveUntil =
                    medication.getEndDate();
        }

        validateScheduleDates(
                medication,
                effectiveFrom,
                effectiveUntil,
                timezone);

        requireNoOverlappingSchedule(
                medication.getMedicationId(),
                doseTime,
                timezone,
                effectiveFrom,
                effectiveUntil,
                scheduleId);

        LocalDate oldEndDate =
                effectiveFrom.minusDays(1);

        if (schedule.getEffectiveUntil() != null
                && schedule.getEffectiveUntil()
                    .isBefore(oldEndDate)) {

            oldEndDate =
                    schedule.getEffectiveUntil();
        }

        schedule.setEffectiveUntil(
                oldEndDate);

        scheduleRepository.saveAndFlush(
                schedule);

        cancelScheduleReminders(
                scheduleId);


        // Create revised schedule

        MedicationSchedule revision =
                new MedicationSchedule();

        revision.setMedication(
                medication);

        revision.setPreviousSchedule(
                schedule);

        revision.setDoseTime(
                doseTime);

        revision.setTimezone(
                timezone);

        revision.setFrequency(
                frequency);

        revision.setEffectiveFrom(
                effectiveFrom);

        revision.setEffectiveUntil(
                effectiveUntil);

        revision.setStatus(
                ScheduleStatus.ACTIVE);

        MedicationSchedule saved =
                scheduleRepository.saveAndFlush(
                        revision);

        recordAudit(
                medication.getPatientId(),
                "MEDICATION_SCHEDULE",
                saved.getScheduleId(),
                "MEDICATION_SCHEDULE_REVISED");

        // Restore valid future occurrences of the original schedule.
        reminderService.generateReminders(scheduleId);
        reminderService.generateReminders(saved.getScheduleId());

        return toScheduleResponse(saved);
    }


    // ==========================================
    // 6. GET PATIENT DOSE EVENTS
    // ==========================================

    public PageResponse<DoseEventResponse> getDoseEvents(
            Long patientId,
            LocalDate fromDate,
            LocalDate toDate,
            int page,
            int size) {

        requirePatientAccess(
                patientId,
                PatientAccessPermission.MEDICATION_READ);

        ValidationUtils.requireNonNull(
                fromDate,
                "From date");

        ValidationUtils.requireNonNull(
                toDate,
                "To date");

        validateDateRange(
                fromDate,
                toDate);

        if (java.time.temporal.ChronoUnit.DAYS.between(
                fromDate,
                toDate) > 30) {

            throw new BadRequestException(
                    "Maximum dose event range is 31 days");
        }

        Pageable pageable =
                PaginationUtils.create(
                        page,
                        size);

        List<MedicationSchedule> schedules =
                entityManager.createQuery(
                    """
                    SELECT s
                    FROM MedicationSchedule s
                    JOIN FETCH s.medication m
                    WHERE m.patientId = :patientId
                    AND s.effectiveFrom <= :toDate
                    AND (
                        s.effectiveUntil IS NULL
                        OR s.effectiveUntil >= :fromDate
                    )
                    """,
                    MedicationSchedule.class)

                    .setParameter(
                            "patientId",
                            patientId)

                    .setParameter(
                            "fromDate",
                            fromDate)

                    .setParameter(
                            "toDate",
                            toDate)

                    .setMaxResults(1001)

                    .getResultList();

        if (schedules.size() > 1000) {

            throw new BadRequestException(
                    "Too many schedules; request a smaller date range");
        }

        // UTC bounds include every local occurrence across supported time zones.
        record DoseOccurrence(Long scheduleId, Instant instant) {}
        Map<DoseOccurrence, DoseReport> reports = new HashMap<>();
        if (!schedules.isEmpty()) {
            List<Long> scheduleIds = schedules.stream()
                    .map(MedicationSchedule::getScheduleId).toList();
            OffsetDateTime startTime = fromDate.minusDays(1).atStartOfDay()
                    .atOffset(ZoneOffset.UTC);
            OffsetDateTime endTime = toDate.plusDays(2).atStartOfDay()
                    .atOffset(ZoneOffset.UTC);
            for (DoseReport report : doseReportRepository.findReportsForSchedulesBetween(
                    scheduleIds, startTime, endTime)) {
                reports.put(new DoseOccurrence(report.getSchedule().getScheduleId(),
                        report.getScheduledAt().toInstant()), report);
            }
        }

        List<DoseEventResponse> events =
                new ArrayList<>();

        OffsetDateTime now =
                DateTimeUtils.nowUtc();

        for (MedicationSchedule schedule : schedules) {

            Medication medication =
                    schedule.getMedication();

            ZoneId zone =
                    ZoneId.of(
                            schedule.getTimezone());

            for (LocalDate date = fromDate;
                    !date.isAfter(toDate);
                    date = date.plusDays(1)) {

                if (!isScheduledDate(
                        schedule,
                        date)) {

                    continue;
                }

                OffsetDateTime scheduledAt =
                        date.atTime(
                                schedule.getDoseTime())

                            .atZone(zone)

                            .toOffsetDateTime();

                DoseReport report = reports.get(new DoseOccurrence(
                        schedule.getScheduleId(), scheduledAt.toInstant()));

                // Suppress unreported future events
                // for stopped schedules or medications.

                if (report == null

                        && (schedule.getStatus()
                            != ScheduleStatus.ACTIVE

                            || medication.getStatus()
                                != MedicationStatus.ACTIVE)) {

                    continue;
                }

                String doseStatus =
                        report == null
                            ? (scheduledAt.isAfter(now)
                                ? "UPCOMING"
                                : "UNREPORTED")
                            : report.getDoseStatus().name();

                events.add(
                        new DoseEventResponse(

                            report == null
                                ? null
                                : report.getDoseReportId(),

                            schedule.getScheduleId(),

                            medication.getMedicationId(),

                            medication.getPatientId(),

                            medication.getMedicineName(),

                            medication.getDosage(),

                            schedule.getTimezone(),

                            DateTimeUtils.toUtc(
                                scheduledAt),

                            doseStatus,

                            report == null
                                ? null
                                : report.getReportedAt(),

                            report == null
                                ? null
                                : report.getNotes()));
            }
        }

        events.sort(
                Comparator.comparing(
                    DoseEventResponse::getScheduledAt)

                    .thenComparing(
                        DoseEventResponse::getScheduleId));

        int start =
                (int) Math.min(
                        pageable.getOffset(),
                        events.size());

        int end =
                Math.min(
                        start + pageable.getPageSize(),
                        events.size());

        return PageResponse.from(
                new PageImpl<>(
                        events.subList(start, end),
                        pageable,
                        events.size()));
    }


    // ==========================================
    // 7. REPORT MEDICATION DOSE
    // ==========================================

    @Transactional
    public DoseReportResponse reportDose(
            Long scheduleId,
            DoseReportRequest request) {

        ValidationUtils.requireNonNull(
                request,
                "Dose report request");

        MedicationSchedule schedule =
                lockSchedule(scheduleId);

        Medication medication =
                schedule.getMedication();

        requirePatientAccess(
                medication.getPatientId(),
                PatientAccessPermission.DOSE_REPORT);

        OffsetDateTime scheduledAt =
                DateTimeUtils.toUtc(
                    ValidationUtils.requireNonNull(
                        request.getScheduledAt(),
                        "Scheduled dose time"));

        DateTimeUtils.requirePastOrPresent(
                scheduledAt,
                "Scheduled dose time");

        DoseStatus doseStatus =
                ValidationUtils.requireNonNull(
                        request.getDoseStatus(),
                        "Dose status");

        String notes =
                ValidationUtils.normalizeOptionalText(
                        request.getNotes(),
                        2000,
                        "Dose notes");

        ZoneId zone =
                ZoneId.of(
                        schedule.getTimezone());

        LocalDate localDate =
                scheduledAt.atZoneSameInstant(zone)
                    .toLocalDate();

        OffsetDateTime expectedTime =
                localDate.atTime(
                        schedule.getDoseTime())

                    .atZone(zone)

                    .toOffsetDateTime();

        if (!expectedTime.toInstant().equals(
                scheduledAt.toInstant())) {

            throw new BadRequestException(
                    "Reported time does not match a scheduled dose");
        }


        // Idempotent retry

        DoseReport existing =
                findDoseReport(
                        scheduleId,
                        scheduledAt);

        if (existing != null) {

            if (existing.getDoseStatus() == doseStatus

                    && Objects.equals(
                        existing.getNotes(),
                        notes)

                    && Objects.equals(
                        existing.getReportedBy(),
                        currentUserService.getCurrentUserId())) {

                return toDoseReportResponse(
                        existing);
            }

            throw new ConflictException(
                    "Dose has already been reported");
        }

        if (!isScheduledDate(
                schedule,
                localDate)) {

            throw new ConflictException(
                    "Dose is outside the schedule dates");
        }

        if (schedule.getStatus()
                != ScheduleStatus.ACTIVE

                || medication.getStatus()
                    != MedicationStatus.ACTIVE) {

            throw new ConflictException(
                    "Inactive medication or schedule");
        }


        // Create dose report

        DoseReport report =
                new DoseReport();

        report.setSchedule(
                schedule);

        report.setScheduledAt(
                scheduledAt);

        report.setReportedBy(
                currentUserService.getCurrentUserId());

        report.setDoseStatus(
                doseStatus);

        report.setReportedAt(
                DateTimeUtils.nowUtc());

        report.setNotes(
                notes);

        DoseReport saved =
                doseReportRepository.saveAndFlush(
                        report);

        recordAudit(
                medication.getPatientId(),
                "DOSE_REPORT",
                saved.getDoseReportId(),
                "MEDICATION_DOSE_REPORTED");

        return toDoseReportResponse(saved);
    }


    // ==========================================
    // 8. FIND EXISTING DOSE REPORT
    // ==========================================

    private DoseReport findDoseReport(
            Long scheduleId,
            OffsetDateTime scheduledAt) {

        return entityManager.createQuery(
                """
                SELECT d
                FROM DoseReport d
                WHERE d.schedule.scheduleId = :scheduleId
                AND d.scheduledAt = :scheduledAt
                """,
                DoseReport.class)

                .setParameter(
                        "scheduleId",
                        scheduleId)

                .setParameter(
                        "scheduledAt",
                        scheduledAt)

                .getResultList()

                .stream()

                .findFirst()

                .orElse(null);
    }


    // ==========================================
    // 9. LOCK MEDICATION
    // ==========================================

    private Medication lockMedication(
            Long medicationId) {

        ValidationUtils.requirePositiveId(
                medicationId,
                "Medication ID");

        Medication medication =
                entityManager.find(
                        Medication.class,
                        medicationId,
                        LockModeType.PESSIMISTIC_WRITE);

        if (medication == null) {

            throw new ResourceNotFoundException(
                    "Medication not found");
        }

        return medication;
    }


    // ==========================================
    // 10. LOCK MEDICATION SCHEDULE
    // ==========================================

    private MedicationSchedule lockSchedule(
            Long scheduleId) {

        ValidationUtils.requirePositiveId(
                scheduleId,
                "Schedule ID");

        Long medicationId =
                entityManager.createQuery(
                    """
                    SELECT s.medication.medicationId
                    FROM MedicationSchedule s
                    WHERE s.scheduleId = :id
                    """,
                    Long.class)

                    .setParameter(
                            "id",
                            scheduleId)

                    .getResultList()

                    .stream()

                    .findFirst()

                    .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Medication schedule not found"));

        // Always lock medication before schedule.

        lockMedication(
                medicationId);

        MedicationSchedule schedule =
                entityManager.find(
                        MedicationSchedule.class,
                        scheduleId,
                        LockModeType.PESSIMISTIC_WRITE);

        if (schedule == null) {

            throw new ResourceNotFoundException(
                    "Medication schedule not found");
        }

        if (!Objects.equals(
                medicationId,
                schedule.getMedication()
                    .getMedicationId())) {

            throw new ConflictException(
                    "Schedule association changed");
        }

        return schedule;
    }


    // ==========================================
    // 11. VALIDATE PATIENT ACCESS
    // ==========================================

    private void requirePatientAccess(
            Long patientId,
            PatientAccessPermission permission) {

        ValidationUtils.requirePositiveId(
                patientId,
                "Patient ID");

        Long userId =
                currentUserService.getCurrentUserId();

        if (!identityGateway.isUserActive(userId)) {

            throw new ForbiddenException(
                    "Active user account is required");
        }

        authorizationService
            .requirePatientOrGuardianAccess(
                    patientId,
                    permission);

        if (!identityGateway.patientExists(
                patientId)) {

            throw new ResourceNotFoundException(
                    "Patient profile not found");
        }
    }


    // ==========================================
    // 12. VALIDATE ACTIVE MEDICATION
    // ==========================================

    private void requireActiveMedication(
            Medication medication) {

        if (medication.getStatus()
                != MedicationStatus.ACTIVE) {

            throw new ConflictException(
                    "Active medication is required");
        }
    }


    // ==========================================
    // 13. VALIDATE DATE RANGE
    // ==========================================

    private void validateDateRange(
            LocalDate startDate,
            LocalDate endDate) {

        if (endDate != null
                && endDate.isBefore(startDate)) {

            throw new BadRequestException(
                    "End date cannot be before start date");
        }
    }


    // ==========================================
    // 14. VALIDATE TIMEZONE
    // ==========================================

    private String validateTimezone(
            String timezone) {

        String value =
                ValidationUtils.normalizeRequiredText(
                        timezone,
                        50,
                        "Timezone");

        if (!ZoneId.getAvailableZoneIds()
                .contains(value)) {

            throw new BadRequestException(
                    "Valid IANA timezone is required");
        }

        return value;
    }


    // ==========================================
    // 15. VALIDATE FREQUENCY
    // ==========================================

    private String validateFrequency(
            String frequency) {

        String value =
                ValidationUtils.normalizeRequiredText(
                        frequency,
                        50,
                        "Frequency");

        if (!"DAILY".equals(value)) {

            throw new BadRequestException(
                    "Only DAILY frequency is supported");
        }

        return value;
    }


    // ==========================================
    // 16. VALIDATE SCHEDULE DATES
    // ==========================================

    private void validateScheduleDates(
            Medication medication,
            LocalDate effectiveFrom,
            LocalDate effectiveUntil,
            String timezone) {

        validateDateRange(
                effectiveFrom,
                effectiveUntil);

        if (effectiveFrom.isBefore(
                LocalDate.now(
                        ZoneId.of(timezone)))) {

            throw new BadRequestException(
                    "Schedule cannot start in the past");
        }

        if (effectiveFrom.isBefore(
                medication.getStartDate())) {

            throw new BadRequestException(
                    "Schedule cannot begin before medication");
        }

        if (medication.getEndDate() != null

                && (effectiveUntil == null

                    || effectiveUntil.isAfter(
                        medication.getEndDate()))) {

            throw new BadRequestException(
                    "Schedule exceeds medication end date");
        }
    }


    // ==========================================
    // 17. PREVENT OVERLAPPING SCHEDULES
    // ==========================================

    private void requireNoOverlappingSchedule(
            Long medicationId,
            LocalTime doseTime,
            String timezone,
            LocalDate effectiveFrom,
            LocalDate effectiveUntil,
            Long excludedScheduleId) {

        String excluded =
                excludedScheduleId == null
                    ? ""
                    : " AND s.scheduleId <> :excludedId";

        var query =
                entityManager.createQuery(

                    "SELECT COUNT(s) "
                    + "FROM MedicationSchedule s "
                    + "WHERE s.medication.medicationId = :id "
                    + "AND s.status = :status "
                    + "AND s.doseTime = :doseTime "
                    + "AND s.timezone = :timezone "
                    + "AND s.effectiveFrom <= :until "
                    + "AND (s.effectiveUntil IS NULL "
                    + "OR s.effectiveUntil >= :fromDate)"
                    + excluded,

                    Long.class)

                    .setParameter(
                            "id",
                            medicationId)

                    .setParameter(
                            "status",
                            ScheduleStatus.ACTIVE)

                    .setParameter(
                            "doseTime",
                            doseTime)

                    .setParameter(
                            "timezone",
                            timezone)

                    .setParameter(
                            "fromDate",
                            effectiveFrom)

                    .setParameter(
                            "until",
                            effectiveUntil == null
                                ? LocalDate.of(9999, 12, 31)
                                : effectiveUntil);

        if (excludedScheduleId != null) {

            query.setParameter(
                    "excludedId",
                    excludedScheduleId);
        }

        if (query.getSingleResult() > 0) {

            throw new ConflictException(
                    "An overlapping medication schedule already exists");
        }
    }


    // ==========================================
    // 18. VALIDATE SCHEDULED OCCURRENCE
    // ==========================================

    private boolean isScheduledDate(
            MedicationSchedule schedule,
            LocalDate date) {

        Medication medication =
                schedule.getMedication();

        return "DAILY".equals(
                    schedule.getFrequency())

                && !date.isBefore(
                    schedule.getEffectiveFrom())

                && (schedule.getEffectiveUntil() == null

                    || !date.isAfter(
                        schedule.getEffectiveUntil()))

                && !date.isBefore(
                    medication.getStartDate())

                && (medication.getEndDate() == null

                    || !date.isAfter(
                        medication.getEndDate()));
    }


    // ==========================================
    // 19. CLOSE SCHEDULE
    // ==========================================

    private void closeSchedule(
            MedicationSchedule schedule) {

        LocalDate today =
                LocalDate.now(
                        ZoneId.of(
                            schedule.getTimezone()));

        if (!today.isBefore(
                schedule.getEffectiveFrom())

                && (schedule.getEffectiveUntil() == null

                    || schedule.getEffectiveUntil()
                        .isAfter(today))) {

            schedule.setEffectiveUntil(
                    today);
        }

        schedule.setStatus(
                ScheduleStatus.INACTIVE);
    }


    // ==========================================
    // 20. DEACTIVATE MEDICATION SCHEDULES
    // ==========================================

    private void deactivateSchedules(
            Long medicationId) {

        List<MedicationSchedule> schedules =
                entityManager.createQuery(
                    """
                    SELECT s
                    FROM MedicationSchedule s
                    WHERE s.medication.medicationId = :id
                    AND s.status = :status
                    """,
                    MedicationSchedule.class)

                    .setParameter(
                            "id",
                            medicationId)

                    .setParameter(
                            "status",
                            ScheduleStatus.ACTIVE)

                    .setLockMode(
                            LockModeType.PESSIMISTIC_WRITE)

                    .getResultList();

        for (MedicationSchedule schedule : schedules) {

            closeSchedule(
                    schedule);
        }

        scheduleRepository.saveAllAndFlush(
                schedules);
    }


    // ==========================================
    // 21. CANCEL PENDING REMINDERS
    // ==========================================

    private void regenerateMedicationReminders(Long medicationId) {
        List<Long> scheduleIds = entityManager.createQuery("""
                SELECT s.scheduleId FROM MedicationSchedule s
                WHERE s.medication.medicationId = :id
                AND s.status = :status
                ORDER BY s.scheduleId
                """, Long.class)
                .setParameter("id", medicationId)
                .setParameter("status", ScheduleStatus.ACTIVE)
                .getResultList();

        for (Long scheduleId : scheduleIds) {
            reminderService.generateReminders(scheduleId);
        }
    }

    private void cancelPendingReminders(
            Long medicationId) {

        entityManager.createQuery(
            """
            DELETE FROM MedicationReminder r
            WHERE r.status = :status
            AND r.reminderTime >= :now
            AND r.schedule.scheduleId IN (
                SELECT s.scheduleId
                FROM MedicationSchedule s
                WHERE s.medication.medicationId = :id
            )
            """)

            .setParameter(
                    "status",
                    ReminderStatus.PENDING)

            .setParameter(
                    "now",
                    DateTimeUtils.nowUtc())

            .setParameter(
                    "id",
                    medicationId)

            .executeUpdate();
    }


    // ==========================================
    // 22. CANCEL SCHEDULE REMINDERS
    // ==========================================

    private void cancelScheduleReminders(
            Long scheduleId) {

        entityManager.createQuery(
            """
            DELETE FROM MedicationReminder r
            WHERE r.schedule.scheduleId = :id
            AND r.status = :status
            AND r.reminderTime >= :now
            """)

            .setParameter(
                    "id",
                    scheduleId)

            .setParameter(
                    "status",
                    ReminderStatus.PENDING)

            .setParameter(
                    "now",
                    DateTimeUtils.nowUtc())

            .executeUpdate();
    }


    // ==========================================
    // 23. RECORD AUDIT EVENT
    // ==========================================

    private void recordAudit(
            Long patientId,
            String resourceType,
            Long resourceId,
            String action) {

        auditGateway.record(

                currentUserService.getCurrentUserId(),

                patientId,

                resourceType,

                resourceId,

                action,

                AuditGateway.Outcome.SUCCESS,

                null);
    }


    // ==========================================
    // 24. MEDICATION RESPONSE MAPPING
    // ==========================================

    private MedicationResponse toMedicationResponse(
            Medication medication) {

        return new MedicationResponse(

                medication.getMedicationId(),

                medication.getPatientId(),

                medication.getPrescriptionItem() == null
                    ? null
                    : medication.getPrescriptionItem()
                        .getItemId(),

                medication.getMedicineName(),

                medication.getDosage(),

                medication.getSource(),

                medication.getStartDate(),

                medication.getEndDate(),

                medication.getStatus(),

                medication.getCreatedAt());
    }


    // ==========================================
    // 25. SCHEDULE RESPONSE MAPPING
    // ==========================================

    private MedicationScheduleResponse toScheduleResponse(
            MedicationSchedule schedule) {

        return new MedicationScheduleResponse(

                schedule.getScheduleId(),

                schedule.getMedication()
                    .getMedicationId(),

                schedule.getPreviousSchedule() == null
                    ? null
                    : schedule.getPreviousSchedule()
                        .getScheduleId(),

                schedule.getDoseTime(),

                schedule.getTimezone(),

                schedule.getFrequency(),

                schedule.getEffectiveFrom(),

                schedule.getEffectiveUntil(),

                schedule.getStatus());
    }


    // ==========================================
    // 26. DOSE REPORT RESPONSE MAPPING
    // ==========================================

    private DoseReportResponse toDoseReportResponse(
            DoseReport report) {

        MedicationSchedule schedule =
                report.getSchedule();

        Medication medication =
                schedule.getMedication();

        return new DoseReportResponse(

                report.getDoseReportId(),

                schedule.getScheduleId(),

                medication.getMedicationId(),

                medication.getPatientId(),

                medication.getMedicineName(),

                report.getScheduledAt(),

                report.getReportedBy(),

                report.getDoseStatus(),

                report.getReportedAt(),

                report.getNotes());
    }

}
