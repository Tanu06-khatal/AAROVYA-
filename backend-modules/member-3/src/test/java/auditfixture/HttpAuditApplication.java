package auditfixture;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.time.OffsetDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

import com.aarovya.AarovyaBackendApplication;
import com.aarovya.config.FoundationSecurityConfig;
import com.aarovya.admin.dto.response.*;
import com.aarovya.admin.enums.*;
import com.aarovya.admin.integration.*;
import com.aarovya.ai.dto.internal.*;
import com.aarovya.ai.dto.response.*;
import com.aarovya.ai.integration.*;
import com.aarovya.emergency.dto.response.AuditLogResponse;
import com.aarovya.record.dto.request.RecordShareRequest;
import com.aarovya.record.dto.response.RecordConsentResponse;
import com.aarovya.record.enums.RecordPermission;
import com.aarovya.record.integration.*;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.TextNode;
import com.sun.net.httpserver.HttpServer;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.springframework.boot.autoconfigure.EnableAutoConfiguration;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;
import org.springframework.context.annotation.*;
import org.springframework.data.domain.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Separate test-only application. Never loaded by the production entry point.
 * It requires a disposable database and authenticates opaque, random fixture
 * credentials. Production FoundationSecurityConfig is independently exercised.
 */
@Configuration(proxyBeanMethods = false)
@EnableAutoConfiguration(exclude = UserDetailsServiceAutoConfiguration.class)
@org.springframework.boot.autoconfigure.domain.EntityScan("com.aarovya")
@org.springframework.data.jpa.repository.config.EnableJpaRepositories("com.aarovya")
@ComponentScan(basePackages = "com.aarovya", excludeFilters = @ComponentScan.Filter(
        type = FilterType.ASSIGNABLE_TYPE, classes = {AarovyaBackendApplication.class, FoundationSecurityConfig.class}))
public class HttpAuditApplication {

    @Bean
    FixtureIdentity fixtureIdentity(JdbcTemplate jdbc) {
        return new FixtureIdentity(jdbc);
    }

    @Bean
    SecurityFilterChain fixtureChain(HttpSecurity http, FixtureIdentity fixture) throws Exception {
        // Dedicated bearer-only test server, with no browser credentials or sessions.
        return http.csrf(csrf -> csrf.disable())
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(r -> r.anyRequest().authenticated())
                .exceptionHandling(e -> e.authenticationEntryPoint((req, res, ex) -> {
                    res.setStatus(401);
                    res.setContentType("application/json");
                    res.getWriter().write("{\"code\":\"FIXTURE_UNAUTHENTICATED\"}");
                }))
                .addFilterBefore(new OncePerRequestFilter() {
                    @Override
                    protected boolean shouldNotFilterErrorDispatch() { return false; }

                    @Override
                    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                            FilterChain chain) throws ServletException, IOException {
                        String header = request.getHeader("Authorization");
                        Long actor = header != null && header.startsWith("Bearer ")
                                ? fixture.tokens.get(header.substring(7)) : null;
                        if (actor != null && fixture.active(actor)) {
                            var authentication = new UsernamePasswordAuthenticationToken(actor, null,
                                    List.of(new SimpleGrantedAuthority("ROLE_FIXTURE")));
                            authentication.setDetails(fixture.mfaTokens.contains(header.substring(7)));
                            SecurityContextHolder.getContext().setAuthentication(authentication);
                        }
                        chain.doFilter(request, response);
                    }
                }, UsernamePasswordAuthenticationFilter.class).build();
    }

    @Bean
    RecordMalwareScanner testScanner() {
        // Synthetic acceptance only. This is not a real malware scan.
        return file -> true;
    }

    @Bean
    AiSourceHandoff testHandoff() {
        return (patient, version, file, expiry, binding) -> UUID.randomUUID().toString();
    }

    @Bean
    AiReadIntegration testReadIntegration() {
        return FastAiFixture.current();
    }

    static final class FixtureIdentity implements RecordIntegration, AdminIntegration, ProfessionalVerificationIntegration {
        private final JdbcTemplate jdbc;
        private final Map<String, Long> tokens = new ConcurrentHashMap<>();
        private final Set<String> mfaTokens = ConcurrentHashMap.newKeySet();
        private final List<AuditLogResponse> audit = new CopyOnWriteArrayList<>();
        private final Map<Long, RecordConsentResponse> consent = new ConcurrentHashMap<>();
        FixtureIdentity(JdbcTemplate jdbc) { this.jdbc = jdbc; }

        String issue(Long actor) {
            String value = UUID.randomUUID().toString() + UUID.randomUUID();
            tokens.put(value, actor);
            if (actor != 1L && actor != 6L) mfaTokens.add(value);
            return value;
        }

        String issueWithoutMfa(Long actor) {
            String token = issue(actor);
            mfaTokens.remove(token);
            return token;
        }

        boolean active(Long actor) {
            List<String> rows = jdbc.queryForList("SELECT status FROM users WHERE user_id=?", String.class, actor);
            return !rows.isEmpty() && "ACTIVE".equals(rows.getFirst());
        }

        boolean admin(Long actor) { return active(actor) && (actor == 3L || actor == 4L); }

        @Override public Long currentUserId() {
            var auth = SecurityContextHolder.getContext().getAuthentication();
            return auth != null && auth.getPrincipal() instanceof Long id && active(id) ? id : null;
        }

        private boolean owner(Long actor, Long patient) {
            return (actor == 1L && patient == 1L) || (actor == 6L && patient == 2L);
        }

        @Override public boolean mayAccessPatient(Long actor, Long patient, RecordPermission permission) {
            if (!active(actor)) return false;
            if (permission == RecordPermission.EMERGENCY_ACCESS_AUTHORIZE
                    || permission == RecordPermission.EMERGENCY_ACCESS_REVIEW) return admin(actor) && patient == 1L;
            if (permission == RecordPermission.EMERGENCY_QR_CREATE || permission == RecordPermission.EMERGENCY_QR_REVOKE
                    || permission == RecordPermission.EMERGENCY_PROFILE_READ || permission == RecordPermission.EMERGENCY_PROFILE_WRITE
                    || permission == RecordPermission.EMERGENCY_ACCESS_HISTORY) return owner(actor, patient);
            return owner(actor, patient) || (patient == 1L && isActiveVerifiedDoctor(actor));
        }

        @Override public boolean mayAccessRecord(Long actor, Long patient, Long record, RecordPermission permission) {
            if (!active(actor)) return false;
            if (permission == RecordPermission.REVIEW_AUTHENTICITY)
                return actor == 5L && patient == 1L && isActiveVerifiedDoctor(actor) && validConsent(actor, record);
            if (owner(actor, patient)) return true;
            if (permission == RecordPermission.SHARE) return false;
            return patient == 1L && isActiveVerifiedDoctor(actor) && validConsent(actor, record);
        }

        private boolean validConsent(Long actor, Long record) {
            RecordConsentResponse c = consent.get(record);
            return c != null && actor.equals(c.getRecipientId()) && c.getExpiresAt().isAfter(OffsetDateTime.now())
                    && c.getRevokedAt() == null;
        }

        void revokeConsent(Long record) {
            RecordConsentResponse c = consent.get(record);
            if (c != null) c.setRevokedAt(OffsetDateTime.now());
        }

        @Override public boolean isActiveVerifiedDoctor(Long userId) {
            return active(userId) && (userId == 2L || userId == 5L)
                    && jdbc.queryForList("SELECT verification_status FROM \"doctorProfiles\" WHERE user_id=?", String.class, userId)
                            .contains("APPROVED");
        }
        @Override public boolean hasCurrentMfa(Long actor) {
            var auth = SecurityContextHolder.getContext().getAuthentication();
            return active(actor) && auth != null && actor.equals(auth.getPrincipal()) && Boolean.TRUE.equals(auth.getDetails());
        }
        @Override public boolean maySubmitVerification(Long actor, Long doctorId, Long labId) {
            return active(actor) && (actor == 2L || actor == 5L || actor == 4L || actor == 6L);
        }
        @Override public boolean mayAdminister(Long actor, AdminPermission permission, Long id) { return admin(actor); }

        @Override public RecordConsentResponse grantConsent(Long actor, Long patient, Long record, RecordShareRequest request) {
            RecordConsentResponse c = new RecordConsentResponse(1L, patient, record, request.getRecipientId(), actor,
                    request.getPurpose(), request.getPermissions(), "ACTIVE", OffsetDateTime.now(), request.getExpiresAt(), null);
            consent.put(record, c);
            return c;
        }
        @Override public void audit(Long actor, Long patient, String resourceType, Long resourceId, String action,
                String outcome, String reason, String requestId) {
            audit.add(new AuditLogResponse((long) audit.size() + 1, actor, patient, resourceType, resourceId,
                    action, outcome, requestId, OffsetDateTime.now()));
        }
        @Override public Page<AuditLogResponse> findEmergencyAccessHistory(Long actor, Long patient, Pageable pageable) {
            return page(audit.stream().filter(e -> patient.equals(e.getPatientId())
                    && (e.getAction().startsWith("EMERGENCY_ACCESS_") || e.getAction().startsWith("EMERGENCY_QR_"))).toList(), pageable);
        }
        @Override public Page<AuditLogResponse> findAuditEvents(Long actor, String action, Pageable pageable) {
            return page(audit.stream().filter(e -> action == null || action.equals(e.getAction())).toList(), pageable);
        }
        private <T> Page<T> page(List<T> all, Pageable pageable) {
            int from = (int) Math.min(pageable.getOffset(), all.size());
            int to = (int) Math.min((long) from + pageable.getPageSize(), all.size());
            return new PageImpl<>(all.subList(from, to), pageable, all.size());
        }

        private AccountResponse account(Long id, String status) {
            return new AccountResponse(id, "Synthetic account " + id, "fixture" + id + "@example.invalid",
                    AccountStatus.valueOf(status), List.of("FIXTURE"), OffsetDateTime.now(), OffsetDateTime.now());
        }
        @Override public Page<AccountResponse> findAccounts(Long actor, AccountStatus status, Pageable pageable) {
            List<AccountResponse> all = jdbc.query("SELECT user_id,status FROM users ORDER BY user_id",
                    (rs, i) -> account(rs.getLong(1), rs.getString(2)));
            return page(all.stream().filter(a -> status == null || a.getStatus() == status).toList(), pageable);
        }
        @Override public AccountResponse lockAccountForUpdate(Long id) {
            List<AccountResponse> rows = jdbc.query("SELECT user_id,status FROM users WHERE user_id=? FOR UPDATE",
                    (rs, i) -> account(rs.getLong(1), rs.getString(2)), id);
            return rows.isEmpty() ? null : rows.getFirst();
        }
        @Override public boolean mayChangeAccountStatus(Long actor, Long id, AccountStatus status) {
            return admin(actor) && id != 3L && id != 4L;
        }
        @Override public AccountResponse updateAccountStatus(Long id, AccountStatus status) {
            jdbc.update("UPDATE users SET status=? WHERE user_id=?", status.name(), id);
            return account(id, status.name());
        }
        @Override public void revokeUserSessions(Long id) {
            jdbc.update("UPDATE \"authSessions\" SET revoked_at=? WHERE user_id=? AND revoked_at IS NULL", OffsetDateTime.now(), id);
        }
        @Override public AccountCounts getAccountCounts(Long actor) {
            long all = jdbc.queryForObject("SELECT count(*) FROM users", Long.class);
            long active = jdbc.queryForObject("SELECT count(*) FROM users WHERE status='ACTIVE'", Long.class);
            long inactive = jdbc.queryForObject("SELECT count(*) FROM users WHERE status='INACTIVE'", Long.class);
            long suspended = jdbc.queryForObject("SELECT count(*) FROM users WHERE status='SUSPENDED'", Long.class);
            return new AccountCounts(all, active, inactive, suspended);
        }

        @Override public Long lockOwnerId(Long doctorId, Long labId) {
            List<Long> rows = doctorId != null
                    ? jdbc.queryForList("SELECT user_id FROM \"doctorProfiles\" WHERE doctor_id=? FOR UPDATE", Long.class, doctorId)
                    : jdbc.queryForList("SELECT owner_id FROM laboratories WHERE lab_id=? FOR UPDATE", Long.class, labId);
            return rows.isEmpty() ? null : rows.getFirst();
        }
        @Override public boolean isEligibleToApply(Long doctorId, Long labId) {
            String status = doctorId != null
                    ? jdbc.queryForObject("SELECT verification_status FROM \"doctorProfiles\" WHERE doctor_id=?", String.class, doctorId)
                    : jdbc.queryForObject("SELECT verification_status FROM laboratories WHERE lab_id=?", String.class, labId);
            return !"APPROVED".equals(status);
        }
        @Override public void updateVerificationStatus(Long doctorId, Long labId, VerificationStatus status) {
            if (doctorId != null) jdbc.update("UPDATE \"doctorProfiles\" SET verification_status=? WHERE doctor_id=?", status.name(), doctorId);
            else jdbc.update("UPDATE laboratories SET verification_status=? WHERE lab_id=?", status.name(), labId);
        }
    }

    static final class FastAiFixture implements AutoCloseable, AiReadIntegration {
        private static FastAiFixture instance;
        private final HttpServer server;
        private final ObjectMapper json = new ObjectMapper();
        private final Map<String, String> jobs = new ConcurrentHashMap<>();
        private final Map<Long, List<AiStoredMessage>> messages = new ConcurrentHashMap<>();
        private final String secret = UUID.randomUUID().toString();
        private long messageSequence = 100;
        private final java.util.concurrent.atomic.AtomicInteger nextJobStatus = new java.util.concurrent.atomic.AtomicInteger();
        FastAiFixture() throws IOException {
            instance = this;
            server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
            server.createContext("/internal/v1", e -> {
                int status = 200;
                String body = "{}";
                String path = e.getRequestURI().getPath();
                try {
                    if (!("Bearer " + secret).equals(e.getRequestHeaders().getFirst("Authorization"))) {
                        status = 401;
                    } else if (path.endsWith("/jobs") && e.getRequestMethod().equals("POST")) {
                        JsonNode input = json.readTree(e.getRequestBody());
                        String job = input.path("jobId").asText();
                        int forced = nextJobStatus.getAndSet(0);
                        if (forced != 0) status = forced;
                        else if (!input.path("sourceManifest").path("signature").isTextual()) status = 403;
                        else { jobs.put(job, "COMPLETED"); status = 202;
                            body = json.writeValueAsString(Map.of("jobId", job, "status", "QUEUED")); }
                    } else if (path.contains("/jobs/")) {
                        String id = path.substring(path.lastIndexOf('/') + 1);
                        if (!jobs.containsKey(id)) status = 404;
                        else body = json.writeValueAsString(Map.of("jobId", id, "status", jobs.get(id), "artifactIds", List.of(id)));
                    } else if (path.endsWith("/chat")) {
                        JsonNode input = json.readTree(e.getRequestBody());
                        Long conversation = Long.valueOf(input.path("conversationId").asText());
                        List<String> versions = new ArrayList<>();
                        input.path("sourceManifest").path("recordVersionIds").forEach(v -> versions.add(v.asText()));
                        long messageId = ++messageSequence;
                        AiSourceDependencies deps = new AiSourceDependencies(versions, List.of());
                        AiMessageResponse response = new AiMessageResponse(messageId, "ASSISTANT",
                                "Synthetic explanation", List.of(), "fixture-model", List.of("Synthetic only"), OffsetDateTime.now());
                        messages.computeIfAbsent(conversation, k -> new CopyOnWriteArrayList<>())
                                .add(new AiStoredMessage(conversation, response, deps));
                        body = json.writeValueAsString(Map.of("messageId", Long.toString(messageId), "message", response.getMessage(),
                                "citations", List.of(), "modelVersion", response.getModelVersion(),
                                "limitations", response.getLimitations(), "sourceDependencies",
                                Map.of("recordVersionIds", versions, "knowledgeSourceIds", List.of())));
                    } else status = 404;
                } catch (RuntimeException ex) { status = 500; body = "{}"; }
                byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
                e.getResponseHeaders().set("Content-Type", "application/json");
                e.sendResponseHeaders(status, bytes.length);
                e.getResponseBody().write(bytes);
                e.close();
            });
            server.start();
        }
        void rejectNextJob(int status) { nextJobStatus.set(status); }
        static FastAiFixture current() { return Objects.requireNonNull(instance); }
        String baseUrl() { return "http://127.0.0.1:" + server.getAddress().getPort() + "/internal/v1"; }
        String secret() { return secret; }
        @Override public List<AiArtifactResponse> findArtifacts(List<Long> jobIds) {
            return jobIds.stream().filter(id -> jobs.containsKey(id.toString()))
                    .map(id -> new AiArtifactResponse(id, id, "EXTRACTION", TextNode.valueOf("Synthetic observation"),
                            "fixture-model", "en", "UNREVIEWED", OffsetDateTime.now())).toList();
        }
        @Override public List<AiStoredMessage> findMessages(Long id) { return messages.getOrDefault(id, List.of()); }
        @Override public boolean isKnowledgeSourceApproved(Long id) { return false; }
        @Override public void close() { server.stop(0); instance = null; }
    }
}
