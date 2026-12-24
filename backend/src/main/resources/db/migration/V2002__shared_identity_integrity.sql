ALTER TABLE "authSessions" ADD COLUMN mfa_verified_at TIMESTAMPTZ;
ALTER TABLE "doctorProfiles" ADD CONSTRAINT fk_doctor_owner FOREIGN KEY (user_id) REFERENCES users(user_id);
ALTER TABLE laboratories ADD CONSTRAINT fk_laboratory_owner FOREIGN KEY (owner_id) REFERENCES users(user_id);
ALTER TABLE appointments ADD CONSTRAINT fk_appointment_patient FOREIGN KEY (patient_id) REFERENCES "patientProfiles"(patient_id);
ALTER TABLE "labBookings" ADD CONSTRAINT fk_lab_booking_patient FOREIGN KEY (patient_id) REFERENCES "patientProfiles"(patient_id);
ALTER TABLE medications ADD CONSTRAINT fk_medication_patient FOREIGN KEY (patient_id) REFERENCES "patientProfiles"(patient_id);
