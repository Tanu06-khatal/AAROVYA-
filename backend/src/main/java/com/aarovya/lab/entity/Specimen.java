
package com.aarovya.lab.entity;

import java.time.OffsetDateTime;

import com.aarovya.lab.enums.SpecimenStatus;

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
@Table(name = "specimens")
public class Specimen {

    // Variable declarations

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "specimen_id")
    private Long specimenId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "booking_id", nullable = false)
    private LabBooking booking;

    @Column(name = "specimen_code", nullable = false,
            unique = true, length = 100)
    private String specimenCode;

    @Column(name = "specimen_type", nullable = false,
            length = 50)
    private String specimenType;

    @Column(name = "collected_by", nullable = false)
    private Long collectedBy;

    @Column(name = "collected_at", nullable = false)
    private OffsetDateTime collectedAt;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private SpecimenStatus status = SpecimenStatus.COLLECTED;


    // Default constructor

    public Specimen() {

    }


    // Parameterized constructor

    public Specimen(LabBooking booking,
                    String specimenCode,
                    String specimenType,
                    Long collectedBy) {

        this.booking = booking;
        this.specimenCode = specimenCode;
        this.specimenType = specimenType;
        this.collectedBy = collectedBy;
        this.status = SpecimenStatus.COLLECTED;

    }


    // Set default values before insertion

    @PrePersist
    public void onCreate() {

        if (collectedAt == null) {
            collectedAt = OffsetDateTime.now();
        }

        if (status == null) {
            status = SpecimenStatus.COLLECTED;
        }

    }


    // Getters and setters

    public Long getSpecimenId() {
        return specimenId;
    }

    public void setSpecimenId(Long specimenId) {
        this.specimenId = specimenId;
    }

    public LabBooking getBooking() {
        return booking;
    }

    public void setBooking(LabBooking booking) {
        this.booking = booking;
    }

    public String getSpecimenCode() {
        return specimenCode;
    }

    public void setSpecimenCode(String specimenCode) {
        this.specimenCode = specimenCode;
    }

    public String getSpecimenType() {
        return specimenType;
    }

    public void setSpecimenType(String specimenType) {
        this.specimenType = specimenType;
    }

    public Long getCollectedBy() {
        return collectedBy;
    }

    public void setCollectedBy(Long collectedBy) {
        this.collectedBy = collectedBy;
    }

    public OffsetDateTime getCollectedAt() {
        return collectedAt;
    }

    public void setCollectedAt(OffsetDateTime collectedAt) {
        this.collectedAt = collectedAt;
    }

    public SpecimenStatus getStatus() {
        return status;
    }

    public void setStatus(SpecimenStatus status) {
        this.status = status;
    }

}
