// Type definitions for LocalAI Nexus

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
  name?: string;
}

export interface ChatCompletionRequest {
  model: string;
  messages: ChatMessage[];
  stream?: boolean;
  temperature?: number;
  max_tokens?: number;
  top_p?: number;
  presence_penalty?: number;
  frequency_penalty?: number;
}

export interface ChatCompletionChoice {
  index: number;
  message: ChatMessage;
  finish_reason: string | null;
  logprobs: unknown | null;
}

export interface UsageInfo {
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
}

export interface ChatCompletionResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: ChatCompletionChoice[];
  usage?: UsageInfo;
}

export interface StreamChunk {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: {
    index: number;
    delta: {
      content?: string;
      role?: string;
    };
    finish_reason: string | null;
  }[];
}

export interface APIKey {
  id: string;
  name: string;
  key: string;
  prefix: string;
  is_active: boolean;
  created_at: string;
  last_used_at?: string;
  request_count: number;
}

export interface APIKeyListItem {
  id: string;
  name: string;
  prefix: string;
  is_active: boolean;
  created_at: string;
  last_used_at?: string;
  request_count: number;
}

export interface UsageStats {
  total_requests: number;
  requests_by_model: Record<string, number>;
  requests_by_day: { date: string; count: number }[];
  average_response_time_ms: number;
}

export interface ModelInfo {
  id: string;
  object: string;
  created: number;
  owned_by: string;
}

export interface SystemStatus {
  status: string;
  ollama_connected: boolean;
  ollama_version?: string;
  available_models: string[];
  model_count: number;
  database_status: string;
}

export interface Conversation {
  id: string;
  key_id: string;
  model: string;
  title?: string;
  message_count: number;
  created_at: string;
  updated_at: string;
}

export interface CreateKeyRequest {
  name: string;
}

export interface ErrorResponse {
  error: {
    message: string;
    type: string;
    code?: number;
  };
}
