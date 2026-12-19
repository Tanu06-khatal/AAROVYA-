
package com.aarovya.consultation.entity;

import java.time.OffsetDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

@Entity
@Table(name = "\"consultationMessages\"")
public class ConsultationMessage {

    // Variable declarations

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "message_id")
    private Long messageId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "consultation_id", nullable = false)
    private Consultation consultation;

    @Column(name = "sender_id", nullable = false)
    private Long senderId;

    @Column(name = "message", nullable = false,
            columnDefinition = "TEXT")
    private String message;

    @Column(name = "sent_at", nullable = false,
            updatable = false)
    private OffsetDateTime sentAt;


    // Default constructor

    public ConsultationMessage() {

    }


    // Parameterized constructor

    public ConsultationMessage(Consultation consultation,
                               Long senderId,
                               String message) {

        this.consultation = consultation;
        this.senderId = senderId;
        this.message = message;

    }


    // Set message timestamp before insertion

    @PrePersist
    public void onCreate() {

        if (sentAt == null) {
            sentAt = OffsetDateTime.now();
        }

    }


    // Getters and setters

    public Long getMessageId() {
        return messageId;
    }

    public void setMessageId(Long messageId) {
        this.messageId = messageId;
    }

    public Consultation getConsultation() {
        return consultation;
    }

    public void setConsultation(
            Consultation consultation) {

        this.consultation = consultation;
    }

    public Long getSenderId() {
        return senderId;
    }

    public void setSenderId(Long senderId) {
        this.senderId = senderId;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public OffsetDateTime getSentAt() {
        return sentAt;
    }

    public void setSentAt(OffsetDateTime sentAt) {
        this.sentAt = sentAt;
    }

}
