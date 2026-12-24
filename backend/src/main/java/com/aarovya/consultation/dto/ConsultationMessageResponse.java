
package com.aarovya.consultation.dto;

import java.time.OffsetDateTime;

public class ConsultationMessageResponse {


    private Long messageId;

    private Long consultationId;

    private Long senderId;

    private String message;

    private OffsetDateTime sentAt;


    // Default constructor

    public ConsultationMessageResponse() {

    }


    // Parameterized constructor

    public ConsultationMessageResponse(
            Long messageId,
            Long consultationId,
            Long senderId,
            String message,
            OffsetDateTime sentAt) {

        this.messageId = messageId;
        this.consultationId = consultationId;
        this.senderId = senderId;
        this.message = message;
        this.sentAt = sentAt;
    }


    // Getters and setters

    public Long getMessageId() {
        return messageId;
    }

    public void setMessageId(Long messageId) {
        this.messageId = messageId;
    }


    public Long getConsultationId() {
        return consultationId;
    }

    public void setConsultationId(Long consultationId) {
        this.consultationId = consultationId;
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
