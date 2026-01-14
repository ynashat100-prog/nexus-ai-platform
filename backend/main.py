"""
LocalAI Nexus - FastAPI Backend Application
An OpenAI-compatible chat API with local Ollama models.
"""
import asyncio
import hashlib
import json
import logging
import time
import uuid
from datetime import datetime
from typing import AsyncGenerator, Optional

import requests
from fastapi import FastAPI, Depends, HTTPException, Request, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager

from config import get_settings, ensure_database_dir
from database import get_database
from models import (
    ChatCompletionRequest, ChatCompletionResponse, ChatMessage,
    ChatCompletionChoice, UsageInfo,
    APIKeyCreateRequest, APIKeyResponse, APIKeyListItem, APIKeyListResponse,
    APIKeyRevokeRequest,
    UsageStatsResponse, UsageLogEntry, UsageLogsResponse,
    ConversationResponse, ConversationListResponse, ConversationMessagesResponse,
    ModelListResponse, ModelInfo,
    SystemStatusResponse, HealthCheckResponse,
    ErrorResponse
)
from auth import (
    get_authenticated_key, check_rate_limit,
    AuthenticationError, RateLimitError
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

settings = get_settings()

# Track startup time
start_time = time.time()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan handler."""
    # Startup
    logger.info("Starting LocalAI Nexus...")
    ensure_database_dir()
    db = get_database()
    
    # Initialize database tables
    db._init_database()
    
    # Check Ollama connection
    ollama_status = db.get_ollama_status()
    if ollama_status.get("connected"):
        logger.info(f"Ollama connected: {ollama_status.get('version')}")
        logger.info(f"Available models: {ollama_status.get('models', [])}")
    else:
        logger.warning(f"Ollama not connected: {ollama_status.get('error')}")
    
    yield
    
    # Shutdown
    logger.info("Shutting down LocalAI Nexus...")


# Create FastAPI application
app = FastAPI(
    title="LocalAI Nexus API",
    description="OpenAI-compatible chat API powered by local Ollama models",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============ Helper Functions ============

def get_ollama_url(path: str) -> str:
    """Build Ollama API URL."""
    base = settings.ollama_base_url.rstrip('/')
    return f"{base}{path}"


def convert_message_to_ollama(msg: ChatMessage) -> dict:
    """Convert chat message to Ollama format."""
    return {
        "role": msg.role.value if hasattr(msg.role, 'value') else msg.role,
        "content": msg.content
    }


async def stream_ollama_response(ollama_response, model: str, message_id: str) -> AsyncGenerator[str, None]:
    """Stream response from Ollama."""
    async for line in ollama_response.iter_lines():
        if line:
            try:
                data = json.loads(line)
                content = data.get("message", {}).get("content", "")
                done = data.get("done", False)
                
                chunk = {
                    "id": message_id,
                    "object": "chat.completion.chunk",
                    "created": int(datetime.now().timestamp()),
                    "model": model,
                    "choices": [{
                        "index": 0,
                        "delta": {"content": content},
                        "finish_reason": None if not done else data.get("finish_reason")
                    }]
                }
                
                yield f"data: {json.dumps(chunk)}\n\n"
                
                if done:
                    # Send final chunk with usage info
                    if "eval_count" in data or "prompt_eval_count" in data:
                        usage = {
                            "id": message_id,
                            "object": "chat.completion.chunk",
                            "created": int(datetime.now().timestamp()),
                            "model": model,
                            "choices": [{
                                "index": 0,
                                "delta": {},
                                "finish_reason": "stop"
                            }]
                        }
                        yield f"data: {json.dumps(usage)}\n\n"
                    
                    yield "data: [DONE]\n\n"
                    break
                    
            except json.JSONDecodeError:
                continue


async def call_ollama_chat(request: ChatCompletionRequest, stream: bool = False):
    """Make chat request to Ollama."""
    ollama_messages = [convert_message_to_ollama(msg) for msg in request.messages]
    
    payload = {
        "model": request.model,
        "messages": ollama_messages,
        "stream": stream,
        "options": {
            "temperature": request.temperature,
            "num_predict": request.max_tokens,
            "top_k": 40,
            "top_p": request.top_p
        }
    }
    
    headers = {"Content-Type": "application/json"}
    
    if stream:
        response = requests.post(
            get_ollama_url("/api/chat"),
            json=payload,
            headers=headers,
            stream=True,
            timeout=settings.ollama_timeout
        )
        return response
    else:
        response = requests.post(
            get_ollama_url("/api/chat"),
            json=payload,
            headers=headers,
            timeout=settings.ollama_timeout
        )
        return response


# ============ Health & Status Endpoints ============

@app.get("/", include_in_schema=False)
async def root():
    """Root redirect to docs."""
    return {"message": "Welcome to LocalAI Nexus API", "docs": "/docs"}


@app.get("/health", response_model=HealthCheckResponse, tags=["System"])
async def health_check():
    """Health check endpoint."""
    db = get_database()
    ollama_status = db.get_ollama_status()
    
    return HealthCheckResponse(
        status="healthy" if ollama_status.get("connected") else "degraded",
        version=settings.app_version,
        ollama=ollama_status,
        database="connected"
    )


@app.get("/status", response_model=SystemStatusResponse, tags=["System"])
async def system_status(key_info: dict = Depends(get_authenticated_key)):
    """Get system status."""
    db = get_database()
    ollama_status = db.get_ollama_status()
    
    uptime = int(time.time() - start_time)
    
    return SystemStatusResponse(
        status="running",
        ollama_connected=ollama_status.get("connected", False),
        ollama_version=ollama_status.get("version"),
        available_models=ollama_status.get("models", []),
        database_status="connected",
        uptime_seconds=uptime
    )


# ============ Model Endpoints ============

@app.get("/v1/models", response_model=ModelListResponse, tags=["Models"])
async def list_models(key_info: dict = Depends(get_authenticated_key)):
    """List available models."""
    db = get_database()
    ollama_status = db.get_ollama_status()
    
    models = ollama_status.get("models", [])
    
    model_list = []
    for model_name in models:
        model_list.append(ModelInfo(
            id=model_name,
            owned_by="ollama"
        ))
    
    return ModelListResponse(data=model_list)


# ============ Chat Completion Endpoints ============

@app.post("/v1/chat/completions", tags=["Chat"])
async def chat_completions(
    request: ChatCompletionRequest,
    raw_request: Request,
    key_info: dict = Depends(get_authenticated_key)
):
    """
    Create a chat completion.
    
    OpenAI-compatible endpoint for chat completions.
    """
    # Check rate limit
    try:
        await check_rate_limit(key_info)
    except RateLimitError as e:
        return JSONResponse(
            status_code=429,
            content={"error": {"message": str(e.detail), "type": "rate_limit_error", "code": 429}}
        )
    
    start_time_ms = int(time.time() * 1000)
    key_id = key_info.get("id")
    model = request.model
    
    try:
        # Validate model
        db = get_database()
        ollama_status = db.get_ollama_status()
        
        if not ollama_status.get("connected"):
            raise HTTPException(
                status_code=503,
                detail="Ollama server is not connected"
            )
        
        available_models = ollama_status.get("models", [])
        if available_models and model not in available_models:
            # Check for model tag (e.g., qwen2.5:7b -> qwen2.5)
            model_base = model.split(":")[0] if ":" in model else model
            if not any(m.startswith(model_base) for m in available_models):
                raise HTTPException(
                    status_code=400,
                    detail=f"Model '{model}' not found. Available models: {available_models}"
                )
        
        # Make request to Ollama
        if request.stream:
            response = await call_ollama_chat(request, stream=True)
            
            async def generate_stream():
                message_id = f"chatcmpl-{uuid.uuid4().hex[:8]}"
                
                async for chunk in stream_ollama_response(response, model, message_id):
                    yield chunk
                
                # Log usage after streaming completes
                end_time_ms = int(time.time() * 1000)
                response_time = end_time_ms - start_time_ms
                db.log_usage(key_id, model, 0, 0, response_time)
                db.update_key_usage(key_id)
            
            return StreamingResponse(
                generate_stream(),
                media_type="text/event-stream",
                headers={
                    "Content-Type": "text/event-stream",
                    "Cache-Control": "no-cache",
                    "Connection": "keep-alive",
                    "X-Accel-Buffering": "no"
                }
            )
        else:
            response = await call_ollama_chat(request, stream=False)
            
            if response.status_code != 200:
                error_msg = response.text
                db.log_usage(key_id, model, 0, 0, 0, response.status_code)
                raise HTTPException(
                    status_code=response.status_code,
                    detail=f"Ollama error: {error_msg}"
                )
            
            ollama_data = response.json()
            content = ollama_data.get("message", {}).get("content", "")
            
            # Calculate token estimates
            prompt_tokens = sum(len(str(m).split()) for m in request.messages) * 4 // 3
            completion_tokens = len(content.split()) * 4 // 3
            
            # Build response
            message_id = f"chatcmpl-{uuid.uuid4().hex[:8]}"
            
            chat_response = ChatCompletionResponse(
                id=message_id,
                created=int(datetime.now().timestamp()),
                model=model,
                choices=[ChatCompletionChoice(
                    index=0,
                    message=ChatMessage(role="assistant", content=content),
                    finish_reason="stop"
                )],
                usage=UsageInfo(
                    prompt_tokens=prompt_tokens,
                    completion_tokens=completion_tokens,
                    total_tokens=prompt_tokens + completion_tokens
                )
            )
            
            # Log usage
            end_time_ms = int(time.time() * 1000)
            response_time = end_time_ms - start_time_ms
            db.log_usage(key_id, model, prompt_tokens, completion_tokens, response_time)
            db.update_key_usage(key_id)
            
            return chat_response
            
    except requests.exceptions.Timeout:
        raise HTTPException(
            status_code=504,
            detail="Ollama request timed out"
        )
    except requests.exceptions.ConnectionError:
        raise HTTPException(
            status_code=503,
            detail="Could not connect to Ollama server"
        )


# ============ API Key Management Endpoints ============

@app.post("/api/keys", response_model=APIKeyResponse, tags=["API Keys"])
async def create_api_key(
    request: APIKeyCreateRequest,
    key_info: dict = Depends(get_authenticated_key)
):
    """Create a new API key."""
    db = get_database()
    new_key = db.create_api_key(request.name)
    return new_key


@app.get("/api/keys", response_model=APIKeyListResponse, tags=["API Keys"])
async def list_api_keys(key_info: dict = Depends(get_authenticated_key)):
    """List all API keys."""
    db = get_database()
    keys = db.get_api_keys()
    
    return APIKeyListResponse(
        keys=[APIKeyListItem(**key) for key in keys],
        total=len(keys)
    )


@app.delete("/api/keys/{key_id}", tags=["API Keys"])
async def revoke_api_key(
    key_id: str,
    key_info: dict = Depends(get_authenticated_key)
):
    """Revoke an API key."""
    db = get_database()
    success = db.deactivate_api_key(key_id)
    
    if not success:
        raise HTTPException(status_code=404, detail="API key not found")
    
    return {"message": "API key revoked successfully"}


# ============ Usage Endpoints ============

@app.get("/api/usage", response_model=UsageStatsResponse, tags=["Usage"])
async def get_usage_stats(
    days: int = 7,
    key_info: dict = Depends(get_authenticated_key)
):
    """Get usage statistics."""
    db = get_database()
    stats = db.get_usage_stats(days=days)
    return UsageStatsResponse(**stats)


@app.get("/api/usage/logs", response_model=UsageLogsResponse, tags=["Usage"])
async def get_usage_logs(
    limit: int = 100,
    key_info: dict = Depends(get_authenticated_key)
):
    """Get usage logs."""
    db = get_database()
    stats = db.get_usage_stats(days=7)
    
    # Return mock logs for now (would need a separate endpoint for this)
    return UsageLogsResponse(logs=[], total=0)


# ============ Conversation Endpoints ============

@app.post("/api/conversations", response_model=dict, tags=["Conversations"])
async def create_conversation(
    model: str,
    key_info: dict = Depends(get_authenticated_key)
):
    """Create a new conversation."""
    db = get_database()
    conv_id = db.create_conversation(key_info.get("id"), model)
    return {"id": conv_id}


@app.get("/api/conversations", response_model=ConversationListResponse, tags=["Conversations"])
async def list_conversations(
    limit: int = 50,
    key_info: dict = Depends(get_authenticated_key)
):
    """List conversations."""
    db = get_database()
    conversations = db.get_conversations(key_info.get("id"), limit)
    
    return ConversationListResponse(
        conversations=[ConversationResponse(**conv) for conv in conversations],
        total=len(conversations)
    )


@app.get("/api/conversations/{conv_id}", response_model=ConversationMessagesResponse, tags=["Conversations"])
async def get_conversation_messages(
    conv_id: str,
    key_info: dict = Depends(get_authenticated_key)
):
    """Get messages in a conversation."""
    db = get_database()
    messages = db.get_conversation_messages(conv_id)
    
    if not messages:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    return ConversationMessagesResponse(
        id=conv_id,
        model="",
        title="",
        messages=[ChatMessage(**msg) for msg in messages],
        created_at=datetime.now(),
        updated_at=datetime.now()
    )


@app.delete("/api/conversations/{conv_id}", tags=["Conversations"])
async def delete_conversation(
    conv_id: str,
    key_info: dict = Depends(get_authenticated_key)
):
    """Delete a conversation."""
    db = get_database()
    success = db.delete_conversation(conv_id)
    
    if not success:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    return {"message": "Conversation deleted successfully"}


# ============ Error Handlers ============

@app.exception_handler(AuthenticationError)
async def authentication_error_handler(request: Request, exc: AuthenticationError):
    """Handle authentication errors."""
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": {"message": exc.detail, "type": "invalid_request_error"}},
        headers=exc.headers
    )


@app.exception_handler(RateLimitError)
async def rate_limit_error_handler(request: Request, exc: RateLimitError):
    """Handle rate limit errors."""
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": {"message": exc.detail, "type": "rate_limit_error"}},
        headers=exc.headers
    )


# ============ Run with uvicorn ============

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host=settings.host,
        port=settings.port,
        reload=settings.debug
    )
