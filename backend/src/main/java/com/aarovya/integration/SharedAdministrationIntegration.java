package com.aarovya.integration;

import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.aarovya.admin.dto.response.AccountCounts;
import com.aarovya.admin.dto.response.AccountResponse;
import com.aarovya.admin.enums.AccountStatus;
import com.aarovya.admin.enums.VerificationStatus;
import com.aarovya.admin.integration.AdminIntegration;
import com.aarovya.admin.integration.ProfessionalVerificationIntegration;
import com.aarovya.dao.AuditLogDao;
import com.aarovya.dao.UserDao;
import com.aarovya.emergency.dto.response.AuditLogResponse;
import com.aarovya.entities.AuditLog;
import com.aarovya.entities.User;
import com.aarovya.record.exception.RecordException;
import com.aarovya.services.AuthSessionService;

@Service
@Transactional(readOnly = true)
public class SharedAdministrationIntegration implements AdminIntegration, ProfessionalVerificationIntegration {
    private final UserDao users;
    private final AuditLogDao audit;
    private final AuthSessionService sessions;
    private final SharedIdentityGateway identity;
    private final JdbcTemplate jdbc;

    public SharedAdministrationIntegration(UserDao users, AuditLogDao audit, AuthSessionService sessions,
            SharedIdentityGateway identity, JdbcTemplate jdbc) {
        this.users = users;
        this.audit = audit;
        this.sessions = sessions;
        this.identity = identity;
        this.jdbc = jdbc;
    }

    private void requireAdmin(Long actorId) {
        if (!identity.hasRole(actorId, "ADMIN")) {
            throw new RecordException(HttpStatus.FORBIDDEN, "ACCESS_DENIED", "Access denied");
        }
    }

    @Override
    public Page<AccountResponse> findAccounts(Long actorId, AccountStatus status, Pageable pageable) {
        requireAdmin(actorId);
        return (status == null ? users.findAll(pageable) : users.findByStatus(status.name(), pageable))
                .map(SharedAdministrationIntegration::toAccountResponse);
    }

    @Override
    @Transactional
    public AccountResponse lockAccountForUpdate(Long userId) {
        return users.findByUserIdForUpdate(userId).map(SharedAdministrationIntegration::toAccountResponse).orElse(null);
    }

    @Override
    public boolean mayChangeAccountStatus(Long actorId, Long userId, AccountStatus newStatus) {
        return newStatus != null && identity.hasRole(actorId, "ADMIN") && !actorId.equals(userId)
                && users.findById(userId).map(user -> user.getRoles().stream()
                        .noneMatch(role -> "ADMIN".equals(role.getRoleName()))).orElse(false);
    }

    @Override
    @Transactional
    public AccountResponse updateAccountStatus(Long userId, AccountStatus status) {
        User user = users.findByUserIdForUpdate(userId).orElseThrow(() -> new RecordException(
                HttpStatus.NOT_FOUND, "NOT_FOUND", "Account not found"));
        user.setStatus(status.name());
        return toAccountResponse(users.saveAndFlush(user));
    }

    @Override
    @Transactional
    public void revokeUserSessions(Long userId) {
        sessions.revokeAllSessions(userId);
    }

    @Override
    public Page<AuditLogResponse> findAuditEvents(Long actorId, String action, Pageable pageable) {
        requireAdmin(actorId);
        return (action == null || action.isBlank() ? audit.findAll(pageable) : audit.findByAction(action, pageable))
                .map(SharedAdministrationIntegration::toAuditResponse);
    }

    @Override
    public AccountCounts getAccountCounts(Long actorId) {
        requireAdmin(actorId);
        return new AccountCounts(users.count(), users.countByStatus("ACTIVE"), users.countByStatus("INACTIVE"),
                users.countByStatus("SUSPENDED"));
    }

    private static AccountResponse toAccountResponse(User user) {
        return new AccountResponse(user.getUserId(), user.getFullName(), user.getEmail(), AccountStatus.valueOf(user.getStatus()),
                user.getRoles().stream().map(role -> role.getRoleName()).sorted().toList(), user.getCreatedAt(), user.getUpdatedAt());
    }

    static AuditLogResponse toAuditResponse(AuditLog event) {
        return new AuditLogResponse(event.getAuditId(), event.getActor() == null ? null : event.getActor().getUserId(),
                event.getPatientProfile() == null ? null : event.getPatientProfile().getPatientProfileId(), event.getResourceType(),
                event.getResourceId(), event.getAction(), "SUCCESS".equals(event.getOutcome()) ? "ALLOWED" : event.getOutcome(),
                event.getRequestId(), event.getCreatedAt());
    }

    @Override
    @Transactional
    public Long lockOwnerId(Long doctorId, Long labId) {
        List<Long> owners;
        if (doctorId != null && labId == null) {
            owners = jdbc.query("SELECT user_id FROM \"doctorProfiles\" WHERE doctor_id = ? FOR UPDATE",
                    (row, index) -> row.getLong(1), doctorId);
        } else if (labId != null && doctorId == null) {
            owners = jdbc.query("SELECT owner_id FROM laboratories WHERE lab_id = ? FOR UPDATE",
                    (row, index) -> row.getLong(1), labId);
        } else {
            return null;
        }
        return owners.stream().findFirst().orElse(null);
    }

    @Override
    public boolean isEligibleToApply(Long doctorId, Long labId) {
        List<String> statuses;
        if (doctorId != null && labId == null) {
            statuses = jdbc.queryForList("SELECT verification_status FROM \"doctorProfiles\" WHERE doctor_id = ?", String.class, doctorId);
        } else if (labId != null && doctorId == null) {
            statuses = jdbc.queryForList("SELECT verification_status FROM laboratories WHERE lab_id = ?", String.class, labId);
        } else {
            return false;
        }
        return statuses.stream().anyMatch(status -> "PENDING".equals(status) || "REJECTED".equals(status));
    }

    @Override
    @Transactional
    public void updateVerificationStatus(Long doctorId, Long labId, VerificationStatus status) {
        int updated;
        if (doctorId != null && labId == null) {
            updated = jdbc.update("UPDATE \"doctorProfiles\" SET verification_status = ? WHERE doctor_id = ?", status.name(), doctorId);
        } else if (labId != null && doctorId == null) {
            updated = jdbc.update("UPDATE laboratories SET verification_status = ? WHERE lab_id = ?", status.name(), labId);
        } else {
            updated = 0;
        }
        if (updated != 1) throw new RecordException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Professional profile not found");
    }
}
