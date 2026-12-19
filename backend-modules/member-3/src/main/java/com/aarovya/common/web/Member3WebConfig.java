package com.aarovya.common.web;

import java.util.Optional;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.HandlerMapping;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import com.aarovya.record.integration.RecordIntegration;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Configuration
public class Member3WebConfig implements WebMvcConfigurer {
    private final Member3RateLimiter limiter;
    private final Optional<RecordIntegration> integration;
    private final int qrLimit;
    private final int aiWriteLimit;
    private final int aiReadLimit;

    public Member3WebConfig(Member3RateLimiter limiter, Optional<RecordIntegration> integration,
            @Value("${aarovya.rate-limit.qr-per-minute:20}") int qrLimit,
            @Value("${aarovya.rate-limit.ai-write-per-minute:60}") int aiWriteLimit,
            @Value("${aarovya.rate-limit.ai-read-per-minute:120}") int aiReadLimit) {
        this.limiter = limiter;
        this.integration = integration;
        this.qrLimit = qrLimit;
        this.aiWriteLimit = aiWriteLimit;
        this.aiReadLimit = aiReadLimit;
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new HandlerInterceptor() {
            @Override
            public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
                if (!(handler instanceof HandlerMethod method)) return true;
                String domain = method.getBeanType().getPackageName();
                if (!domain.startsWith("com.aarovya.record.") && !domain.startsWith("com.aarovya.timeline.")
                        && !domain.startsWith("com.aarovya.emergency.") && !domain.startsWith("com.aarovya.admin.")
                        && !domain.startsWith("com.aarovya.ai.")) return true;
                response.setHeader("Cache-Control", "no-store");
                Object mapping = request.getAttribute(HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE);
                if (mapping == null || integration.isEmpty()) return true;
                String route = mapping.toString();
                int limit;
                if (route.contains("/emergency-qr") || route.contains("/emergency-access")) limit = qrLimit;
                else if (domain.startsWith("com.aarovya.ai."))
                    limit = "GET".equals(request.getMethod()) ? aiReadLimit : aiWriteLimit;
                else return true;
                Long actor = integration.get().currentUserId();
                if (actor != null && actor > 0) {
                    try {
                        limiter.check(actor, request.getMethod() + " " + route, limit, System.nanoTime());
                    } catch (com.aarovya.record.exception.RecordException ex) {
                        integration.get().audit(actor, null, "API", null, "RATE_LIMIT", "DENIED",
                                ex.getCode(), ApiResponses.requestId(request));
                        throw ex;
                    }
                }
                return true;
            }
        }).addPathPatterns("/api/v1/**");
    }
}
