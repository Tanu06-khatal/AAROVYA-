package com.aarovya.admin.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import com.aarovya.admin.enums.AccountStatus;

public class AccountStatusRequest {

    @NotNull
    private AccountStatus status;

    @NotBlank
    private String reason;

    public AccountStatusRequest() {
    }

    public AccountStatusRequest(AccountStatus status, String reason) {
        this.status = status;
        this.reason = reason;
    }

    public AccountStatus getStatus() {
        return status;
    }

    public void setStatus(AccountStatus status) {
        this.status = status;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

}
