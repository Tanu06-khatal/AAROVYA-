
package com.aarovya.consultation.repository;

import java.time.OffsetDateTime;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.aarovya.consultation.entity.ConsultationMessage;

@Repository
public interface ConsultationMessageRepository
        extends JpaRepository<ConsultationMessage, Long> {


    // Find consultation messages in chronological order

    Page<ConsultationMessage>
        findByConsultation_ConsultationIdOrderBySentAtAscMessageIdAsc(
            Long consultationId,
            Pageable pageable);


    // Find latest consultation messages

    Page<ConsultationMessage>
        findByConsultation_ConsultationIdOrderBySentAtDescMessageIdDesc(
            Long consultationId,
            Pageable pageable);


    // Find messages sent by a particular user

    Page<ConsultationMessage>
        findByConsultation_ConsultationIdAndSenderIdOrderBySentAtAscMessageIdAsc(
            Long consultationId,
            Long senderId,
            Pageable pageable);


    // Find message belonging to a consultation

    Optional<ConsultationMessage>
        findByMessageIdAndConsultation_ConsultationId(
            Long messageId,
            Long consultationId);


    // Find messages sent after a given timestamp

    Page<ConsultationMessage>
        findByConsultation_ConsultationIdAndSentAtAfterOrderBySentAtAscMessageIdAsc(
            Long consultationId,
            OffsetDateTime sentAt,
            Pageable pageable);


    // Find most recent consultation message

    Optional<ConsultationMessage>
        findFirstByConsultation_ConsultationIdOrderBySentAtDescMessageIdDesc(
            Long consultationId);


    // Count consultation messages

    long countByConsultation_ConsultationId(
            Long consultationId);

}
