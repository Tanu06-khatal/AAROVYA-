
package com.aarovya.payment.dto;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

import com.aarovya.payment.enums.BookingType;
import com.aarovya.payment.enums.PaymentStatus;

public class PaymentIntentResponse {

    private Long paymentId;

    private BookingType bookingType;

    private Long bookingId;

    private BigDecimal amount;

    private String currency;

    private PaymentStatus status;

    private String provider;

    private String providerOrderId;

    private String checkoutKey;

    private Long amountInMinorUnits;

    private OffsetDateTime createdAt;


    // Default constructor

    public PaymentIntentResponse() {

    }


    // Parameterized constructor

    public PaymentIntentResponse(
            Long paymentId,
            BookingType bookingType,
            Long bookingId,
            BigDecimal amount,
            String currency,
            PaymentStatus status,
            String provider,
            String providerOrderId,
            String checkoutKey,
            Long amountInMinorUnits,
            OffsetDateTime createdAt) {

        this.paymentId = paymentId;
        this.bookingType = bookingType;
        this.bookingId = bookingId;
        this.amount = amount;
        this.currency = currency;
        this.status = status;
        this.provider = provider;
        this.providerOrderId = providerOrderId;
        this.checkoutKey = checkoutKey;
        this.amountInMinorUnits = amountInMinorUnits;
        this.createdAt = createdAt;
    }


    // Getters and setters

    public Long getPaymentId() {
        return paymentId;
    }

    public void setPaymentId(Long paymentId) {
        this.paymentId = paymentId;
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


    public PaymentStatus getStatus() {
        return status;
    }

    public void setStatus(PaymentStatus status) {
        this.status = status;
    }


    public String getProvider() {
        return provider;
    }

    public void setProvider(String provider) {
        this.provider = provider;
    }


    public String getProviderOrderId() {
        return providerOrderId;
    }

    public void setProviderOrderId(
            String providerOrderId) {

        this.providerOrderId = providerOrderId;
    }


    public String getCheckoutKey() {
        return checkoutKey;
    }

    public void setCheckoutKey(String checkoutKey) {
        this.checkoutKey = checkoutKey;
    }


    public Long getAmountInMinorUnits() {
        return amountInMinorUnits;
    }

    public void setAmountInMinorUnits(
            Long amountInMinorUnits) {

        this.amountInMinorUnits = amountInMinorUnits;
    }


    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(
            OffsetDateTime createdAt) {

        this.createdAt = createdAt;
    }

}
