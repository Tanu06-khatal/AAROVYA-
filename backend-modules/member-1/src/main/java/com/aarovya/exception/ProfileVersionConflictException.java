package com.aarovya.exception;

public class ProfileVersionConflictException extends RuntimeException {

    public ProfileVersionConflictException(String message) {
        super(message);
    }
}