
package com.aarovya.lab.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class PublishResultRequest {


    @NotBlank(message = "Idempotency key is required")
    @Size(max = 200,
          message = "Idempotency key cannot exceed 200 characters")
    private String idempotencyKey;


    // Default constructor

    public PublishResultRequest() {

    }


    // Parameterized constructor

    public PublishResultRequest(
            String idempotencyKey) {

        this.idempotencyKey = idempotencyKey;
    }


    // Getter and setter

    public String getIdempotencyKey() {
        return idempotencyKey;
    }

    public void setIdempotencyKey(
            String idempotencyKey) {

        this.idempotencyKey = idempotencyKey;
    }

}
