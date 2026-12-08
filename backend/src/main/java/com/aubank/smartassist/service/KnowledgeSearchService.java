package com.aubank.smartassist.service;

import com.aubank.smartassist.model.KnowledgeArticle;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

import java.io.IOException;
import java.io.InputStream;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Pattern;

/**
 * Searches the local JSON knowledge base using weighted keyword relevance scoring.
 */
@Service
public class KnowledgeSearchService {

    private static final Pattern NON_ALPHANUMERIC = Pattern.compile("[^a-z0-9\\s+]");
    private static final Set<String> STOP_WORDS = Set.of(
            "a", "an", "the", "is", "are", "was", "were", "be", "been", "being",
            "have", "has", "had", "do", "does", "did", "will", "would", "could",
            "should", "may", "might", "can", "i", "me", "my", "we", "our", "you",
            "your", "it", "its", "this", "that", "these", "those", "what", "which",
            "who", "whom", "where", "when", "why", "how", "for", "of", "to", "in",
            "on", "at", "by", "with", "from", "about", "as", "into", "or", "and",
            "if", "tell", "please", "give", "know", "want", "need", "bank", "au"
    );

    private final List<KnowledgeArticle> articles;
    private final int maxResults;

    public KnowledgeSearchService(
            JsonMapper jsonMapper,
            @Value("${app.knowledge.resource-path:data/au-bank-knowledge.json}") String resourcePath,
            @Value("${app.knowledge.max-results:4}") int maxResults
    ) throws IOException {
        this.maxResults = Math.max(3, Math.min(maxResults, 5));
        ClassPathResource resource = new ClassPathResource(resourcePath);
        try (InputStream inputStream = resource.getInputStream()) {
            List<KnowledgeArticle> loaded = jsonMapper.readValue(
                    inputStream,
                    new TypeReference<List<KnowledgeArticle>>() {}
            );
            this.articles = loaded != null ? List.copyOf(loaded) : List.of();
        }
    }

    public List<ScoredArticle> search(String query) {
        if (query == null || query.isBlank() || articles.isEmpty()) {
            return Collections.emptyList();
        }

        String normalizedQuery = normalize(query);
        Set<String> queryTokens = tokenize(normalizedQuery);
        if (queryTokens.isEmpty()) {
            return Collections.emptyList();
        }

        return articles.stream()
                .map(article -> new ScoredArticle(article, scoreArticle(article, normalizedQuery, queryTokens)))
                .filter(scored -> scored.score() > 0.0)
                .sorted(Comparator.comparingDouble(ScoredArticle::score).reversed())
                .limit(maxResults)
                .toList();
    }

    public int getArticleCount() {
        return articles.size();
    }

    private double scoreArticle(KnowledgeArticle article, String normalizedQuery, Set<String> queryTokens) {
        double score = 0.0;

        String titleNorm = normalize(article.title());
        String categoryNorm = normalize(article.category());
        String contentNorm = normalize(article.content());

        if (!titleNorm.isEmpty() && normalizedQuery.contains(titleNorm)) {
            score += 8.0;
        }

        if (article.keywords() != null) {
            for (String keyword : article.keywords()) {
                String kwNorm = normalize(keyword);
                if (kwNorm.isEmpty()) {
                    continue;
                }
                if (normalizedQuery.contains(kwNorm)) {
                    score += 6.0;
                } else {
                    Set<String> kwTokens = tokenize(kwNorm);
                    for (String token : queryTokens) {
                        if (kwTokens.contains(token)) {
                            score += 3.5;
                        }
                    }
                }
            }
        }

        Set<String> titleTokens = tokenize(titleNorm);
        Set<String> categoryTokens = tokenize(categoryNorm);
        Set<String> contentTokens = tokenize(contentNorm);

        for (String token : queryTokens) {
            if (titleTokens.contains(token)) {
                score += 3.0;
            }
            if (categoryTokens.contains(token)) {
                score += 2.0;
            }
            if (contentTokens.contains(token)) {
                score += 1.0;
            }
        }

        return Math.round(score * 100.0) / 100.0;
    }

    private static String normalize(String text) {
        if (text == null) {
            return "";
        }
        return NON_ALPHANUMERIC.matcher(text.toLowerCase(Locale.ROOT)).replaceAll(" ").trim();
    }

    private static Set<String> tokenize(String normalizedText) {
        if (normalizedText.isEmpty()) {
            return Set.of();
        }
        Set<String> tokens = new HashSet<>();
        for (String part : normalizedText.split("\\s+")) {
            if (!part.isBlank() && !STOP_WORDS.contains(part)) {
                tokens.add(part);
            }
        }
        return tokens;
    }

    public record ScoredArticle(KnowledgeArticle article, double score) {
    }
}
