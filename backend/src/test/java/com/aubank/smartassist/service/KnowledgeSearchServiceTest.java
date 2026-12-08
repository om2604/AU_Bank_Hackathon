package com.aubank.smartassist.service;

import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class KnowledgeSearchServiceTest {

    @Test
    void searchesRelevantArticlesForFixedDeposit() throws Exception {
        KnowledgeSearchService service = new KnowledgeSearchService(
                JsonMapper.builder().build(),
                "data/au-bank-knowledge.json",
                4
        );

        var results = service.search("What is AU Fixed Deposit tenure?");
        assertFalse(results.isEmpty());
        assertTrue(results.get(0).article().title().contains("Fixed Deposit"));
    }

    @Test
    void returnsEmptyForUnrelatedQuery() throws Exception {
        KnowledgeSearchService service = new KnowledgeSearchService(
                JsonMapper.builder().build(),
                "data/au-bank-knowledge.json",
                4
        );

        var results = service.search("quantum entanglement astrophysics");
        assertTrue(results.isEmpty());
    }
}
