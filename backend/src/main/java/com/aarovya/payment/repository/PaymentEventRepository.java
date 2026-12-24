
package com.aarovya.payment.repository;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.aarovya.payment.entity.PaymentEvent;
import com.aarovya.payment.enums.PaymentEventStatus;

import jakarta.persistence.LockModeType;


@Repository
public interface PaymentEventRepository
        extends JpaRepository<PaymentEvent, Long> {


    // ==========================================
    // 1. FIND PROVIDER EVENT
    // ==========================================

    Optional<PaymentEvent>
        findByProviderAndProviderEventId(

            String provider,

            String providerEventId
        );


    // ==========================================
    // 2. CHECK DUPLICATE EVENT
    // ==========================================

    boolean existsByProviderAndProviderEventId(

            String provider,

            String providerEventId
    );


    // ==========================================
    // 3. GET EVENTS FOR PAYMENT
    // ==========================================

    Page<PaymentEvent>
        findByPayment_PaymentIdOrderByReceivedAtDescPaymentEventIdDesc(

            Long paymentId,

            Pageable pageable
        );


    // ==========================================
    // 4. FILTER EVENTS BY PROCESSING STATUS
    // ==========================================

    Page<PaymentEvent>
        findByProcessingStatusOrderByReceivedAtAscPaymentEventIdAsc(

            PaymentEventStatus processingStatus,

            Pageable pageable
        );


    // ==========================================
    // 5. COUNT PAYMENT EVENTS
    // ==========================================

    long countByPayment_PaymentId(

            Long paymentId
    );


    // ==========================================
    // 6. COUNT EVENTS BY PROCESSING STATUS
    // ==========================================

    long countByProcessingStatus(

            PaymentEventStatus processingStatus
    );


    // ==========================================
    // 7. LOCK EVENT FOR UPDATE
    // ==========================================

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT e
        FROM PaymentEvent e
        WHERE e.paymentEventId = :eventId
        """)
    Optional<PaymentEvent> findByIdForUpdate(

        @Param("eventId") Long eventId
    );


    // ==========================================
    // 8. LOCK EXISTING PROVIDER EVENT
    // ==========================================

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT e
        FROM PaymentEvent e
        WHERE e.provider = :provider
        AND e.providerEventId = :providerEventId
        """)
    Optional<PaymentEvent>
        findByProviderAndProviderEventIdForUpdate(

            @Param("provider")
            String provider,

            @Param("providerEventId")
            String providerEventId
        );

}
