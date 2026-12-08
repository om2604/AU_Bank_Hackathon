package com.aubank.smartassist.controller;

import com.aubank.smartassist.dto.ChatRequest;
import com.aubank.smartassist.dto.ChatResponse;
import com.aubank.smartassist.service.GeminiChatService;
import com.aubank.smartassist.service.KnowledgeSearchService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * REST API controller for AU SmartAssist conversational search.
 */
@RestController
@RequestMapping("/api")
public class ChatController {

    private final GeminiChatService geminiChatService;
    private final KnowledgeSearchService knowledgeSearchService;

    public ChatController(
            GeminiChatService geminiChatService,
            KnowledgeSearchService knowledgeSearchService
    ) {
        this.geminiChatService = geminiChatService;
        this.knowledgeSearchService = knowledgeSearchService;
    }

    @PostMapping("/chat")
    public ResponseEntity<ChatResponse> chat(@Valid @RequestBody ChatRequest request) {
        return ResponseEntity.ok(geminiChatService.chat(request));
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        return ResponseEntity.ok(Map.of(
                "status", "UP",
                "service", "AU SmartAssist",
                "knowledgeArticlesLoaded", knowledgeSearchService.getArticleCount()
        ));
    }
}
