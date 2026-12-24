package com.aarovya.admin.service;

import java.util.Optional;
import java.util.HashSet;
import java.util.Set;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Slice;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.admin.dto.request.AccountStatusRequest;
import com.aarovya.admin.dto.response.AccountCounts;
import com.aarovya.admin.dto.response.AccountResponse;
import com.aarovya.admin.dto.response.DashboardResponse;
import com.aarovya.admin.entity.Complaint;
import com.aarovya.admin.entity.Verification;
import com.aarovya.admin.enums.AccountStatus;
import com.aarovya.admin.enums.AdminPermission;
import com.aarovya.admin.integration.AdminIntegration;
import com.aarovya.admin.repository.ComplaintRepository;
import com.aarovya.admin.repository.VerificationRepository;
import com.aarovya.emergency.dto.response.AuditLogResponse;
import com.aarovya.record.exception.RecordException;

@Service("member3AdminService")
@Transactional
public class AdminService {

    private final AdminAuthorization authorization;
    private final Optional<AdminIntegration> integration;
    private final VerificationRepository verifications;
    private final ComplaintRepository complaints;

    public AdminService(AdminAuthorization authorization, Optional<AdminIntegration> integration,
            VerificationRepository verifications, ComplaintRepository complaints) {
        this.authorization = authorization;
        this.integration = integration;
        this.verifications = verifications;
        this.complaints = complaints;
    }

    public Page<AccountResponse> listAccounts(AccountStatus status, int page, int size, String requestId) {
        PageRequest pageable = AdminInputs.pageRequest(page, size).withSort(Sort.by(Sort.Direction.DESC, "createdAt", "userId"));
        Long actor = authorization.currentActor();
        authorization.requireAdmin(actor, AdminPermission.ACCOUNT_LIST, "ACCOUNT", null, requestId);
        Page<AccountResponse> accounts = shared().findAccounts(actor, status, pageable);
        if (!AdminInputs.validPage(accounts, pageable)) {
            throw AdminInputs.unavailable("Shared account listing is unavailable.");
        }
        // The adapter must filter before counting/paging. Reject incorrectly scoped data in its entirety.
        Set<Long> seen = new HashSet<>();
        for (AccountResponse account : accounts) {
            if (account == null || account.getUserId() == null || account.getUserId() <= 0 || !seen.add(account.getUserId()) || account.getStatus() == null
                    || (status != null && status != account.getStatus())
                    || !authorization.mayAdminister(actor, AdminPermission.ACCOUNT_LIST, account.getUserId())) {
                throw AdminInputs.unavailable("Shared account listing returned an invalid scope.");
            }
        }
        authorization.audit(actor, "ACCOUNT", null, "ACCOUNT_LIST", "ALLOWED", null, requestId);
        return accounts.map(this::safeAccount);
    }

    public AccountResponse updateAccount(Long id, AccountStatusRequest request, String requestId) {
        AdminInputs.validateId(id);
        if (request == null || request.getStatus() == null || !AdminInputs.validText(request.getReason())) {
            throw AdminInputs.invalid("An account status and reason are required.");
        }
        Long actor = authorization.currentActor();
        authorization.requireAdmin(actor, AdminPermission.ACCOUNT_STATUS_CHANGE, "ACCOUNT", null, requestId);
        AdminIntegration accounts = shared();
        AccountResponse current = accounts.lockAccountForUpdate(id);
        if (current == null) {
            authorization.audit(actor, "ACCOUNT", id, "ACCOUNT_STATUS_CHANGE", "DENIED", "Missing resource", requestId);
            throw new RecordException(HttpStatus.NOT_FOUND, "ACCOUNT_NOT_FOUND", "Account not found.");
        }
        if (!id.equals(current.getUserId()) || current.getStatus() == null) {
            throw AdminInputs.unavailable("Shared account lock returned an invalid account.");
        }
        authorization.requireAdmin(actor, AdminPermission.ACCOUNT_STATUS_CHANGE, "ACCOUNT", id, requestId);
        // Member 1 evaluates current target roles and the exact status change after locking the account.
        if (!accounts.mayChangeAccountStatus(actor, id, request.getStatus())) {
            authorization.audit(actor, "ACCOUNT", id, "ACCOUNT_STATUS_CHANGE", "DENIED", "Account status change is not permitted", requestId);
            throw new RecordException(HttpStatus.FORBIDDEN, "ACCESS_DENIED", "Account status change is not permitted.");
        }

        AccountResponse updated = accounts.updateAccountStatus(id, request.getStatus());
        if (updated == null || !id.equals(updated.getUserId()) || updated.getStatus() != request.getStatus()) {
            throw AdminInputs.unavailable("Shared account update did not return the expected status.");
        }
        if (request.getStatus() != AccountStatus.ACTIVE) {
            accounts.revokeUserSessions(id);
        }
        authorization.audit(actor, "ACCOUNT", id, "ACCOUNT_STATUS_CHANGE", "ALLOWED",
                request.getStatus().name() + ": " + request.getReason().strip(), requestId);
        return safeAccount(updated);
    }

    public Page<AuditLogResponse> listAuditEvents(String action, int page, int size, String requestId) {
        PageRequest pageable = AdminInputs.pageRequest(page, size).withSort(Sort.by(Sort.Direction.DESC, "createdAt", "auditId"));
        if (action != null && (!AdminInputs.validText(action) || action.length() > 50)) {
            throw AdminInputs.invalid("Invalid audit action filter.");
        }
        Long actor = authorization.currentActor();
        authorization.requireAdmin(actor, AdminPermission.AUDIT_LIST, "AUDIT_EVENT", null, requestId);
        Page<AuditLogResponse> events = shared().findAuditEvents(actor, action, pageable);
        if (!AdminInputs.validPage(events, pageable)) {
            throw AdminInputs.unavailable("Shared audit listing is unavailable.");
        }
        Set<Long> seen = new HashSet<>();
        for (AuditLogResponse event : events) {
            if (event == null || event.getAuditId() == null || event.getAuditId() <= 0 || !seen.add(event.getAuditId())
                    || !safeAuditText(event.getAction(), 50) || !safeAuditText(event.getResourceType(), 50)
                    || !safeAuditText(event.getRequestId(), 100) || event.getCreatedAt() == null
                    || !("ALLOWED".equals(event.getOutcome()) || "DENIED".equals(event.getOutcome()))
                    || (action != null && !action.equals(event.getAction()))
                    || !authorization.mayAdminister(actor, AdminPermission.AUDIT_LIST, event.getAuditId())) {
                throw AdminInputs.unavailable("Shared audit listing returned an invalid scope.");
            }
        }
        authorization.audit(actor, "AUDIT_EVENT", null, "AUDIT_LIST", "ALLOWED", null, requestId);
        // The shared DTO already excludes reasons and IP addresses. Omit patient identity from this admin view.
        return events.map(event -> new AuditLogResponse(event.getAuditId(), event.getActorId(), null,
                event.getResourceType(), event.getResourceId(), event.getAction(), event.getOutcome(), event.getRequestId(),
                event.getCreatedAt()));
    }

    public DashboardResponse dashboard(String requestId) {
        Long actor = authorization.currentActor();
        authorization.requireAdmin(actor, AdminPermission.DASHBOARD, "DASHBOARD", null, requestId);
        authorization.requireAdmin(actor, AdminPermission.DASHBOARD_VERIFICATIONS, "VERIFICATION", null, requestId);
        authorization.requireAdmin(actor, AdminPermission.DASHBOARD_COMPLAINTS, "COMPLAINT", null, requestId);
        AccountCounts counts = shared().getAccountCounts(actor);
        validateAccountCounts(counts);

        long pending = 0;
        long approved = 0;
        long rejected = 0;
        Pageable batch = PageRequest.of(0, 100);
        Slice<Verification> verificationSlice;
        do {
            verificationSlice = verifications.findAllByOrderByCreatedAtDescVerificationIdDesc(batch);
            for (Verification verification : verificationSlice) {
                if (authorization.mayAdminister(actor, AdminPermission.DASHBOARD_VERIFICATIONS, verification.getVerificationId())) {
                    switch (verification.getStatus()) {
                        case PENDING -> pending++;
                        case APPROVED -> approved++;
                        case REJECTED -> rejected++;
                    }
                }
            }
            batch = verificationSlice.nextPageable();
        } while (verificationSlice.hasNext());
        long open = 0;
        long inProgress = 0;
        long resolved = 0;
        batch = PageRequest.of(0, 100);
        Slice<Complaint> complaintSlice;
        do {
            complaintSlice = complaints.findAllByOrderByCreatedAtDescComplaintIdDesc(batch);
            for (Complaint complaint : complaintSlice) {
                if (authorization.mayAdminister(actor, AdminPermission.DASHBOARD_COMPLAINTS, complaint.getComplaintId())) {
                    switch (complaint.getStatus()) {
                        case OPEN -> open++;
                        case IN_PROGRESS -> inProgress++;
                        case RESOLVED -> resolved++;
                    }
                }
            }
            batch = complaintSlice.nextPageable();
        } while (complaintSlice.hasNext());
        authorization.audit(actor, "DASHBOARD", null, "DASHBOARD", "ALLOWED", null, requestId);
        return new DashboardResponse(counts.getTotalAccounts(), counts.getActiveAccounts(), counts.getInactiveAccounts(),
                counts.getSuspendedAccounts(), pending, approved, rejected, open, inProgress, resolved);
    }

    private void validateAccountCounts(AccountCounts counts) {
        if (counts == null || counts.getTotalAccounts() == null || counts.getActiveAccounts() == null
                || counts.getInactiveAccounts() == null || counts.getSuspendedAccounts() == null) {
            throw AdminInputs.unavailable("Shared dashboard account counts are unavailable.");
        }
        long total = counts.getTotalAccounts();
        long active = counts.getActiveAccounts();
        long inactive = counts.getInactiveAccounts();
        long suspended = counts.getSuspendedAccounts();
        if (total < 0 || active < 0 || inactive < 0 || suspended < 0 || active > total
                || inactive > total - active || suspended != total - active - inactive) {
            throw AdminInputs.unavailable("Shared dashboard account counts are inconsistent.");
        }
    }

    private boolean safeAuditText(String value, int maximum) {
        return value != null && !value.isBlank() && value.length() <= maximum
                && value.chars().noneMatch(Character::isISOControl);
    }

    private AdminIntegration shared() {
        return integration.orElseThrow(() -> AdminInputs.unavailable("Shared administration services are unavailable."));
    }

    private AccountResponse safeAccount(AccountResponse account) {
        return new AccountResponse(account.getUserId(), account.getFullName(), account.getEmail(), account.getStatus(),
                account.getRoles(), account.getCreatedAt(), account.getUpdatedAt());
    }
}
