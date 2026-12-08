package com.aubank.smartassist.model;

import java.time.Instant;

/**
 * Represents a single conversational turn stored in session history.
 */
public record ChatMessage(
        String role,
        String content,
        Instant timestamp
) {
}
