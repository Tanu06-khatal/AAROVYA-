
package com.aarovya.notification.dto;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotNull;

public class NotificationReadRequest {


    @NotNull(message = "Read status is required")
    @AssertTrue(message = "Notification can only be marked as read")
    private Boolean isRead;


    // Default constructor

    public NotificationReadRequest() {

    }


    // Parameterized constructor

    public NotificationReadRequest(Boolean isRead) {

        this.isRead = isRead;
    }


    // Getter and setter

    public Boolean getIsRead() {
        return isRead;
    }

    public void setIsRead(Boolean isRead) {
        this.isRead = isRead;
    }

}
