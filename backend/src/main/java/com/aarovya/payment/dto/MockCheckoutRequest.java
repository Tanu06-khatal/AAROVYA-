
package com.aarovya.payment.dto;

import jakarta.validation.constraints.NotNull;


public class MockCheckoutRequest {

    @NotNull(message = "Checkout outcome is required")
    private Boolean successful;


    public MockCheckoutRequest() {
    }


    public MockCheckoutRequest(Boolean successful) {

        this.successful = successful;
    }


    public Boolean getSuccessful() {

        return successful;
    }


    public void setSuccessful(Boolean successful) {

        this.successful = successful;
    }

}
