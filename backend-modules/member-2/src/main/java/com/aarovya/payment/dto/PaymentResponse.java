
package com.aarovya.payment.dto;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

import com.aarovya.payment.enums.BookingType;
import com.aarovya.payment.enums.PaymentStatus;

public class PaymentResponse {

    private Long paymentId;

    private Long payerId;

    private BookingType bookingType;

    private Long bookingId;

    private BigDecimal amount;

    private String currency;

    private String providerReference;

    private PaymentStatus status;

    private OffsetDateTime createdAt;

    private OffsetDateTime updatedAt;


    // Default constructor

    public PaymentResponse() {

    }


    // Parameterized constructor

    public PaymentResponse(
            Long paymentId,
            Long payerId,
            BookingType bookingType,
            Long bookingId,
            BigDecimal amount,
            String currency,
            String providerReference,
            PaymentStatus status,
            OffsetDateTime createdAt,
            OffsetDateTime updatedAt) {

        this.paymentId = paymentId;
        this.payerId = payerId;
        this.bookingType = bookingType;
        this.bookingId = bookingId;
        this.amount = amount;
        this.currency = currency;
        this.providerReference = providerReference;
        this.status = status;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }


    // Getters and setters

    public Long getPaymentId() {
        return paymentId;
    }

    public void setPaymentId(Long paymentId) {
        this.paymentId = paymentId;
    }


    public Long getPayerId() {
        return payerId;
    }

    public void setPayerId(Long payerId) {
        this.payerId = payerId;
    }


    public BookingType getBookingType() {
        return bookingType;
    }

    public void setBookingType(BookingType bookingType) {
        this.bookingType = bookingType;
    }


    public Long getBookingId() {
        return bookingId;
    }

    public void setBookingId(Long bookingId) {
        this.bookingId = bookingId;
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


    public String getProviderReference() {
        return providerReference;
    }

    public void setProviderReference(
            String providerReference) {

        this.providerReference = providerReference;
    }


    public PaymentStatus getStatus() {
        return status;
    }

    public void setStatus(PaymentStatus status) {
        this.status = status;
    }


    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(
            OffsetDateTime createdAt) {

        this.createdAt = createdAt;
    }


    public OffsetDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(
            OffsetDateTime updatedAt) {

        this.updatedAt = updatedAt;
    }

}
