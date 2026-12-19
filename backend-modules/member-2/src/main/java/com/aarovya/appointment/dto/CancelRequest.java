
package com.aarovya.appointment.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class CancelRequest {


    @NotBlank(message = "Cancellation reason is required")
    @Size(max = 500,
          message = "Cancellation reason cannot exceed 500 characters")
    private String reason;


    // Default constructor

    public CancelRequest() {

    }


    // Parameterized constructor

    public CancelRequest(String reason) {

        this.reason = reason;
    }


    // Getters and setters

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

}
