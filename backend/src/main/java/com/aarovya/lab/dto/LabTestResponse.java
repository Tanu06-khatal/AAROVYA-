
package com.aarovya.lab.dto;

import java.math.BigDecimal;

import com.aarovya.lab.enums.LabTestStatus;

public class LabTestResponse {


    private Long testId;

    private Long labId;

    private String labName;

    private String testName;

    private String description;

    private BigDecimal price;

    private LabTestStatus status;


    // Default constructor

    public LabTestResponse() {

    }


    // Parameterized constructor

    public LabTestResponse(
            Long testId,
            Long labId,
            String labName,
            String testName,
            String description,
            BigDecimal price,
            LabTestStatus status) {

        this.testId = testId;
        this.labId = labId;
        this.labName = labName;
        this.testName = testName;
        this.description = description;
        this.price = price;
        this.status = status;
    }


    // Getters and setters

    public Long getTestId() {
        return testId;
    }

    public void setTestId(Long testId) {
        this.testId = testId;
    }


    public Long getLabId() {
        return labId;
    }

    public void setLabId(Long labId) {
        this.labId = labId;
    }


    public String getLabName() {
        return labName;
    }

    public void setLabName(String labName) {
        this.labName = labName;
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
