
package com.aarovya.appointment.entity;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

import com.aarovya.appointment.enums.AppointmentStatus;
import com.aarovya.doctor.entity.DoctorAvailability;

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
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.Version;


@Entity
@Table(name = "appointments")
public class Appointment {


    // ==========================================
    // VARIABLE DECLARATIONS
    // ==========================================

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "appointment_id")
    private Long appointmentId;


    @Column(name = "patient_id", nullable = false)
    private Long patientId;


    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "availability_id", nullable = false)
    private DoctorAvailability availability;


    @Column(name = "reason", columnDefinition = "TEXT")
    private String reason;


    @Column(
            name = "price_at_booking",
            nullable = false,
            precision = 12,
            scale = 2,
            updatable = false)
    private BigDecimal priceAtBooking;


    @Enumerated(EnumType.STRING)
    @Column(
            name = "status",
            nullable = false,
            length = 20)
    private AppointmentStatus status =
            AppointmentStatus.REQUESTED;


    @Version
    @Column(name = "version", nullable = false)
    private Integer version;


    @Column(
            name = "created_at",
            nullable = false,
            updatable = false)
    private OffsetDateTime createdAt;


    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt;


    // ==========================================
    // DEFAULT CONSTRUCTOR
    // ==========================================

    public Appointment() {

    }


    // ==========================================
    // PARAMETERIZED CONSTRUCTOR
    // ==========================================

    public Appointment(
            Long patientId,
            DoctorAvailability availability,
            String reason,
            BigDecimal priceAtBooking) {

        this.patientId = patientId;

        this.availability = availability;

        this.reason = reason;

        this.priceAtBooking = priceAtBooking;

        this.status = AppointmentStatus.REQUESTED;
    }


    // ==========================================
    // PRE-PERSIST CALLBACK
    // ==========================================

    @PrePersist
    public void onCreate() {

        OffsetDateTime now =
                OffsetDateTime.now();

        if (createdAt == null) {

            createdAt = now;
        }

        if (updatedAt == null) {

            updatedAt = now;
        }

        if (status == null) {

            status = AppointmentStatus.REQUESTED;
        }

        if (priceAtBooking == null
                || priceAtBooking.compareTo(
                        BigDecimal.ZERO) < 0) {

            throw new IllegalStateException(
                    "Valid appointment booking price is required");
        }
    }


    // ==========================================
    // PRE-UPDATE CALLBACK
    // ==========================================

    @PreUpdate
    public void onUpdate() {

        updatedAt = OffsetDateTime.now();
    }


    // ==========================================
    // GETTERS AND SETTERS
    // ==========================================

    public Long getAppointmentId() {

        return appointmentId;
    }


    public void setAppointmentId(
            Long appointmentId) {

        this.appointmentId = appointmentId;
    }


    public Long getPatientId() {

        return patientId;
    }


    public void setPatientId(Long patientId) {

        this.patientId = patientId;
    }


    public DoctorAvailability getAvailability() {

        return availability;
    }


    public void setAvailability(
            DoctorAvailability availability) {

        this.availability = availability;
    }


    public String getReason() {

        return reason;
    }


    public void setReason(String reason) {

        this.reason = reason;
    }


    public BigDecimal getPriceAtBooking() {

        return priceAtBooking;
    }


    public AppointmentStatus getStatus() {

        return status;
    }


    public void setStatus(
            AppointmentStatus status) {

        this.status = status;
    }


    public Integer getVersion() {

        return version;
    }


    public void setVersion(Integer version) {

        this.version = version;
    }


    public OffsetDateTime getCreatedAt() {

        return createdAt;
    }


    public void setCreatedAt(
            OffsetDateTime createdAt) {

        this.createdAt = createdAt;
    }


    public OffsetDateTime getUpdatedAt() {

        return updatedAt;
    }


    public void setUpdatedAt(
            OffsetDateTime updatedAt) {

        this.updatedAt = updatedAt;
    }

}
