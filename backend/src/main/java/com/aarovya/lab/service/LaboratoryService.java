
package com.aarovya.lab.service;

import java.math.BigDecimal;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.lab.dto.LaboratoryRequest;
import com.aarovya.lab.dto.LaboratoryResponse;
import com.aarovya.lab.dto.LabTestRequest;
import com.aarovya.lab.dto.LabTestUpdateRequest;
import com.aarovya.lab.dto.LabTestResponse;

import com.aarovya.lab.entity.Laboratory;
import com.aarovya.lab.entity.LabStaff;
import com.aarovya.lab.entity.LabTest;

import com.aarovya.lab.enums.VerificationStatus;
import com.aarovya.lab.enums.LabStaffRole;
import com.aarovya.lab.enums.LabStaffStatus;
import com.aarovya.lab.enums.LabTestStatus;

import com.aarovya.lab.repository.LaboratoryRepository;
import com.aarovya.lab.repository.LabStaffRepository;
import com.aarovya.lab.repository.LabTestRepository;

import com.aarovya.common.dto.PageResponse;
import com.aarovya.common.util.ValidationUtils;
import com.aarovya.common.util.PaginationUtils;
import com.aarovya.common.util.DateTimeUtils;

import com.aarovya.clinical.exception.BadRequestException;
import com.aarovya.clinical.exception.ConflictException;
import com.aarovya.clinical.exception.ForbiddenException;
import com.aarovya.clinical.exception.ResourceNotFoundException;

import com.aarovya.integration.IdentityGateway;
import com.aarovya.integration.VerificationGateway;
import com.aarovya.integration.AuditGateway;

import com.aarovya.security.CurrentUserService;
import com.aarovya.security.AuthorizationService;
import com.aarovya.security.UserRole;

import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;


@Service
@Transactional(readOnly = true)
public class LaboratoryService {


    // ==========================================
    // DEPENDENCY DECLARATIONS
    // ==========================================

    private final LaboratoryRepository
            laboratoryRepository;

    private final LabStaffRepository
            labStaffRepository;

    private final LabTestRepository
            labTestRepository;

    private final CurrentUserService
            currentUserService;

    private final AuthorizationService
            authorizationService;

    private final IdentityGateway
            identityGateway;

    private final VerificationGateway
            verificationGateway;

    private final AuditGateway
            auditGateway;

    private final EntityManager
            entityManager;


    // ==========================================
    // CONSTRUCTOR INJECTION
    // ==========================================

    public LaboratoryService(
            LaboratoryRepository laboratoryRepository,
            LabStaffRepository labStaffRepository,
            LabTestRepository labTestRepository,
            CurrentUserService currentUserService,
            AuthorizationService authorizationService,
            IdentityGateway identityGateway,
            VerificationGateway verificationGateway,
            AuditGateway auditGateway,
            EntityManager entityManager) {

        this.laboratoryRepository =
                laboratoryRepository;

        this.labStaffRepository =
                labStaffRepository;

        this.labTestRepository =
                labTestRepository;

        this.currentUserService =
                currentUserService;

        this.authorizationService =
                authorizationService;

        this.identityGateway =
                identityGateway;

        this.verificationGateway =
                verificationGateway;

        this.auditGateway =
                auditGateway;

        this.entityManager =
                entityManager;
    }


    // ==========================================
    // 1. CREATE LABORATORY
    // ==========================================

    @Transactional
    public LaboratoryResponse createLaboratory(
            LaboratoryRequest request) {


        // Validate authenticated laboratory account

        currentUserService.requireRole(
                UserRole.LABORATORY);

        requireActiveAccount();


        // Validate request

        ValidationUtils.requireNonNull(
                request,
                "Laboratory request");


        Long ownerId =
                currentUserService.getCurrentUserId();


        // Validate laboratory name

        String labName =
                ValidationUtils.normalizeRequiredText(
                        request.getLabName(),
                        200,
                        "Laboratory name");


        // Validate registration number

        String registrationNumber =
                ValidationUtils.normalizeRequiredText(
                        request.getRegistrationNumber(),
                        100,
                        "Registration number");


        // Validate laboratory address

        String address =
                ValidationUtils.normalizeRequiredText(
                        request.getAddress(),
                        2000,
                        "Laboratory address");


        // Validate contact number

        String contactNumber =
                ValidationUtils.normalizeRequiredText(
                        request.getContactNumber(),
                        20,
                        "Contact number");

        if (!contactNumber.matches(
                "^\\+?[0-9]{7,15}$")) {

            throw new BadRequestException(
                    "Invalid contact number format");
        }


        // Prevent duplicate registration

        if (laboratoryRepository
                .existsByRegistrationNumber(
                        registrationNumber)) {

            throw new ConflictException(
                    "Laboratory registration number already exists");
        }


        // Create laboratory profile

        Laboratory laboratory =
                new Laboratory(
                        ownerId,
                        labName,
                        registrationNumber,
                        address,
                        contactNumber);


        // Laboratory cannot approve itself

        laboratory.setVerificationStatus(
                VerificationStatus.PENDING);

        laboratory.setCreatedAt(
                DateTimeUtils.nowUtc());


        // Save laboratory

        Laboratory savedLaboratory =
                laboratoryRepository.saveAndFlush(
                        laboratory);


        // Automatically create owner membership

        LabStaff ownerStaff =
                new LabStaff(
                        savedLaboratory,
                        ownerId,
                        LabStaffRole.MANAGER);

        ownerStaff.setStatus(
                LabStaffStatus.ACTIVE);


        LabStaff savedStaff =
                labStaffRepository.saveAndFlush(
                        ownerStaff);


        // Record laboratory creation audit

        recordAudit(
                "LABORATORY",
                savedLaboratory.getLabId(),
                "LABORATORY_CREATED");


        // Record owner membership audit

        recordAudit(
                "LAB_STAFF",
                savedStaff.getStaffId(),
                "LAB_OWNER_MEMBERSHIP_CREATED");


        return toLaboratoryResponse(
                savedLaboratory);
    }


    // ==========================================
    // 2. GET APPROVED LABORATORIES
    // ==========================================

    public PageResponse<LaboratoryResponse>
            getLaboratories(
                    String search,
                    int page,
                    int size) {


        // Validate pagination

        Pageable pageable =
                PaginationUtils.create(
                        page,
                        size,
                        Sort.by(
                            Sort.Order.asc("labName"),
                            Sort.Order.asc("labId")));


        // Normalize optional search

        String searchTerm =
                ValidationUtils.normalizeOptionalText(
                        search,
                        200,
                        "Laboratory search");


        Page<Laboratory> laboratories;


        // Retrieve all locally approved laboratories

        if (searchTerm == null) {

            laboratories =
                    laboratoryRepository
                        .findByVerificationStatus(
                            VerificationStatus.APPROVED,
                            pageable);

        } else {

            laboratories =
                    laboratoryRepository
                        .findByLabNameContainingIgnoreCaseAndVerificationStatus(
                            searchTerm,
                            VerificationStatus.APPROVED,
                            pageable);
        }


        // Verify authoritative approval before returning

        return PageResponse.from(
                laboratories.map(laboratory -> {

                    if (!verificationGateway
                            .isLaboratoryApproved(
                                laboratory.getLabId())) {

                        throw new com.aarovya.clinical.exception
                                .ServiceUnavailableException(
                                    "Laboratory verification state requires synchronization");
                    }

                    return toLaboratoryResponse(
                            laboratory);
                }));
    }


    // ==========================================
    // 3. GET LABORATORY TESTS
    // ==========================================

    public PageResponse<LabTestResponse>
            getLaboratoryTests(
                    Long labId,
                    String search,
                    int page,
                    int size) {


        // Validate laboratory ID

        ValidationUtils.requirePositiveId(
                labId,
                "Laboratory ID");


        // Validate pagination

        Pageable pageable =
                PaginationUtils.create(
                        page,
                        size,
                        Sort.by(
                            Sort.Order.asc("testName"),
                            Sort.Order.asc("testId")));


        // Retrieve approved laboratory

        Laboratory laboratory =
                laboratoryRepository
                    .findByLabIdAndVerificationStatus(
                            labId,
                            VerificationStatus.APPROVED)
                    .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Laboratory not found"));


        // Validate authoritative verification

        if (!verificationGateway.isLaboratoryApproved(
                laboratory.getLabId())) {

            throw new ResourceNotFoundException(
                    "Laboratory not found");
        }


        // Normalize optional test search

        String searchTerm =
                ValidationUtils.normalizeOptionalText(
                        search,
                        200,
                        "Laboratory test search");


        Page<LabTest> tests;


        // Retrieve active laboratory tests

        if (searchTerm == null) {

            tests =
                    labTestRepository
                        .findByLaboratory_LabIdAndStatusAndLaboratory_VerificationStatus(
                            labId,
                            LabTestStatus.ACTIVE,
                            VerificationStatus.APPROVED,
                            pageable);

        } else {

            tests =
                    labTestRepository
                        .findByLaboratory_LabIdAndTestNameContainingIgnoreCaseAndStatusAndLaboratory_VerificationStatus(
                            labId,
                            searchTerm,
                            LabTestStatus.ACTIVE,
                            VerificationStatus.APPROVED,
                            pageable);
        }


        return PageResponse.from(
                tests.map(this::toLabTestResponse));
    }


    // ==========================================
    // 4. CREATE LABORATORY TEST
    // ==========================================

    @Transactional
    public LabTestResponse createLabTest(
            Long requestedLabId,
            LabTestRequest request) {


        // Validate laboratory account

        currentUserService.requireRole(
                UserRole.LABORATORY);

        requireActiveAccount();


        // Validate request

        ValidationUtils.requireNonNull(
                request,
                "Laboratory test request");


        // Resolve laboratory

        Long labId =
                resolveLaboratoryId(
                        requestedLabId);


        // Lock laboratory

        Laboratory laboratory =
                lockLaboratory(labId);


        // Validate approved manager membership

        requireApprovedManager(
                laboratory);


        // Validate test name

        String testName =
                ValidationUtils.normalizeRequiredText(
                        request.getTestName(),
                        200,
                        "Test name");


        // Validate optional description

        String description =
                ValidationUtils.normalizeOptionalText(
                        request.getDescription(),
                        5000,
                        "Test description");


        // Validate test price

        BigDecimal price =
                request.getPrice();

        ValidationUtils.requireValidMoney(
                price,
                "Test price");


        // Create laboratory test

        LabTest labTest =
                new LabTest(
                        laboratory,
                        testName,
                        description,
                        price);

        labTest.setStatus(
                LabTestStatus.ACTIVE);


        // Save laboratory test

        LabTest savedTest =
                labTestRepository.saveAndFlush(
                        labTest);


        // Record audit

        recordAudit(
                "LAB_TEST",
                savedTest.getTestId(),
                "LAB_TEST_CREATED");


        return toLabTestResponse(
                savedTest);
    }


    // ==========================================
    // 5. UPDATE LABORATORY TEST
    // ==========================================

    @Transactional
    public LabTestResponse updateLabTest(
            Long testId,
            LabTestUpdateRequest request) {


        // Validate laboratory account

        currentUserService.requireRole(
                UserRole.LABORATORY);

        requireActiveAccount();


        // Validate request

        ValidationUtils.requirePositiveId(
                testId,
                "Laboratory test ID");

        ValidationUtils.requireNonNull(
                request,
                "Laboratory test update request");


        // Reject empty update

        if (request.getTestName() == null
                && request.getDescription() == null
                && request.getPrice() == null
                && request.getStatus() == null) {

            throw new BadRequestException(
                    "At least one field must be provided");
        }


        // Retrieve laboratory ID without loading test state

        Long labId =
                entityManager.createQuery(
                    """
                    SELECT t.laboratory.labId
                    FROM LabTest t
                    WHERE t.testId = :testId
                    """,
                    Long.class)
                    .setParameter("testId", testId)
                    .getResultStream()
                    .findFirst()
                    .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Laboratory test not found"));


        // Lock laboratory first

        Laboratory laboratory =
                lockLaboratory(labId);


        // Validate approved manager

        requireApprovedManager(
                laboratory);


        // Lock laboratory test second

        LabTest labTest =
                entityManager.find(
                        LabTest.class,
                        testId,
                        LockModeType.PESSIMISTIC_WRITE);

        if (labTest == null) {

            throw new ResourceNotFoundException(
                    "Laboratory test not found");
        }

        if (!labId.equals(
                labTest.getLaboratory().getLabId())) {

            throw new ConflictException(
                    "Laboratory test association changed");
        }


        // Archived tests are immutable

        if (labTest.getStatus()
                == LabTestStatus.ARCHIVED) {

            throw new ConflictException(
                    "Archived laboratory tests cannot be modified");
        }


        // Update test name

        if (request.getTestName() != null) {

            labTest.setTestName(
                    ValidationUtils.normalizeRequiredText(
                            request.getTestName(),
                            200,
                            "Test name"));
        }


        // Update test description

        if (request.getDescription() != null) {

            labTest.setDescription(
                    ValidationUtils.normalizeOptionalText(
                            request.getDescription(),
                            5000,
                            "Test description"));
        }


        // Update test price

        if (request.getPrice() != null) {

            ValidationUtils.requireValidMoney(
                    request.getPrice(),
                    "Test price");

            labTest.setPrice(
                    request.getPrice());
        }


        // Update test status

        if (request.getStatus() != null) {

            labTest.setStatus(
                    request.getStatus());
        }


        // Save updated test

        LabTest savedTest =
                labTestRepository.saveAndFlush(
                        labTest);


        // Record audit

        String action =
                savedTest.getStatus()
                    == LabTestStatus.ARCHIVED
                    ? "LAB_TEST_ARCHIVED"
                    : "LAB_TEST_UPDATED";

        recordAudit(
                "LAB_TEST",
                savedTest.getTestId(),
                action);


        return toLabTestResponse(
                savedTest);
    }


    // ==========================================
    // 6. RESOLVE LABORATORY ID
    // ==========================================

    private Long resolveLaboratoryId(
            Long requestedLabId) {


        // Explicit laboratory selection

        if (requestedLabId != null) {

            ValidationUtils.requirePositiveId(
                    requestedLabId,
                    "Laboratory ID");

            return requestedLabId;
        }


        // Find active manager memberships

        Long userId =
                currentUserService.getCurrentUserId();

        java.util.List<Long> laboratoryIds =
                entityManager.createQuery(
                    """
                    SELECT s.laboratory.labId
                    FROM LabStaff s
                    WHERE s.userId = :userId
                    AND s.status = :status
                    AND s.staffRole = :role
                    ORDER BY s.laboratory.labId
                    """,
                    Long.class)

                    .setParameter(
                            "userId",
                            userId)

                    .setParameter(
                            "status",
                            LabStaffStatus.ACTIVE)

                    .setParameter(
                            "role",
                            LabStaffRole.MANAGER)

                    .setMaxResults(2)

                    .getResultList();


        // No laboratory membership

        if (laboratoryIds.isEmpty()) {

            throw new ForbiddenException(
                    "Active laboratory manager membership is required");
        }


        // Multiple laboratory memberships

        if (laboratoryIds.size() > 1) {

            throw new BadRequestException(
                    "Laboratory ID is required when managing multiple laboratories");
        }


        return laboratoryIds.getFirst();
    }


    // ==========================================
    // 7. LOCK LABORATORY
    // ==========================================

    private Laboratory lockLaboratory(
            Long labId) {

        ValidationUtils.requirePositiveId(
                labId,
                "Laboratory ID");


        Laboratory laboratory =
                entityManager.find(
                        Laboratory.class,
                        labId,
                        LockModeType.PESSIMISTIC_WRITE);


        if (laboratory == null) {

            throw new ResourceNotFoundException(
                    "Laboratory not found");
        }


        return laboratory;
    }


    // ==========================================
    // 8. VALIDATE APPROVED MANAGER
    // ==========================================

    private void requireApprovedManager(
            Laboratory laboratory) {


        Long userId =
                currentUserService.getCurrentUserId();


        // Retrieve active laboratory membership

        LabStaff staff =
                labStaffRepository
                    .findByLaboratory_LabIdAndUserIdAndStatus(
                            laboratory.getLabId(),
                            userId,
                            LabStaffStatus.ACTIVE)
                    .orElseThrow(() ->
                        new ForbiddenException(
                                "Active laboratory membership is required"));


        // Lock and refresh membership state

        entityManager.refresh(
                staff,
                LockModeType.PESSIMISTIC_WRITE);


        // Validate staff role and local verification

        authorizationService.requireApprovedLabStaff(
                staff,
                laboratory.getLabId(),
                LabStaffRole.MANAGER);


        // Validate authoritative laboratory verification

        if (!verificationGateway.isLaboratoryApproved(
                laboratory.getLabId())) {

            throw new ForbiddenException(
                    "Approved laboratory is required");
        }
    }


    // ==========================================
    // 9. VALIDATE ACTIVE ACCOUNT
    // ==========================================

    @Transactional
    public com.aarovya.lab.dto.LabStaffResponse assignStaff(Long labId, Long userId,
            com.aarovya.lab.dto.LabStaffAssignmentRequest request) {
        requireActiveAccount();
        ValidationUtils.requirePositiveId(userId, "Staff user ID");
        ValidationUtils.requireNonNull(request, "Staff assignment request");
        Laboratory laboratory = lockLaboratory(labId);
        requireApprovedManager(laboratory);
        authorizationService.requireLaboratoryOwnership(laboratory);
        if (laboratory.getOwnerId().equals(userId)) throw new ForbiddenException("The laboratory owner's membership cannot be changed");
        if (!identityGateway.isUserActive(userId) || !identityGateway.hasRole(userId, "LABORATORY")) {
            throw new BadRequestException("Staff member must be an active laboratory account");
        }
        LabStaff staff = labStaffRepository.findByLaboratory_LabIdAndUserId(labId, userId)
                .orElseGet(() -> new LabStaff(laboratory, userId, request.role()));
        staff.setStaffRole(request.role());
        staff.setStatus(request.status());
        LabStaff saved = labStaffRepository.saveAndFlush(staff);
        auditGateway.record(currentUserService.getCurrentUserId(), null, "LAB_STAFF", saved.getStaffId(),
                "LAB_STAFF_UPDATED", AuditGateway.Outcome.SUCCESS, null);
        return com.aarovya.lab.dto.LabStaffResponse.from(saved);
    }

    @Transactional
    public com.aarovya.common.dto.PageResponse<com.aarovya.lab.dto.LabStaffResponse> listStaff(Long labId, int page, int size) {
        requireActiveAccount();
        Laboratory laboratory = lockLaboratory(labId);
        requireApprovedManager(laboratory);
        var pageable = com.aarovya.common.util.PaginationUtils.create(page, size,
                org.springframework.data.domain.Sort.by("staffId"));
        return com.aarovya.common.dto.PageResponse.from(labStaffRepository.findByLaboratory_LabId(labId, pageable)
                .map(com.aarovya.lab.dto.LabStaffResponse::from));
    }

    private void requireActiveAccount() {

        Long userId =
                currentUserService.getCurrentUserId();

        if (!identityGateway.isUserActive(userId)) {

            throw new ForbiddenException(
                    "Active user account is required");
        }
    }


    // ==========================================
    // 10. RECORD AUDIT EVENT
    // ==========================================

    private void recordAudit(
            String resourceType,
            Long resourceId,
            String action) {

        auditGateway.record(

                currentUserService.getCurrentUserId(),

                null,

                resourceType,

                resourceId,

                action,

                AuditGateway.Outcome.SUCCESS,

                null);
    }


    // ==========================================
    // 11. LABORATORY ENTITY TO DTO
    // ==========================================

    private LaboratoryResponse toLaboratoryResponse(
            Laboratory laboratory) {

        return new LaboratoryResponse(

                laboratory.getLabId(),

                laboratory.getLabName(),

                laboratory.getRegistrationNumber(),

                laboratory.getAddress(),

                laboratory.getContactNumber(),

                laboratory.getVerificationStatus(),

                laboratory.getCreatedAt());
    }


    // ==========================================
    // 12. LAB TEST ENTITY TO DTO
    // ==========================================

    private LabTestResponse toLabTestResponse(
            LabTest labTest) {

        return new LabTestResponse(

                labTest.getTestId(),

                labTest.getLaboratory()
                        .getLabId(),

                labTest.getLaboratory()
                        .getLabName(),

                labTest.getTestName(),

                labTest.getDescription(),

                labTest.getPrice(),

                labTest.getStatus());
    }

}
