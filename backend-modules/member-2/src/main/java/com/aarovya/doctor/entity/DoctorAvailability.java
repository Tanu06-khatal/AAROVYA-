
package com.aarovya.doctor.entity;

import java.time.OffsetDateTime;

import com.aarovya.doctor.enums.AvailabilityStatus;
import com.aarovya.doctor.enums.ConsultationMode;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

@Entity
@Table(name = "\"doctorAvailability\"")
public class DoctorAvailability {

    // Variable declarations

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "availability_id")
    private Long availabilityId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "doctor_id", nullable = false)
    private DoctorProfile doctor;

    @Column(name = "start_time", nullable = false)
    private OffsetDateTime startTime;

    @Column(name = "end_time", nullable = false)
    private OffsetDateTime endTime;

    @Enumerated(EnumType.STRING)
    @Column(name = "consultation_mode", nullable = false, length = 30)
    private ConsultationMode consultationMode;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private AvailabilityStatus status = AvailabilityStatus.AVAILABLE;


    // Default constructor

    public DoctorAvailability() {

    }


    // Parameterized constructor

    public DoctorAvailability(DoctorProfile doctor,
                              OffsetDateTime startTime,
                              OffsetDateTime endTime,
                              ConsultationMode consultationMode) {

        this.doctor = doctor;
        this.startTime = startTime;
        this.endTime = endTime;
        this.consultationMode = consultationMode;
        this.status = AvailabilityStatus.AVAILABLE;

    }


    // Set default values before insertion

    @PrePersist
    public void onCreate() {

        if (status == null) {
            status = AvailabilityStatus.AVAILABLE;
        }

    }


    // Getters and setters

    public Long getAvailabilityId() {
        return availabilityId;
    }

    public void setAvailabilityId(Long availabilityId) {
        this.availabilityId = availabilityId;
    }

    public DoctorProfile getDoctor() {
        return doctor;
    }

    public void setDoctor(DoctorProfile doctor) {
        this.doctor = doctor;
    }

    public OffsetDateTime getStartTime() {
        return startTime;
    }

    public void setStartTime(OffsetDateTime startTime) {
        this.startTime = startTime;
    }

    public OffsetDateTime getEndTime() {
        return endTime;
    }

    public void setEndTime(OffsetDateTime endTime) {
        this.endTime = endTime;
    }

    public ConsultationMode getConsultationMode() {
        return consultationMode;
    }

    public void setConsultationMode(
            ConsultationMode consultationMode) {

        this.consultationMode = consultationMode;
    }

    public AvailabilityStatus getStatus() {
        return status;
    }

    public void setStatus(AvailabilityStatus status) {
        this.status = status;
    }

}
