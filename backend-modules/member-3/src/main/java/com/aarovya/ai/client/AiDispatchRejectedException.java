package com.aarovya.ai.client;

import org.springframework.http.HttpStatus;
import com.aarovya.record.exception.RecordException;

/** A definitive HTTP rejection by the internal AI service. */
public class AiDispatchRejectedException extends RecordException {
    public AiDispatchRejectedException(HttpStatus status, String code, String message) {
        super(status, code, message);
    }
}
