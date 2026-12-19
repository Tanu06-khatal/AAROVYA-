package com.aarovya.admin.integration;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.aarovya.admin.dto.response.AccountCounts;
import com.aarovya.admin.dto.response.AccountResponse;
import com.aarovya.admin.enums.AccountStatus;
import com.aarovya.emergency.dto.response.AuditLogResponse;

/** Member 1 owns these account, session and audit queries. No production entities are duplicated here. */
public interface AdminIntegration {

    // Scope and status-filter before pagination and return only nonclinical account metadata.
    Page<AccountResponse> findAccounts(Long actorId, AccountStatus status, Pageable pageable);

    // Acquire a row lock in the caller's transaction before evaluating the target and updating it.
    AccountResponse lockAccountForUpdate(Long userId);

    // Check precise permission for the target's current roles, intended status and privileged-account policy.
    boolean mayChangeAccountStatus(Long actorId, Long userId, AccountStatus newStatus);

    AccountResponse updateAccountStatus(Long userId, AccountStatus status);

    // Revoke all sessions within the account transaction. Shared authentication must check account status on every request.
    void revokeUserSessions(Long userId);

    // Scope/filter before pagination; return metadata only, never clinical content, credentials, IPs or free-text reasons.
    Page<AuditLogResponse> findAuditEvents(Long actorId, String action, Pageable pageable);

    // Return complete nonclinical account counts scoped to the administrator's dashboard permission.
    AccountCounts getAccountCounts(Long actorId);
}
