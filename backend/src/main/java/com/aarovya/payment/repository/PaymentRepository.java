
package com.aarovya.payment.repository;

import java.time.OffsetDateTime;
import java.util.Collection;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.aarovya.payment.entity.Payment;
import com.aarovya.payment.enums.PaymentStatus;

import jakarta.persistence.LockModeType;

@Repository
public interface PaymentRepository
        extends JpaRepository<Payment, Long> {


    // Find all payments belonging to a payer

    Page<Payment> findByPayerIdOrderByCreatedAtDesc(
            Long payerId,
            Pageable pageable);


    // Find payer payments by status

    Page<Payment>
        findByPayerIdAndStatusOrderByCreatedAtDesc(
            Long payerId,
            PaymentStatus status,
            Pageable pageable);


    // Find payment belonging to a specific payer

    Optional<Payment> findByPaymentIdAndPayerId(
            Long paymentId,
            Long payerId);


    // Check payment ownership

    boolean existsByPaymentIdAndPayerId(
            Long paymentId,
            Long payerId);


    // Find payments associated with an appointment

    Page<Payment>
        findByAppointment_AppointmentIdOrderByCreatedAtDesc(
            Long appointmentId,
            Pageable pageable);


    // Find payments associated with a laboratory booking

    Page<Payment>
        findByLabBooking_BookingIdOrderByCreatedAtDesc(
            Long bookingId,
            Pageable pageable);


    // Find active payment for an appointment

    Optional<Payment>
        findByAppointment_AppointmentIdAndStatusIn(
            Long appointmentId,
            Collection<PaymentStatus> statuses);


    // Find active payment for a laboratory booking

    Optional<Payment>
        findByLabBooking_BookingIdAndStatusIn(
            Long bookingId,
            Collection<PaymentStatus> statuses);


    // Check whether an active appointment payment exists

    boolean existsByAppointment_AppointmentIdAndStatusIn(
            Long appointmentId,
            Collection<PaymentStatus> statuses);


    // Check whether an active laboratory payment exists

    boolean existsByLabBooking_BookingIdAndStatusIn(
            Long bookingId,
            Collection<PaymentStatus> statuses);


    // Find payment using provider reference

    Optional<Payment> findByProviderReference(
            String providerReference);


    // Check whether provider reference already exists

    boolean existsByProviderReference(
            String providerReference);


    // Find payment using idempotency key

    Optional<Payment> findByIdempotencyKey(
            String idempotencyKey);


    // Find payer payment using idempotency key

    Optional<Payment> findByIdempotencyKeyAndPayerId(
            String idempotencyKey,
            Long payerId);


    // Check whether idempotency key already exists

    boolean existsByIdempotencyKey(
            String idempotencyKey);


    // Find payments by status

    Page<Payment> findByStatusOrderByCreatedAtDesc(
            PaymentStatus status,
            Pageable pageable);


    // Find payer payments within a date range

    @Query("""
        SELECT p
        FROM Payment p
        WHERE p.payerId = :payerId
          AND p.createdAt >= :startTime
          AND p.createdAt < :endTime
        ORDER BY p.createdAt DESC, p.paymentId DESC
        """)
    Page<Payment> findPayerPaymentsBetween(

            @Param("payerId")
            Long payerId,

            @Param("startTime")
            OffsetDateTime startTime,

            @Param("endTime")
            OffsetDateTime endTime,

            Pageable pageable);


    // Count payer payments by status

    long countByPayerIdAndStatus(
            Long payerId,
            PaymentStatus status);


    // Count payments by status

    long countByStatus(
            PaymentStatus status);


    // Lock payment during transactional updates

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT p
        FROM Payment p
        WHERE p.paymentId = :paymentId
        """)
    Optional<Payment> findByIdForUpdate(

            @Param("paymentId")
            Long paymentId);


    // Lock payment using provider reference

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT p
        FROM Payment p
        WHERE p.providerReference = :providerReference
        """)
    Optional<Payment> findByProviderReferenceForUpdate(

            @Param("providerReference")
            String providerReference);


    // Lock payment using idempotency key

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT p
        FROM Payment p
        WHERE p.idempotencyKey = :idempotencyKey
        """)
    Optional<Payment> findByIdempotencyKeyForUpdate(

            @Param("idempotencyKey")
            String idempotencyKey);
// ==========================================
// FIND PAYMENT BY PROVIDER ORDER
// ==========================================

Optional<Payment> findByProviderAndProviderOrderId(

        String provider,

        String providerOrderId
);


// ==========================================
// CHECK PROVIDER ORDER EXISTENCE
// ==========================================

boolean existsByProviderAndProviderOrderId(

        String provider,

        String providerOrderId
);


// ==========================================
// LOCK PAYMENT BY PROVIDER ORDER
// ==========================================

@Lock(LockModeType.PESSIMISTIC_WRITE)
@Query("""
    SELECT p
    FROM Payment p
    WHERE p.provider = :provider
    AND p.providerOrderId = :providerOrderId
    """)
Optional<Payment> findByProviderAndProviderOrderIdForUpdate(

        @Param("provider")
        String provider,

        @Param("providerOrderId")
        String providerOrderId
);

}
