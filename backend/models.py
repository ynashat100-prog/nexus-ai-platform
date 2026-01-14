"""
Pydantic models for LocalAI Nexus Chat Platform API.
"""
from datetime import datetime
from typing import List, Optional, Dict, Any, Union
from enum import Enum
from pydantic import BaseModel, Field, ConfigDict


class MessageRole(str, Enum):
    """Message role types."""
    SYSTEM = "system"
    USER = "user"
    ASSISTANT = "assistant"
    FUNCTION = "function"


class ChatMessage(BaseModel):
    """Chat message model."""
    role: MessageRole
    content: str
    name: Optional[str] = None


class ChatCompletionRequest(BaseModel):
    """Request model for chat completions."""
    model: str
    messages: List[ChatMessage]
    stream: Optional[bool] = False
    temperature: Optional[float] = Field(default=0.7, ge=0, le=2)
    max_tokens: Optional[int] = Field(default=4096, ge=1, le=32768)
    top_p: Optional[float] = Field(default=1.0, ge=0, le=1)
    presence_penalty: Optional[float] = Field(default=0.0, ge=-2, le=2)
    frequency_penalty: Optional[float] = Field(default=0.0, ge=-2, le=2)
    
    model_config = ConfigDict(use_enum_values=True)


class ChatCompletionChoice(BaseModel):
    """Choice in chat completion response."""
    index: int
    message: ChatMessage
    finish_reason: Optional[str] = None
    logprobs: Optional[Any] = None


class UsageInfo(BaseModel):
    """Token usage information."""
    prompt_tokens: int = 0
    completion_tokens: int = 0
    total_tokens: int = 0


class ChatCompletionResponse(BaseModel):
    """Response model for chat completions."""
    id: str
    object: str = "chat.completion"
    created: int
    model: str
    choices: List[ChatCompletionChoice]
    usage: Optional[UsageInfo] = None
    system_fingerprint: Optional[str] = None
    
    model_config = ConfigDict(use_enum_values=True)


class StreamChatCompletionChunk(BaseModel):
    """Streaming chat completion chunk."""
    id: str
    object: str = "chat.completion.chunk"
    created: int
    model: str
    choices: List[Dict[str, Any]]
    
    model_config = ConfigDict(use_enum_values=True)


# ============ API Key Models ============

class APIKeyCreateRequest(BaseModel):
    """Request to create a new API key."""
    name: str = Field(..., min_length=1, max_length=100)


class APIKeyResponse(BaseModel):
    """Response when creating an API key."""
    id: str
    name: str
    key: str  # Only shown once
    prefix: str
    created_at: datetime


class APIKeyListItem(BaseModel):
    """API key list item (without the full key)."""
    id: str
    name: str
    prefix: str
    is_active: bool
    created_at: datetime
    last_used_at: Optional[datetime] = None
    request_count: int = 0


class APIKeyListResponse(BaseModel):
    """Response for listing API keys."""
    keys: List[APIKeyListItem]
    total: int


class APIKeyRevokeRequest(BaseModel):
    """Request to revoke an API key."""
    key_id: str


# ============ Usage Models ============

class UsageStatsResponse(BaseModel):
    """Usage statistics response."""
    total_requests: int
    requests_by_model: Dict[str, int]
    requests_by_day: List[Dict[str, Any]]
    average_response_time_ms: float


class UsageLogEntry(BaseModel):
    """Usage log entry."""
    id: int
    model_used: str
    prompt_tokens: int
    response_tokens: int
    response_time_ms: int
    status_code: int
    created_at: datetime


class UsageLogsResponse(BaseModel):
    """Response for usage logs."""
    logs: List[UsageLogEntry]
    total: int


# ============ Conversation Models ============

class ConversationResponse(BaseModel):
    """Conversation response."""
    id: str
    model: str
    title: str
    message_count: int
    created_at: datetime
    updated_at: datetime


class ConversationListResponse(BaseModel):
    """Response for listing conversations."""
    conversations: List[ConversationResponse]
    total: int


class ConversationMessagesResponse(BaseModel):
    """Response for conversation messages."""
    id: str
    model: str
    title: str
    messages: List[ChatMessage]
    created_at: datetime
    updated_at: datetime


# ============ Model & System Models ============

class ModelInfo(BaseModel):
    """Model information."""
    id: str
    object: str = "model"
    created: int = 0
    owned_by: str = "ollama"


class ModelListResponse(BaseModel):
    """Response for listing models."""
    object: str = "list"
    data: List[ModelInfo]


class SystemStatusResponse(BaseModel):
    """System status response."""
    status: str
    ollama_connected: bool
    ollama_version: Optional[str] = None
    available_models: List[str] = []
    database_status: str
    uptime_seconds: int = 0


class HealthCheckResponse(BaseModel):
    """Health check response."""
    status: str
    version: str
    ollama: Dict[str, Any]
    database: str


# ============ Error Models ============

class ErrorResponse(BaseModel):
    """Error response model."""
    error: Dict[str, Any]


class RateLimitError(BaseModel):
    """Rate limit error response."""
    error: Dict[str, str] = {
        "message": "Rate limit exceeded. Please try again later.",
        "type": "rate_limit_error",
        "code": 429
    }
