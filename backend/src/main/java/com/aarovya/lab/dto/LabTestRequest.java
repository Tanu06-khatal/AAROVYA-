
package com.aarovya.lab.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class LabTestRequest {


    @NotBlank(message = "Test name is required")
    @Size(max = 200,
          message = "Test name cannot exceed 200 characters")
    private String testName;


    @Size(max = 5000,
          message = "Description cannot exceed 5000 characters")
    private String description;


    @NotNull(message = "Test price is required")
    @DecimalMin(value = "0.00",
                message = "Test price cannot be negative")
    @Digits(integer = 10, fraction = 2,
            message = "Invalid test price format")
    private BigDecimal price;


    // Default constructor

    public LabTestRequest() {

    }


    // Parameterized constructor

    public LabTestRequest(
            String testName,
            String description,
            BigDecimal price) {

        this.testName = testName;
        this.description = description;
        this.price = price;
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

}
