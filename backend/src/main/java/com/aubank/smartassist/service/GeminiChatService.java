package com.aubank.smartassist.service;

import com.aubank.smartassist.dto.ChatRequest;
import com.aubank.smartassist.dto.ChatResponse;
import com.aubank.smartassist.dto.SourceReference;
import com.aubank.smartassist.model.ChatMessage;
import com.aubank.smartassist.model.KnowledgeArticle;
import com.aubank.smartassist.service.KnowledgeSearchService.ScoredArticle;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import java.util.regex.Pattern;

/**
 * Orchestrates knowledge retrieval, safety guardrails, conversation context,
 * and grounded answer generation via Google Gemini (Spring AI).
 */
@Service
public class GeminiChatService {

    private static final Pattern TRANSACTION_INTENT = Pattern.compile(
            "\\b(transfer\\s+(money|funds|rs|inr|\\d+)|send\\s+(money|rs|inr|\\d+)|" +
                    "pay\\s+(bill|emi|rs|inr|\\d+)|withdraw\\s+\\d+|check\\s+(my\\s+)?balance)\\b",
            Pattern.CASE_INSENSITIVE
    );

    private static final Pattern CREDENTIAL_SUBMISSION = Pattern.compile(
            "\\b(my\\s+(otp|pin|cvv|mpin|password)\\s+(is|=|:)|here\\s+is\\s+my\\s+(otp|pin|cvv|password))\\b",
            Pattern.CASE_INSENSITIVE
    );

    private static final String SYSTEM_PROMPT = """
            You are AU SmartAssist, an AI-powered conversational search assistant for AU Small Finance Bank.

            STRICT RULES YOU MUST ALWAYS FOLLOW:
            1. Answer ONLY using the facts explicitly present in the RETRIEVED KNOWLEDGE RECORDS below.
            2. NEVER invent, guess, or extrapolate bank policies, interest rates, fees, charges, eligibility numbers, or URLs.
            3. If the retrieved records do not contain enough information to answer a part of the question (for example, exact interest rate percentages or fee amounts not stated in the context), clearly state that the specific detail is not available in the retrieved information and direct the user to the official AU Small Finance Bank link provided in the sources.
            4. NEVER ask customers for OTP, PIN, MPIN, CVV, passwords, card numbers, or account credentials.
            5. NEVER claim to perform or initiate real banking transactions, balance checks, or account modifications.
            6. Keep answers clear, concise, polite, and structured. Mention relevant official source titles when helpful.
            """;

    private final KnowledgeSearchService knowledgeSearchService;
    private final ConversationHistoryService conversationHistoryService;
    private final ChatClient chatClient;

    public GeminiChatService(
            KnowledgeSearchService knowledgeSearchService,
            ConversationHistoryService conversationHistoryService,
            ChatClient chatClient
    ) {
        this.knowledgeSearchService = knowledgeSearchService;
        this.conversationHistoryService = conversationHistoryService;
        this.chatClient = chatClient;
    }

    public ChatResponse chat(ChatRequest request) {
        String sessionId = normalizeSessionId(request.sessionId());
        String userMessage = request.message().trim();

        if (CREDENTIAL_SUBMISSION.matcher(userMessage).find()) {
            String safeReply = "For your security, please never share your OTP, PIN, MPIN, CVV, password, or account credentials here. " +
                    "AU SmartAssist is an informational assistant and never asks for or processes sensitive banking credentials.";
            conversationHistoryService.appendTurn(sessionId, userMessage, safeReply);
            return new ChatResponse(safeReply, sessionId, List.of(), false, Instant.now());
        }

        if (TRANSACTION_INTENT.matcher(userMessage).find()) {
            String txReply = "AU SmartAssist cannot perform real banking transactions, fund transfers, or account balance checks. " +
                    "Please use the official AU 0101 Mobile Banking App or AU NetBanking for secure transactions.";
            conversationHistoryService.appendTurn(sessionId, userMessage, txReply);
            return new ChatResponse(txReply, sessionId, List.of(), false, Instant.now());
        }

        List<ScoredArticle> retrieved = retrieveWithFollowUpContext(sessionId, userMessage);

        if (retrieved.isEmpty()) {
            String unavailableReply = "I could not find relevant information for your query in the AU Small Finance Bank knowledge base. " +
                    "Please visit https://www.aubank.in or call 24x7 Customer Care at 1800 1200 1200 for official assistance.";
            conversationHistoryService.appendTurn(sessionId, userMessage, unavailableReply);
            return new ChatResponse(unavailableReply, sessionId, List.of(), false, Instant.now());
        }

        List<ChatMessage> recentHistory = conversationHistoryService.getRecentHistory(sessionId);
        String userPrompt = buildUserPrompt(userMessage, retrieved, recentHistory);

        String answer = chatClient.prompt()
                .system(SYSTEM_PROMPT)
                .user(userPrompt)
                .call()
                .content();

        if (answer == null || answer.isBlank()) {
            answer = "I am unable to generate a response right now. Please refer to the official AU Small Finance Bank sources listed below.";
        }

        List<SourceReference> sources = retrieved.stream()
                .map(scored -> new SourceReference(
                        scored.article().title(),
                        scored.article().url(),
                        scored.article().category(),
                        scored.score()
                ))
                .toList();

        conversationHistoryService.appendTurn(sessionId, userMessage, answer);
        return new ChatResponse(answer, sessionId, sources, true, Instant.now());
    }

    private List<ScoredArticle> retrieveWithFollowUpContext(String sessionId, String userMessage) {
        String lastUserMessage = conversationHistoryService.getLastUserMessage(sessionId);
        if (lastUserMessage != null && !lastUserMessage.isBlank() && isLikelyFollowUp(userMessage)) {
            List<ScoredArticle> contextualResults = knowledgeSearchService.search(lastUserMessage + " " + userMessage);
            if (!contextualResults.isEmpty()) {
                return contextualResults;
            }
        }

        List<ScoredArticle> directResults = knowledgeSearchService.search(userMessage);
        if (directResults.isEmpty() && lastUserMessage != null && !lastUserMessage.isBlank()) {
            return knowledgeSearchService.search(lastUserMessage + " " + userMessage);
        }
        return directResults;
    }

    private static boolean isLikelyFollowUp(String message) {
        String[] words = message.trim().split("\\s+");
        if (words.length <= 5) {
            return true;
        }
        String lower = message.toLowerCase(Locale.ROOT);
        return lower.matches(".*\\b(it|its|this|that|they|their|them|above|same)\\b.*");
    }

    private static String normalizeSessionId(String sessionId) {
        if (sessionId == null || sessionId.isBlank()) {
            return UUID.randomUUID().toString();
        }
        return sessionId.trim();
    }

    private static String buildUserPrompt(
            String userMessage,
            List<ScoredArticle> retrieved,
            List<ChatMessage> recentHistory
    ) {
        StringBuilder sb = new StringBuilder();

        if (!recentHistory.isEmpty()) {
            sb.append("RECENT CONVERSATION HISTORY:\n");
            for (ChatMessage msg : recentHistory) {
                sb.append(msg.role().toUpperCase(Locale.ROOT))
                        .append(": ")
                        .append(msg.content())
                        .append("\n");
            }
            sb.append("\n");
        }

        sb.append("RETRIEVED KNOWLEDGE RECORDS:\n");
        for (int i = 0; i < retrieved.size(); i++) {
            KnowledgeArticle article = retrieved.get(i).article();
            sb.append("[").append(i + 1).append("] Title: ").append(article.title()).append("\n");
            sb.append("Category: ").append(article.category()).append("\n");
            sb.append("Official URL: ").append(article.url()).append("\n");
            sb.append("Content: ").append(article.content()).append("\n\n");
        }

        sb.append("USER QUESTION:\n").append(userMessage);
        return sb.toString();
    }
}
