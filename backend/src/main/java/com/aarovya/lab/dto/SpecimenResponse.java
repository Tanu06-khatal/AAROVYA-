
package com.aarovya.lab.dto;

import java.time.OffsetDateTime;

import com.aarovya.lab.enums.SpecimenStatus;

public class SpecimenResponse {


    private Long specimenId;

    private Long bookingId;

    private String specimenCode;

    private String specimenType;

    private Long collectedBy;

    private OffsetDateTime collectedAt;

    private SpecimenStatus status;


    // Default constructor

    public SpecimenResponse() {

    }


    // Parameterized constructor

    public SpecimenResponse(
            Long specimenId,
            Long bookingId,
            String specimenCode,
            String specimenType,
            Long collectedBy,
            OffsetDateTime collectedAt,
            SpecimenStatus status) {

        this.specimenId = specimenId;
        this.bookingId = bookingId;
        this.specimenCode = specimenCode;
        this.specimenType = specimenType;
        this.collectedBy = collectedBy;
        this.collectedAt = collectedAt;
        this.status = status;
    }


    // Getters and setters

    public Long getSpecimenId() {
        return specimenId;
    }

    public void setSpecimenId(Long specimenId) {
        this.specimenId = specimenId;
    }


    public Long getBookingId() {
        return bookingId;
    }

    public void setBookingId(Long bookingId) {
        this.bookingId = bookingId;
    }


    public String getSpecimenCode() {
        return specimenCode;
    }

    public void setSpecimenCode(
            String specimenCode) {

        this.specimenCode = specimenCode;
    }


    public String getSpecimenType() {
        return specimenType;
    }

    public void setSpecimenType(
            String specimenType) {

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

    public void setCollectedAt(
            OffsetDateTime collectedAt) {

        this.collectedAt = collectedAt;
    }


    public SpecimenStatus getStatus() {
        return status;
    }

    public void setStatus(SpecimenStatus status) {
        this.status = status;
    }

}
