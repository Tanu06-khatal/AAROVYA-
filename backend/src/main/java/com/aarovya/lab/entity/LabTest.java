
package com.aarovya.lab.entity;

import java.math.BigDecimal;

import com.aarovya.lab.enums.LabTestStatus;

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
@Table(name = "\"labTests\"")
public class LabTest {

    // Variable declarations

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "test_id")
    private Long testId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "lab_id", nullable = false)
    private Laboratory laboratory;

    @Column(name = "test_name", nullable = false,
            length = 200)
    private String testName;

    @Column(name = "description",
            columnDefinition = "TEXT")
    private String description;

    @Column(name = "price", nullable = false,
            precision = 12, scale = 2)
    private BigDecimal price;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private LabTestStatus status = LabTestStatus.ACTIVE;


    // Default constructor

    public LabTest() {

    }


    // Parameterized constructor

    public LabTest(Laboratory laboratory,
                   String testName,
                   String description,
                   BigDecimal price) {

        this.laboratory = laboratory;
        this.testName = testName;
        this.description = description;
        this.price = price;
        this.status = LabTestStatus.ACTIVE;

    }


    // Set default values before insertion

    @PrePersist
    public void onCreate() {

        if (status == null) {
            status = LabTestStatus.ACTIVE;
        }

    }


    // Getters and setters

    public Long getTestId() {
        return testId;
    }

    public void setTestId(Long testId) {
        this.testId = testId;
    }

    public Laboratory getLaboratory() {
        return laboratory;
    }

    public void setLaboratory(Laboratory laboratory) {
        this.laboratory = laboratory;
    }

    public String getTestName() {
        return testName;
    }

    public void setTestName(String testName) {
        this.testName = testName;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public LabTestStatus getStatus() {
        return status;
    }

    public void setStatus(LabTestStatus status) {
        this.status = status;
    }

}
