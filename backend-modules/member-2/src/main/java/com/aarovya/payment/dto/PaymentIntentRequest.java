
package com.aarovya.payment.dto;

import com.aarovya.payment.enums.BookingType;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public class PaymentIntentRequest {

    @NotNull(message = "Booking type is required")
    private BookingType bookingType;


    @NotNull(message = "Booking ID is required")
    @Positive(message = "Booking ID must be positive")
    private Long bookingId;


    // Default constructor

    public PaymentIntentRequest() {

    }


    // Parameterized constructor

    public PaymentIntentRequest(
            BookingType bookingType,
            Long bookingId) {

        this.bookingType = bookingType;
        this.bookingId = bookingId;
    }


    // Getters and setters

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

}
