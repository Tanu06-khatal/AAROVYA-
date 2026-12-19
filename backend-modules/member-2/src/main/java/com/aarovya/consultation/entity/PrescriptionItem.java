
package com.aarovya.consultation.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "\"prescriptionItems\"")
public class PrescriptionItem {

    // Variable declarations

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "item_id")
    private Long itemId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "prescription_id", nullable = false)
    private Prescription prescription;

    @Column(name = "medicine_name",
            nullable = false, length = 200)
    private String medicineName;

    @Column(name = "dosage",
            nullable = false, length = 100)
    private String dosage;

    @Column(name = "frequency",
            nullable = false, length = 100)
    private String frequency;

    @Column(name = "duration",
            nullable = false, length = 100)
    private String duration;

    @Column(name = "instructions",
            columnDefinition = "TEXT")
    private String instructions;


    // Default constructor

    public PrescriptionItem() {

    }


    // Parameterized constructor

    public PrescriptionItem(Prescription prescription,
                            String medicineName,
                            String dosage,
                            String frequency,
                            String duration,
                            String instructions) {

        this.prescription = prescription;
        this.medicineName = medicineName;
        this.dosage = dosage;
        this.frequency = frequency;
        this.duration = duration;
        this.instructions = instructions;

    }


    // Getters and setters

    public Long getItemId() {
        return itemId;
    }

    public void setItemId(Long itemId) {
        this.itemId = itemId;
    }

    public Prescription getPrescription() {
        return prescription;
    }

    public void setPrescription(
            Prescription prescription) {

        this.prescription = prescription;
    }

    public String getMedicineName() {
        return medicineName;
    }

    public void setMedicineName(String medicineName) {
        this.medicineName = medicineName;
    }

    public String getDosage() {
        return dosage;
    }

    public void setDosage(String dosage) {
        this.dosage = dosage;
    }

    public String getFrequency() {
        return frequency;
    }

    public void setFrequency(String frequency) {
        this.frequency = frequency;
    }

    public String getDuration() {
        return duration;
    }

    public void setDuration(String duration) {
        this.duration = duration;
    }

    public String getInstructions() {
        return instructions;
    }

    public void setInstructions(String instructions) {
        this.instructions = instructions;
    }

}
