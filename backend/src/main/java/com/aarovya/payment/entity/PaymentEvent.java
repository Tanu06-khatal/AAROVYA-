
package com.aarovya.payment.entity;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.aarovya.payment.enums.PaymentEventStatus;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;


@Entity
@Table(
    name = "payment_events",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uq_payment_provider_event",
            columnNames = {
                "provider",
                "provider_event_id"
            }
        )
    }
)
public class PaymentEvent {


    // ==========================================
    // 1. PRIMARY KEY
    // ==========================================

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "payment_event_id")
    private Long paymentEventId;


    // ==========================================
    // 2. PAYMENT RELATIONSHIP
    // ==========================================

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
        name = "payment_id",
        nullable = false,
        updatable = false
    )
    private Payment payment;


    // ==========================================
    // 3. PAYMENT PROVIDER
    // ==========================================

    @Column(
        name = "provider",
        nullable = false,
        length = 50,
        updatable = false
    )
    private String provider;


    // ==========================================
    // 4. PROVIDER EVENT ID
    // ==========================================

    @Column(
        name = "provider_event_id",
        nullable = false,
        length = 200,
        updatable = false
    )
    private String providerEventId;


    // ==========================================
    // 5. EVENT TYPE
    // ==========================================

    @Column(
        name = "event_type",
        nullable = false,
        length = 100,
        updatable = false
    )
    private String eventType;


    // ==========================================
    // 6. PROVIDER ORDER ID
    // ==========================================

    @Column(
        name = "provider_order_id",
        nullable = false,
        length = 200,
        updatable = false
    )
    private String providerOrderId;


    // ==========================================
    // 7. PROVIDER PAYMENT ID
    // ==========================================

    @Column(
        name = "provider_payment_id",
        length = 200,
        updatable = false
    )
    private String providerPaymentId;


    // ==========================================
    // 8. EVENT AMOUNT
    // ==========================================

    @Column(
        name = "amount",
        precision = 12,
        scale = 2,
        updatable = false
    )
    private BigDecimal amount;


    // ==========================================
    // 9. CURRENCY
    // ==========================================

    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(
        name = "currency",
        length = 3,
        columnDefinition = "CHAR(3)",
        updatable = false
    )
    private String currency;


    // ==========================================
    // 10. PROCESSING STATUS
    // ==========================================

    @Enumerated(EnumType.STRING)
    @Column(
        name = "processing_status",
        nullable = false,
        length = 20
    )
    private PaymentEventStatus processingStatus =
            PaymentEventStatus.RECEIVED;


    // ==========================================
    // 11. RECEIVED TIMESTAMP
    // ==========================================

    @Column(
        name = "received_at",
        nullable = false,
        updatable = false
    )
    private OffsetDateTime receivedAt;


    // ==========================================
    // 12. PROCESSED TIMESTAMP
    // ==========================================

    @Column(name = "processed_at")
    private OffsetDateTime processedAt;


    // ==========================================
    // 13. FAILURE REASON
    // ==========================================

    @Column(
        name = "failure_reason",
        length = 500
    )
    private String failureReason;


    // ==========================================
    // 14. DEFAULT CONSTRUCTOR
    // ==========================================

    public PaymentEvent() {
    }


    // ==========================================
    // 15. PARAMETERIZED CONSTRUCTOR
    // ==========================================

    public PaymentEvent(
            Payment payment,
            String provider,
            String providerEventId,
            String eventType,
            String providerOrderId,
            String providerPaymentId,
            BigDecimal amount,
            String currency) {

        this.payment = payment;

        this.provider = provider;

        this.providerEventId = providerEventId;

        this.eventType = eventType;

        this.providerOrderId = providerOrderId;

        this.providerPaymentId = providerPaymentId;

        this.amount = amount;

        this.currency = currency;

        this.processingStatus =
                PaymentEventStatus.RECEIVED;
    }


    // ==========================================
    // 16. BEFORE INSERT
    // ==========================================

    @PrePersist
    protected void onCreate() {

        if (receivedAt == null) {

            receivedAt =
                OffsetDateTime.now(ZoneOffset.UTC);
        }

        if (processingStatus == null) {

            processingStatus =
                PaymentEventStatus.RECEIVED;
        }
    }


    // ==========================================
    // 17. GETTERS AND SETTERS
    // ==========================================

    public Long getPaymentEventId() {

        return paymentEventId;
    }

    public void setPaymentEventId(
            Long paymentEventId) {

        this.paymentEventId = paymentEventId;
    }


    public Payment getPayment() {

        return payment;
    }

    public void setPayment(Payment payment) {

        this.payment = payment;
    }


    public String getProvider() {

        return provider;
    }

    public void setProvider(String provider) {

        this.provider = provider;
    }


    public String getProviderEventId() {

        return providerEventId;
    }

    public void setProviderEventId(
            String providerEventId) {

        this.providerEventId = providerEventId;
    }


    public String getEventType() {

        return eventType;
    }

    public void setEventType(String eventType) {

        this.eventType = eventType;
    }


    public String getProviderOrderId() {

        return providerOrderId;
    }

    public void setProviderOrderId(
            String providerOrderId) {

        this.providerOrderId = providerOrderId;
    }


    public String getProviderPaymentId() {

        return providerPaymentId;
    }

    public void setProviderPaymentId(
            String providerPaymentId) {

        this.providerPaymentId =
                providerPaymentId;
    }


    public BigDecimal getAmount() {

        return amount;
    }

    public void setAmount(BigDecimal amount) {

        this.amount = amount;
    }


    public String getCurrency() {

        return currency;
    }

    public void setCurrency(String currency) {

        this.currency = currency;
    }


    public PaymentEventStatus getProcessingStatus() {

        return processingStatus;
    }

    public void setProcessingStatus(
            PaymentEventStatus processingStatus) {

        this.processingStatus =
                processingStatus;
    }


    public OffsetDateTime getReceivedAt() {

        return receivedAt;
    }

    public void setReceivedAt(
            OffsetDateTime receivedAt) {

        this.receivedAt = receivedAt;
    }


    public OffsetDateTime getProcessedAt() {

        return processedAt;
    }

    public void setProcessedAt(
            OffsetDateTime processedAt) {

        this.processedAt = processedAt;
    }


    public String getFailureReason() {

        return failureReason;
    }

    public void setFailureReason(
            String failureReason) {

        this.failureReason = failureReason;
    }

}
