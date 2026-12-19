package com.aarovya.admin.dto.response;

import java.time.OffsetDateTime;
import java.util.List;
import com.aarovya.admin.enums.AccountStatus;

public class AccountResponse {

    private Long userId;

    private String fullName;

    private String email;

    private AccountStatus status;

    private List<String> roles;

    private OffsetDateTime createdAt;

    private OffsetDateTime updatedAt;

    public AccountResponse() {
    }

    public AccountResponse(Long userId, String fullName, String email, AccountStatus status,
            List<String> roles, OffsetDateTime createdAt, OffsetDateTime updatedAt) {
        this.userId = userId;
        this.fullName = fullName;
        this.email = email;
        this.status = status;
        this.roles = roles;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public AccountStatus getStatus() {
        return status;
    }

    public void setStatus(AccountStatus status) {
        this.status = status;
    }

    public List<String> getRoles() {
        return roles;
    }

    public void setRoles(List<String> roles) {
        this.roles = roles;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(OffsetDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public OffsetDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(OffsetDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

}
