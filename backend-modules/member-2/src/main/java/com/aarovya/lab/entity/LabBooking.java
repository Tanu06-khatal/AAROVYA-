
package com.aarovya.lab.entity;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

import com.aarovya.lab.enums.LabBookingStatus;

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

@Entity
@Table(name = "\"labBookings\"")
public class LabBooking {

    // Variable declarations

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "booking_id")
    private Long bookingId;

    @Column(name = "patient_id", nullable = false)
    private Long patientId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "test_id", nullable = false,
            updatable = false)
    private LabTest labTest;

    @Column(name = "booking_time", nullable = false)
    private OffsetDateTime bookingTime;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private LabBookingStatus status = LabBookingStatus.BOOKED;

    @Column(name = "price_at_booking", nullable = false,
            precision = 12, scale = 2, updatable = false)
    private BigDecimal priceAtBooking;

    @Column(name = "created_at", nullable = false,
            updatable = false)
    private OffsetDateTime createdAt;


    // Default constructor

    public LabBooking() {

    }


    // Parameterized constructor

    public LabBooking(Long patientId,
                      LabTest labTest,
                      OffsetDateTime bookingTime,
                      BigDecimal priceAtBooking) {

        this.patientId = patientId;
        this.labTest = labTest;
        this.bookingTime = bookingTime;
        this.priceAtBooking = priceAtBooking;
        this.status = LabBookingStatus.BOOKED;

    }


    // Set default values before insertion

    @PrePersist
    public void onCreate() {

        if (createdAt == null) {
            createdAt = OffsetDateTime.now();
        }

        if (status == null) {
            status = LabBookingStatus.BOOKED;
        }

    }


    // Getters and setters

    public Long getBookingId() {
        return bookingId;
    }

    public void setBookingId(Long bookingId) {
        this.bookingId = bookingId;
    }

    public Long getPatientId() {
        return patientId;
    }

    public void setPatientId(Long patientId) {
        this.patientId = patientId;
    }

    public LabTest getLabTest() {
        return labTest;
    }

    public void setLabTest(LabTest labTest) {
        this.labTest = labTest;
    }

    public OffsetDateTime getBookingTime() {
        return bookingTime;
    }

    public void setBookingTime(OffsetDateTime bookingTime) {
        this.bookingTime = bookingTime;
    }

    public LabBookingStatus getStatus() {
        return status;
    }

    public void setStatus(LabBookingStatus status) {
        this.status = status;
    }

    public BigDecimal getPriceAtBooking() {
        return priceAtBooking;
    }

    public void setPriceAtBooking(BigDecimal priceAtBooking) {
        this.priceAtBooking = priceAtBooking;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(OffsetDateTime createdAt) {
        this.createdAt = createdAt;
    }

}
