
package com.aarovya.appointment.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public class AppointmentRequest {


    @NotNull(message = "Availability ID is required")
    @Positive(message = "Availability ID must be positive")
    private Long availabilityId;


    @Size(max = 2000,
          message = "Reason cannot exceed 2000 characters")
    private String reason;


    // Default constructor

    public AppointmentRequest() {

    }


    // Parameterized constructor

    public AppointmentRequest(
            Long availabilityId,
            String reason) {

        this.availabilityId = availabilityId;
        this.reason = reason;
    }


    // Getters and setters

    public Long getAvailabilityId() {
        return availabilityId;
    }

    public void setAvailabilityId(Long availabilityId) {
        this.availabilityId = availabilityId;
    }


    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

}
