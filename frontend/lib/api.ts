import axios, { AxiosInstance, AxiosError } from 'axios';
import {
  ChatCompletionRequest,
  ChatCompletionResponse,
  APIKey,
  APIKeyListItem,
  UsageStats,
  ModelInfo,
  SystemStatus,
  Conversation,
  ErrorResponse
} from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

class ApiClient {
  private client: AxiosInstance;
  private apiKey: string = '';

  constructor() {
    this.client = axios.create({
      baseURL: API_URL,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 300000, // 5 minutes for streaming
    });

    // Add request interceptor for API key
    this.client.interceptors.request.use(
      (config) => {
        if (this.apiKey) {
          config.headers.Authorization = `Bearer ${this.apiKey}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Add response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError<ErrorResponse>) => {
        if (error.response?.data?.error) {
          const message = error.response.data.error.message;
          console.error(`API Error: ${message}`);
        }
        return Promise.reject(error);
      }
    );
  }

  setApiKey(key: string) {
    this.apiKey = key;
  }

  getApiKey(): string {
    return this.apiKey;
  }

  // ============ Health & Status ============

  async healthCheck(): Promise<{ status: string; ollama: any; database: string }> {
    const response = await this.client.get('/health');
    return response.data;
  }

  async getSystemStatus(): Promise<SystemStatus> {
    const response = await this.client.get('/status');
    return response.data;
  }

  // ============ Models ============

  async listModels(): Promise<ModelInfo[]> {
    const response = await this.client.get('/v1/models');
    return response.data.data;
  }

  // ============ Chat Completions ============

  async chatCompletion(request: ChatCompletionRequest): Promise<ChatCompletionResponse> {
    const response = await this.client.post('/v1/chat/completions', request);
    return response.data;
  }

  async *chatCompletionStream(request: ChatCompletionRequest): AsyncGenerator<string> {
    const response = await this.client.post('/v1/chat/completions', request, {
      responseType: 'stream',
    });

    const stream = response.data;
    const decoder = new TextDecoder();

    return new Promise((resolve, reject) => {
      stream.on('data', (chunk: Buffer) => {
        const lines = decoder.decode(chunk).split('\n');
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') {
              resolve();
              return;
            }
            try {
              const parsed = JSON.parse(data);
              yield parsed;
            } catch {
              // Ignore parse errors
            }
          }
        }
      });

      stream.on('error', reject);
      stream.on('end', () => resolve());
    });
  }

  // ============ API Keys ============

  async createApiKey(name: string): Promise<APIKey> {
    const response = await this.client.post('/api/keys', { name });
    return response.data;
  }

  async listApiKeys(): Promise<{ keys: APIKeyListItem[]; total: number }> {
    const response = await this.client.get('/api/keys');
    return response.data;
  }

  async revokeApiKey(keyId: string): Promise<void> {
    await this.client.delete(`/api/keys/${keyId}`);
  }

  // ============ Usage ============

  async getUsageStats(days: number = 7): Promise<UsageStats> {
    const response = await this.client.get('/api/usage', { params: { days } });
    return response.data;
  }

  // ============ Conversations ============

  async createConversation(model: string): Promise<{ id: string }> {
    const response = await this.client.post('/api/conversations', null, {
      params: { model },
    });
    return response.data;
  }

  async listConversations(limit: number = 50): Promise<{ conversations: Conversation[]; total: number }> {
    const response = await this.client.get('/api/conversations', { params: { limit } });
    return response.data;
  }

  async deleteConversation(conversationId: string): Promise<void> {
    await this.client.delete(`/api/conversations/${conversationId}`);
  }
}

// Export singleton instance
export const api = new ApiClient();

// Export class for custom instances
export { ApiClient };
