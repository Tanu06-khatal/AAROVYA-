
package com.aarovya.services;

import com.aarovya.dto.DoctorProfileResponse;
import com.aarovya.dto.LaboratoryProfileResponse;

public interface AdminService {

    LaboratoryProfileResponse verifyLaboratory(Long profileId);

    DoctorProfileResponse verifyDoctor(Long profileId);
}
