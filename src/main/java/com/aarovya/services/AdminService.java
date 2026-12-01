package com.aarovya.services;

import com.aarovya.entities.DoctorProfile;
import com.aarovya.entities.LaboratoryProfile;

public interface AdminService {

    LaboratoryProfile verifyLaboratory(Long profileId);

    DoctorProfile verifyDoctor(Long profileId);
}