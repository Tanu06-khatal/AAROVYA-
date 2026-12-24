
package com.aarovya.lab.dto;

import java.math.BigDecimal;

import com.aarovya.lab.enums.LabTestStatus;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class LabTestUpdateRequest {


    @Size(max = 200,
          message = "Test name cannot exceed 200 characters")
    @Pattern(regexp = "(?s).*\\S.*",
             message = "Test name cannot be blank")
    private String testName;


    @Size(max = 5000,
          message = "Description cannot exceed 5000 characters")
    private String description;


    @DecimalMin(value = "0.00",
                message = "Test price cannot be negative")
    @Digits(integer = 10, fraction = 2,
            message = "Invalid test price format")
    private BigDecimal price;


    private LabTestStatus status;


    // Default constructor

    public LabTestUpdateRequest() {

    }


    // Parameterized constructor

    public LabTestUpdateRequest(
            String testName,
            String description,
            BigDecimal price,
            LabTestStatus status) {

        this.testName = testName;
        this.description = description;
        this.price = price;
        this.status = status;
    }


    // Getters and setters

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
