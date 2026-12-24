package com.aarovya.admin.dto.response;

public class DashboardResponse {

    private long totalAccounts;

    private long activeAccounts;

    private long inactiveAccounts;

    private long suspendedAccounts;

    private long pendingVerifications;

    private long approvedVerifications;

    private long rejectedVerifications;

    private long openComplaints;

    private long inProgressComplaints;

    private long resolvedComplaints;

    public DashboardResponse() {
    }

    public DashboardResponse(long totalAccounts, long activeAccounts, long inactiveAccounts,
            long suspendedAccounts, long pendingVerifications, long approvedVerifications,
            long rejectedVerifications, long openComplaints, long inProgressComplaints,
            long resolvedComplaints) {
        this.totalAccounts = totalAccounts;
        this.activeAccounts = activeAccounts;
        this.inactiveAccounts = inactiveAccounts;
        this.suspendedAccounts = suspendedAccounts;
        this.pendingVerifications = pendingVerifications;
        this.approvedVerifications = approvedVerifications;
        this.rejectedVerifications = rejectedVerifications;
        this.openComplaints = openComplaints;
        this.inProgressComplaints = inProgressComplaints;
        this.resolvedComplaints = resolvedComplaints;
    }

    public long getTotalAccounts() {
        return totalAccounts;
    }

    public void setTotalAccounts(long totalAccounts) {
        this.totalAccounts = totalAccounts;
    }

    public long getActiveAccounts() {
        return activeAccounts;
    }

    public void setActiveAccounts(long activeAccounts) {
        this.activeAccounts = activeAccounts;
    }

    public long getInactiveAccounts() {
        return inactiveAccounts;
    }

    public void setInactiveAccounts(long inactiveAccounts) {
        this.inactiveAccounts = inactiveAccounts;
    }

    public long getSuspendedAccounts() {
        return suspendedAccounts;
    }

    public void setSuspendedAccounts(long suspendedAccounts) {
        this.suspendedAccounts = suspendedAccounts;
    }

    public long getPendingVerifications() {
        return pendingVerifications;
    }

    public void setPendingVerifications(long pendingVerifications) {
        this.pendingVerifications = pendingVerifications;
    }

    public long getApprovedVerifications() {
        return approvedVerifications;
    }

    public void setApprovedVerifications(long approvedVerifications) {
        this.approvedVerifications = approvedVerifications;
    }

    public long getRejectedVerifications() {
        return rejectedVerifications;
    }

    public void setRejectedVerifications(long rejectedVerifications) {
        this.rejectedVerifications = rejectedVerifications;
    }

    public long getOpenComplaints() {
        return openComplaints;
    }

    public void setOpenComplaints(long openComplaints) {
        this.openComplaints = openComplaints;
    }

    public long getInProgressComplaints() {
        return inProgressComplaints;
    }

    public void setInProgressComplaints(long inProgressComplaints) {
        this.inProgressComplaints = inProgressComplaints;
    }

    public long getResolvedComplaints() {
        return resolvedComplaints;
    }

    public void setResolvedComplaints(long resolvedComplaints) {
        this.resolvedComplaints = resolvedComplaints;
    }

}
