
package com.aarovya.appointment.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public class RescheduleRequest {


    @NotNull(message = "New availability ID is required")
    @Positive(message = "New availability ID must be positive")
    private Long newAvailabilityId;


    // Default constructor

    public RescheduleRequest() {

    }


    // Parameterized constructor

    public RescheduleRequest(
            Long newAvailabilityId) {

        this.newAvailabilityId = newAvailabilityId;
    }


    // Getters and setters

    public Long getNewAvailabilityId() {
        return newAvailabilityId;
    }

    public void setNewAvailabilityId(
            Long newAvailabilityId) {

        this.newAvailabilityId = newAvailabilityId;
    }

}
