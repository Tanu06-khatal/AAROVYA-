
package com.aarovya.lab.dto;

import java.time.OffsetDateTime;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public class LabBookingRequest {


    @NotNull(message = "Lab test ID is required")
    @Positive(message = "Lab test ID must be positive")
    private Long testId;


    @NotNull(message = "Booking time is required")
    @Future(message = "Booking time must be in the future")
    private OffsetDateTime bookingTime;


    // Default constructor

    public LabBookingRequest() {

    }


    // Parameterized constructor

    public LabBookingRequest(
            Long testId,
            OffsetDateTime bookingTime) {

        this.testId = testId;
        this.bookingTime = bookingTime;
    }


    // Getters and setters

    public Long getTestId() {
        return testId;
    }

    public void setTestId(Long testId) {
        this.testId = testId;
    }


    public OffsetDateTime getBookingTime() {
        return bookingTime;
    }

    public void setBookingTime(
            OffsetDateTime bookingTime) {

        this.bookingTime = bookingTime;
    }

}
