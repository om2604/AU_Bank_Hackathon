# AU SmartAssist

> **AI-powered conversational search assistant for AU Small Finance Bank** — built with Spring Boot, Spring AI (Google Gemini), and React + Vite + Tailwind CSS.

![Java](https://img.shields.io/badge/Java-21%2B-orange?style=flat-square&logo=openjdk)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.1.0-brightgreen?style=flat-square&logo=springboot)
![Spring AI](https://img.shields.io/badge/Spring%20AI-2.0.0-6DB33F?style=flat-square&logo=spring)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?style=flat-square&logo=tailwindcss)

---

## Overview

**AU SmartAssist** helps banking customers quickly find accurate, source-verified information about **AU Small Finance Bank** products, services, digital banking (AU 0101), cards, deposits, loans, and customer support.

Instead of letting an LLM answer from memory or hallucinate rates and policies, AU SmartAssist uses a **Retrieval-Augmented Generation (RAG)** pipeline over a curated local JSON knowledge base and instructs **Google Gemini** to answer **strictly** from retrieved records—returning official `aubank.in` source links with every grounded response.

---

## Architecture

```mermaid
flowchart LR
    U[React + Vite UI] -->|POST /api/chat| C[ChatController]
    C --> G[GeminiChatService]
    G -->|1. Safety & PII Check| G
    G -->|2. Keyword Search| K[KnowledgeSearchService]
    K -->|Top 3-5 Records| J[(au-bank-knowledge.json)]
    G -->|3. Session Context| H[ConversationHistoryService]
    G -->|4. Grounded Prompt| AI[Spring AI ChatClient / Gemini]
    AI -->|Answer + Official Sources| C
    C -->|ChatResponse JSON| U
```

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Backend** | Java 21+, Spring Boot 4.1.0, Spring Web, Jakarta Validation, Maven Wrapper (`mvnw.cmd`) |
| **AI & Search** | Spring AI 2.0.0 (`spring-ai-starter-model-google-genai`), Google Gemini (`gemini-2.5-flash`), local weighted keyword search |
| **Frontend** | React 19, Vite 6, Tailwind CSS 4 (`@tailwindcss/vite`), Axios, Lucide React |
| **Testing** | JUnit 5, Spring Boot Test (`@SpringBootTest` + `MockMvc`), Vite Production Build |

---

## Key Features

- **Grounded Knowledge Search:** Searches `backend/src/main/resources/data/au-bank-knowledge.json` (12 curated AU Small Finance Bank articles) using weighted keyword, title, category, and content relevance scoring to retrieve the top 3–5 records.
- **Official Source Citations:** Every grounded response returns actual article titles, categories, relevance scores, and clickable official `https://www.aubank.in/...` URLs.
- **Strict Responsible AI Guardrails:**
  - Never invents bank policies, interest rates, fees, or charges.
  - Clearly states when requested information is unavailable in the knowledge base.
  - Blocks credential submissions (OTP, PIN, MPIN, CVV, passwords).
  - Refuses requests to perform real banking transactions or account balance checks.
- **Session & Follow-Up Context:** Maintains recent conversation turns per `sessionId` in memory and anchors short or pronoun-based follow-up questions to the active topic.
- **Production-Ready API Hygiene:** Request validation (`@Valid`), centralized error handling (`GlobalExceptionHandler`), configurable CORS, and zero hardcoded secrets.
- **Banking Dashboard UI:** Navy-blue and white responsive interface featuring a welcome screen, suggested questions, desktop topic sidebar, animated loading state, source link cards, backend status indicator, and a **Clear Conversation** button.

---

## Project Structure

```text
AU_bank/
├── backend/
│   ├── .mvn/wrapper/
│   │   └── maven-wrapper.properties
│   ├── mvnw.cmd
│   ├── pom.xml
│   └── src/
│       ├── main/
│       │   ├── java/com/aubank/smartassist/
│       │   │   ├── AuSmartAssistApplication.java
│       │   │   ├── config/
│       │   │   │   ├── AiConfig.java
│       │   │   │   └── CorsConfig.java
│       │   │   ├── controller/
│       │   │   │   ├── ChatController.java
│       │   │   │   └── GlobalExceptionHandler.java
│       │   │   ├── dto/
│       │   │   │   ├── ApiErrorResponse.java
│       │   │   │   ├── ChatRequest.java
│       │   │   │   ├── ChatResponse.java
│       │   │   │   └── SourceReference.java
│       │   │   ├── model/
│       │   │   │   ├── ChatMessage.java
│       │   │   │   └── KnowledgeArticle.java
│       │   │   └── service/
│       │   │       ├── ConversationHistoryService.java
│       │   │       ├── GeminiChatService.java
│       │   │       └── KnowledgeSearchService.java
│       │   └── resources/
│       │       ├── application.yml
│       │       └── data/
│       │           └── au-bank-knowledge.json
│       └── test/
│           └── java/com/aubank/smartassist/
│               ├── AuSmartAssistIntegrationTest.java
│               └── service/
│                   └── KnowledgeSearchServiceTest.java
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── services/
        │   └── chatApi.js
        └── components/
            ├── ChatInput.jsx
            ├── ChatWindow.jsx
            ├── LoadingIndicator.jsx
            ├── MessageBubble.jsx
            ├── SourceLinks.jsx
            ├── SuggestedQuestions.jsx
            └── WelcomeScreen.jsx
```

---

## Getting Started

### Prerequisites
- **Java 21+** (JDK 22 verified)
- **Node.js 22+** and **npm**
- **Google Gemini API Key** from [Google AI Studio](https://aistudio.google.com/)

> **Note:** A global Maven installation is not required on Windows—use the included `backend/mvnw.cmd` wrapper.

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd AU_bank
```

### 2. Start the Backend (Windows PowerShell)
```powershell
cd backend
$env:GEMINI_API_KEY="your-gemini-api-key"
.\mvnw.cmd spring-boot:run
```
The backend starts on `http://localhost:8080`.

### 3. Start the Frontend
Open a second terminal:
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser. Vite automatically proxies `/api/*` requests to `http://localhost:8080`.

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `GEMINI_API_KEY` | *(required)* | Google Gemini API key (never commit or hardcode) |
| `GEMINI_MODEL` | `gemini-2.5-flash` | Gemini model ID used by Spring AI |
| `SERVER_PORT` | `8082` | Spring Boot HTTP port |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Comma-separated allowed CORS origins |
| `VITE_API_BASE_URL` | `""` (uses Vite proxy) | Optional backend base URL for frontend builds |

---

## API Reference

### `POST /api/chat`
Send a user query with an optional `sessionId` to maintain conversation context.

**Request**
```json
{
  "message": "What are the benefits of AU Fixed Deposit?",
  "sessionId": "au-session-123"
}
```

**Response (`200 OK`)**
```json
{
  "answer": "AU Small Finance Bank offers Fixed Deposits with flexible tenures from 7 days to 10 years...",
  "sessionId": "au-session-123",
  "sources": [
    {
      "title": "AU Fixed Deposit (FD)",
      "url": "https://www.aubank.in/personal-banking/deposits/fixed-deposit",
      "category": "Deposits",
      "relevanceScore": 14.5
    }
  ],
  "grounded": true,
  "timestamp": "2026-12-08T10:00:00Z"
}
```

**Validation Error (`400 Bad Request`)**
```json
{
  "timestamp": "2026-12-08T10:00:00Z",
  "status": 400,
  "error": "Validation Failed",
  "message": "Please check your request parameters.",
  "path": "/api/chat",
  "validationErrors": {
    "message": "Message must not be blank."
  }
}
```

### `GET /api/health`
Returns service readiness and the count of loaded knowledge articles.

---

## Testing & Verification

### Backend Tests
```powershell
cd backend
.\mvnw.cmd test
```
- `KnowledgeSearchServiceTest` (2 tests): verifies top-K relevance retrieval and empty results for unrelated queries.
- `AuSmartAssistIntegrationTest` (7 tests): verifies `/api/health`, blank-message validation, malformed JSON handling, CORS preflight headers, credential-sharing guardrails, transaction-intent guardrails, and out-of-scope query handling.

### Frontend Production Build
```powershell
cd frontend
npm run build
```
Outputs the production bundle to `frontend/dist/`.

---

## Disclaimer

This project is built as a hackathon prototype for informational conversational search. It does not connect to live banking systems, does not process financial transactions, and should never be used to submit sensitive personal or banking credentials (OTP, PIN, CVV, or passwords).
