package com.aubank.smartassist.service;

import com.aubank.smartassist.model.ChatMessage;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Stores recent conversation turns per sessionId in memory.
 */
@Service
public class ConversationHistoryService {

    private final Map<String, Deque<ChatMessage>> sessions = new ConcurrentHashMap<>();
    private final int maxHistoryMessages;

    public ConversationHistoryService(
            @Value("${app.chat.max-history-messages:10}") int maxHistoryMessages) {
        this.maxHistoryMessages = Math.max(2, maxHistoryMessages);
    }

    public List<ChatMessage> getRecentHistory(String sessionId) {
        Deque<ChatMessage> deque = sessions.get(sessionId);
        if (deque == null) {
            return List.of();
        }
        synchronized (deque) {
            return new ArrayList<>(deque);
        }
    }

    public String getLastUserMessage(String sessionId) {
        Deque<ChatMessage> deque = sessions.get(sessionId);
        if (deque == null) {
            return null;
        }
        synchronized (deque) {
            List<ChatMessage> copy = new ArrayList<>(deque);
            for (int i = copy.size() - 1; i >= 0; i--) {
                if ("user".equals(copy.get(i).role())) {
                    return copy.get(i).content();
                }
            }
            return null;
        }
    }

    public void appendTurn(String sessionId, String userMessage, String assistantMessage) {
        Deque<ChatMessage> deque = sessions.computeIfAbsent(sessionId, key -> new ArrayDeque<>());
        synchronized (deque) {
            Instant now = Instant.now();
            deque.addLast(new ChatMessage("user", userMessage, now));
            deque.addLast(new ChatMessage("assistant", assistantMessage, now));
            while (deque.size() > maxHistoryMessages) {
                deque.removeFirst();
            }
        }
    }
}
