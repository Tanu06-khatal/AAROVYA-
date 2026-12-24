package com.aarovya.admin.dto.response;

public class AccountCounts {

    private Long totalAccounts;

    private Long activeAccounts;

    private Long inactiveAccounts;

    private Long suspendedAccounts;

    public AccountCounts() {
    }

    public AccountCounts(Long totalAccounts, Long activeAccounts, Long inactiveAccounts,
            Long suspendedAccounts) {
        this.totalAccounts = totalAccounts;
        this.activeAccounts = activeAccounts;
        this.inactiveAccounts = inactiveAccounts;
        this.suspendedAccounts = suspendedAccounts;
    }

    public Long getTotalAccounts() {
        return totalAccounts;
    }

    public void setTotalAccounts(Long totalAccounts) {
        this.totalAccounts = totalAccounts;
    }

    public Long getActiveAccounts() {
        return activeAccounts;
    }

    public void setActiveAccounts(Long activeAccounts) {
        this.activeAccounts = activeAccounts;
    }

    public Long getInactiveAccounts() {
        return inactiveAccounts;
    }

    public void setInactiveAccounts(Long inactiveAccounts) {
        this.inactiveAccounts = inactiveAccounts;
    }

    public Long getSuspendedAccounts() {
        return suspendedAccounts;
    }

    public void setSuspendedAccounts(Long suspendedAccounts) {
        this.suspendedAccounts = suspendedAccounts;
    }

}
