
package com.aarovya.payment.entity;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.aarovya.appointment.entity.Appointment;
import com.aarovya.lab.entity.LabBooking;
import com.aarovya.payment.enums.PaymentStatus;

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
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;


@Entity
@Table(name = "payments")
public class Payment {


    // ==========================================
    // 1. PRIMARY KEY
    // ==========================================

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "payment_id")
    private Long paymentId;


    // ==========================================
    // 2. PAYER INFORMATION
    // ==========================================

    @Column(
        name = "payer_id",
        nullable = false,
        updatable = false
    )
    private Long payerId;


    // ==========================================
    // 3. APPOINTMENT RELATIONSHIP
    // ==========================================

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
        name = "appointment_id",
        updatable = false
    )
    private Appointment appointment;


    // ==========================================
    // 4. LAB BOOKING RELATIONSHIP
    // ==========================================

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
        name = "booking_id",
        updatable = false
    )
    private LabBooking labBooking;


    // ==========================================
    // 5. PAYMENT AMOUNT
    // ==========================================

    @Column(
        name = "amount",
        nullable = false,
        precision = 12,
        scale = 2,
        updatable = false
    )
    private BigDecimal amount;


    // ==========================================
    // 6. PAYMENT CURRENCY
    // ==========================================

    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(
        name = "currency",
        nullable = false,
        length = 3,
        columnDefinition = "CHAR(3)",
        updatable = false
    )
    private String currency = "INR";


    // ==========================================
    // 7. PAYMENT PROVIDER REFERENCE
    // ==========================================

    @Column(
        name = "provider_reference",
        length = 200,
        unique = true
    )
    private String providerReference;


    // ==========================================
    // 8. PAYMENT PROVIDER - V10
    // ==========================================

    @Column(
        name = "provider",
        length = 50
    )
    private String provider;


    // ==========================================
    // 9. PROVIDER ORDER ID - V10
    // ==========================================

    @Column(
        name = "provider_order_id",
        length = 200
    )
    private String providerOrderId;


    // ==========================================
    // 10. IDEMPOTENCY KEY
    // ==========================================

    @Column(
        name = "idempotency_key",
        nullable = false,
        unique = true,
        length = 200,
        updatable = false
    )
    private String idempotencyKey;


    // ==========================================
    // 11. PAYMENT STATUS
    // ==========================================

    @Enumerated(EnumType.STRING)
    @Column(
        name = "status",
        nullable = false,
        length = 20
    )
    private PaymentStatus status =
            PaymentStatus.PENDING;


    // ==========================================
    // 12. CREATED TIMESTAMP
    // ==========================================

    @Column(
        name = "created_at",
        nullable = false,
        updatable = false
    )
    private OffsetDateTime createdAt;


    // ==========================================
    // 13. UPDATED TIMESTAMP
    // ==========================================

    @Column(
        name = "updated_at",
        nullable = false
    )
    private OffsetDateTime updatedAt;


    // ==========================================
    // 14. DEFAULT CONSTRUCTOR
    // ==========================================

    public Payment() {
    }


    // ==========================================
    // 15. PARAMETERIZED CONSTRUCTOR
    // ==========================================

    public Payment(
            Long payerId,
            Appointment appointment,
            LabBooking labBooking,
            BigDecimal amount,
            String idempotencyKey) {

        this.payerId = payerId;

        this.appointment = appointment;

        this.labBooking = labBooking;

        this.amount = amount;

        this.idempotencyKey = idempotencyKey;

        this.currency = "INR";

        this.status = PaymentStatus.PENDING;
    }


    // ==========================================
    // 16. BEFORE INSERT
    // ==========================================

    @PrePersist
    protected void onCreate() {

        OffsetDateTime now =
                OffsetDateTime.now(ZoneOffset.UTC);

        if (this.createdAt == null) {

            this.createdAt = now;
        }

        this.updatedAt = now;


        if (this.currency == null) {

            this.currency = "INR";
        }


        if (this.status == null) {

            this.status = PaymentStatus.PENDING;
        }
    }


    // ==========================================
    // 17. BEFORE UPDATE
    // ==========================================

    @PreUpdate
    protected void onUpdate() {

        this.updatedAt =
                OffsetDateTime.now(ZoneOffset.UTC);
    }


    // ==========================================
    // 18. GETTERS AND SETTERS
    // ==========================================


    // Payment ID

    public Long getPaymentId() {

        return paymentId;
    }

    public void setPaymentId(Long paymentId) {

        this.paymentId = paymentId;
    }


    // Payer ID

    public Long getPayerId() {

        return payerId;
    }

    public void setPayerId(Long payerId) {

        this.payerId = payerId;
    }


    // Appointment

    public Appointment getAppointment() {

        return appointment;
    }

    public void setAppointment(
            Appointment appointment) {

        this.appointment = appointment;
    }


    // Lab Booking

    public LabBooking getLabBooking() {

        return labBooking;
    }

    public void setLabBooking(
            LabBooking labBooking) {

        this.labBooking = labBooking;
    }


    // Amount

    public BigDecimal getAmount() {

        return amount;
    }

    public void setAmount(BigDecimal amount) {

        this.amount = amount;
    }


    // Currency

    public String getCurrency() {

        return currency;
    }

    public void setCurrency(String currency) {

        this.currency = currency;
    }


    // Provider Reference

    public String getProviderReference() {

        return providerReference;
    }

    public void setProviderReference(
            String providerReference) {

        this.providerReference = providerReference;
    }


    // Provider - V10

    public String getProvider() {

        return provider;
    }

    public void setProvider(String provider) {

        this.provider = provider;
    }


    // Provider Order ID - V10

    public String getProviderOrderId() {

        return providerOrderId;
    }

    public void setProviderOrderId(
            String providerOrderId) {

        this.providerOrderId = providerOrderId;
    }


    // Idempotency Key

    public String getIdempotencyKey() {

        return idempotencyKey;
    }

    public void setIdempotencyKey(
            String idempotencyKey) {

        this.idempotencyKey = idempotencyKey;
    }


    // Payment Status

    public PaymentStatus getStatus() {

        return status;
    }

    public void setStatus(PaymentStatus status) {

        this.status = status;
    }


    // Created At

    public OffsetDateTime getCreatedAt() {

        return createdAt;
    }

    public void setCreatedAt(
            OffsetDateTime createdAt) {

        this.createdAt = createdAt;
    }


    // Updated At

    public OffsetDateTime getUpdatedAt() {

        return updatedAt;
    }

    public void setUpdatedAt(
            OffsetDateTime updatedAt) {

        this.updatedAt = updatedAt;
    }

}
