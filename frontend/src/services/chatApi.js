import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 30000
});

/**
 * Sends a conversational query to the Spring Boot POST /api/chat endpoint.
 *
 * @param {string} message User's question
 * @param {string} sessionId Active conversation session identifier
 * @returns {Promise<{answer: string, sessionId: string, sources: Array, grounded: boolean, timestamp: string}>}
 */
export async function sendChatMessage(message, sessionId) {
  try {
    const { data } = await apiClient.post('/api/chat', {
      message,
      sessionId
    });
    return data;
  } catch (error) {
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    if (error.code === 'ECONNABORTED') {
      throw new Error('The request timed out. Please try again.');
    }
    throw new Error('Unable to reach AU SmartAssist backend. Ensure the Spring Boot server is running.');
  }
}

/**
 * Checks backend health and loaded knowledge article count.
 */
export async function checkBackendHealth() {
  const { data } = await apiClient.get('/api/health');
  return data;
}
