
package com.aarovya.lab.dto;

import java.util.Map;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public class LabResultRequest {


    @NotEmpty(message = "Result data is required")
    @Size(max = 100,
          message = "Result data cannot exceed 100 top-level fields")
    private Map<String, Object> resultData;


    @Positive(message = "Previous result ID must be positive")
    private Long previousResultId;


    // Default constructor

    public LabResultRequest() {

    }


    // Parameterized constructor

    public LabResultRequest(
            Map<String, Object> resultData,
            Long previousResultId) {

        this.resultData = resultData;
        this.previousResultId = previousResultId;
    }


    // Getters and setters

    public Map<String, Object> getResultData() {
        return resultData;
    }

    public void setResultData(
            Map<String, Object> resultData) {

        this.resultData = resultData;
    }


    public Long getPreviousResultId() {
        return previousResultId;
    }

    public void setPreviousResultId(
            Long previousResultId) {

        this.previousResultId = previousResultId;
    }

}
