package com.aubank.smartassist.dto;

import java.time.Instant;
import java.util.List;

/**
 * Outgoing chat response containing the grounded answer and official sources.
 */
public record ChatResponse(
        String answer,
        String sessionId,
        List<SourceReference> sources,
        boolean grounded,
        Instant timestamp
) {
}
