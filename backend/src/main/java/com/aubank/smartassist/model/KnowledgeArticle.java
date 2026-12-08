package com.aubank.smartassist.model;

import java.util.List;

/**
 * Represents a single curated knowledge record for AU Small Finance Bank.
 */
public record KnowledgeArticle(
        String id,
        String title,
        String category,
        String url,
        List<String> keywords,
        String content
) {
}
