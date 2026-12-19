
package com.aarovya.consultation.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public class ClinicalNoteRequest {


    @NotBlank(message = "Clinical notes are required")
    @Size(max = 20000,
          message = "Clinical notes cannot exceed 20000 characters")
    private String notes;


    @Positive(message = "Previous note ID must be positive")
    private Long previousNoteId;


    // Default constructor

    public ClinicalNoteRequest() {

    }


    // Parameterized constructor

    public ClinicalNoteRequest(
            String notes,
            Long previousNoteId) {

        this.notes = notes;
        this.previousNoteId = previousNoteId;
    }


    // Getters and setters

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }


    public Long getPreviousNoteId() {
        return previousNoteId;
    }

    public void setPreviousNoteId(Long previousNoteId) {
        this.previousNoteId = previousNoteId;
    }

}
