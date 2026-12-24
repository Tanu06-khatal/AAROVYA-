package com.aarovya.services.implementation;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import com.aarovya.admin.dto.request.VerificationDecisionRequest;
import com.aarovya.admin.enums.VerificationStatus;
import com.aarovya.admin.repository.VerificationRepository;
import com.aarovya.admin.service.VerificationService;
import com.aarovya.common.web.ApiResponses;
import com.aarovya.dao.DoctorProfileDao;
import com.aarovya.dao.LaboratoryProfileDao;
import com.aarovya.dto.DoctorProfileResponse;
import com.aarovya.dto.LaboratoryProfileResponse;
import com.aarovya.entities.LaboratoryProfile;
import com.aarovya.exception.ResourceNotFoundException;
import com.aarovya.record.exception.RecordException;
import com.aarovya.services.AdminService;

@Service
@Transactional
public class AdminServiceImpl implements AdminService {
    private final LaboratoryProfileDao laboratories;
    private final DoctorProfileDao doctors;
    private final VerificationRepository verifications;
    private final VerificationService verificationService;

    public AdminServiceImpl(LaboratoryProfileDao laboratories, DoctorProfileDao doctors,
            VerificationRepository verifications, VerificationService verificationService) {
        this.laboratories = laboratories;
        this.doctors = doctors;
        this.verifications = verifications;
        this.verificationService = verificationService;
    }

    @Override
    public LaboratoryProfileResponse verifyLaboratory(Long profileId) {
        if (!laboratories.existsById(profileId)) throw new ResourceNotFoundException("Laboratory profile not found");
        Long applicationId = verifications.findByLabIdAndStatus(profileId, VerificationStatus.PENDING)
                .map(application -> application.getVerificationId()).orElseThrow(this::missingApplication);
        approve(applicationId);
        LaboratoryProfile profile = laboratories.findById(profileId).orElseThrow();
        LaboratoryProfileResponse response = new LaboratoryProfileResponse();
        response.setLaboratoryProfileId(profile.getLaboratoryProfileId());
        response.setUserId(profile.getUser().getUserId());
        response.setLaboratoryName(profile.getLaboratoryName());
        response.setRegistrationNumber(profile.getRegistrationNumber());
        response.setLaboratoryAddress(profile.getLaboratoryAddress());
        response.setContactNumber(profile.getContactNumber());
        response.setVerified(profile.isVerified());
        response.setVerificationStatus(profile.getVerificationStatus());
        response.setCreatedAt(profile.getCreatedAt());
        return response;
    }

    @Override
    public DoctorProfileResponse verifyDoctor(Long profileId) {
        if (!doctors.existsById(profileId)) throw new ResourceNotFoundException("Doctor profile not found");
        Long applicationId = verifications.findByDoctorIdAndStatus(profileId, VerificationStatus.PENDING)
                .map(application -> application.getVerificationId()).orElseThrow(this::missingApplication);
        approve(applicationId);
        return new DoctorProfileResponse(doctors.findById(profileId).orElseThrow());
    }

    private void approve(Long applicationId) {
        String requestId = RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes attributes
                ? ApiResponses.requestId(attributes.getRequest()) : java.util.UUID.randomUUID().toString();
        verificationService.decide(applicationId,
                new VerificationDecisionRequest(VerificationStatus.APPROVED, "Approved by administrator through profile verification"), requestId);
    }

    private RecordException missingApplication() {
        return new RecordException(HttpStatus.CONFLICT, "VERIFICATION_APPLICATION_REQUIRED",
                "A pending verification application with evidence is required.");
    }
}
