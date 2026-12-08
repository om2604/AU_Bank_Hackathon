package com.aubank.smartassist.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Incoming chat query payload from the client.
 */
public record ChatRequest(
        @NotBlank(message = "Message must not be blank.")
        @Size(max = 1000, message = "Message must not exceed 1000 characters.")
        String message,

        @Size(max = 100, message = "Session ID must not exceed 100 characters.")
        String sessionId
) {
}
