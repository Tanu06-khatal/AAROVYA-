
package com.aarovya.lab.dto;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

import com.aarovya.lab.enums.LabBookingStatus;

public class LabBookingResponse {


    private Long bookingId;

    private Long patientId;

    private Long testId;

    private Long labId;

    private String labName;

    private String testName;

    private OffsetDateTime bookingTime;

    private BigDecimal priceAtBooking;

    private LabBookingStatus status;

    private OffsetDateTime createdAt;


    // Default constructor

    public LabBookingResponse() {

    }


    // Parameterized constructor

    public LabBookingResponse(
            Long bookingId,
            Long patientId,
            Long testId,
            Long labId,
            String labName,
            String testName,
            OffsetDateTime bookingTime,
            BigDecimal priceAtBooking,
            LabBookingStatus status,
            OffsetDateTime createdAt) {

        this.bookingId = bookingId;
        this.patientId = patientId;
        this.testId = testId;
        this.labId = labId;
        this.labName = labName;
        this.testName = testName;
        this.bookingTime = bookingTime;
        this.priceAtBooking = priceAtBooking;
        this.status = status;
        this.createdAt = createdAt;
    }


    // Getters and setters

    public Long getBookingId() {
        return bookingId;
    }

    public void setBookingId(Long bookingId) {
        this.bookingId = bookingId;
    }


    public Long getPatientId() {
        return patientId;
    }

    public void setPatientId(Long patientId) {
        this.patientId = patientId;
    }


    public Long getTestId() {
        return testId;
    }

    public void setTestId(Long testId) {
        this.testId = testId;
    }


    public Long getLabId() {
        return labId;
    }

    public void setLabId(Long labId) {
        this.labId = labId;
    }


    public String getLabName() {
        return labName;
    }

    public void setLabName(String labName) {
        this.labName = labName;
    }


    public String getTestName() {
        return testName;
    }

    public void setTestName(String testName) {
        this.testName = testName;
    }


    public OffsetDateTime getBookingTime() {
        return bookingTime;
    }

    public void setBookingTime(
            OffsetDateTime bookingTime) {

        this.bookingTime = bookingTime;
    }


    public BigDecimal getPriceAtBooking() {
        return priceAtBooking;
    }

    public void setPriceAtBooking(
            BigDecimal priceAtBooking) {

        this.priceAtBooking = priceAtBooking;
    }


    public LabBookingStatus getStatus() {
        return status;
    }

    public void setStatus(LabBookingStatus status) {
        this.status = status;
    }


    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(
            OffsetDateTime createdAt) {

        this.createdAt = createdAt;
    }

}
