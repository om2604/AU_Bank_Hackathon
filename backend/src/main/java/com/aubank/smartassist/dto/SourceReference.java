package com.aubank.smartassist.dto;

/**
 * Official AU Small Finance Bank source citation returned with an answer.
 */
public record SourceReference(
        String title,
        String url,
        String category,
        double relevanceScore
) {
}
