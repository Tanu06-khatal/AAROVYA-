
package com.aarovya.consultation.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class ConsultationMessageRequest {


    @NotBlank(message = "Message is required")
    @Size(max = 5000,
          message = "Message cannot exceed 5000 characters")
    private String message;


    // Default constructor

    public ConsultationMessageRequest() {

    }


    // Parameterized constructor

    public ConsultationMessageRequest(String message) {

        this.message = message;
    }


    // Getter and setter

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

}
