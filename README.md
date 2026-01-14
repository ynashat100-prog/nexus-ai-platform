# LocalAI Nexus - AI Chat Platform

A complete, self-hosted AI chat platform with an OpenAI-compatible API, developer dashboard, and chat playground.

## Features

- **OpenAI-Compatible API** - Use your existing code with local models
- **API Key Management** - Generate and manage API keys with usage tracking
- **Chat Playground** - Test and interact with models in a beautiful UI
- **Usage Analytics** - Track your API usage and costs
- **Streaming Responses** - Real-time AI responses like ChatGPT
- **Multiple Models** - Support for Qwen, Mistral, DeepSeek, and more via Ollama

## Quick Start

### Prerequisites

- Docker & Docker Compose
- 8GB+ RAM (16GB recommended for better performance)
- 10GB+ disk space

### One-Command Startup

```bash
# Clone and start
git clone <repository-url>
cd ai-chat-platform
docker-compose up -d

# Access the platform
# Frontend: http://localhost:3000
# API Docs: http://localhost:8000/docs
# API Base: http://localhost:8000/v1
```

### Manual Setup

```bash
# 1. Start Ollama
docker run -d -p 11434:11434 --gpus all ollama/ollama:latest
# Or install Ollama locally from https://ollama.ai

# 2. Pull a model
ollama pull qwen2.5:7b

# 3. Start backend
cd backend
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000

# 4. Start frontend
cd frontend
npm install
npm run dev
```

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                    User Browser                     │
└─────────────────────┬───────────────────────────────┘
                      │
              ┌───────▼───────┐
              │   Next.js     │  (Port 3000)
              │   Frontend    │
              └───────┬───────┘
                      │
              ┌───────▼───────┐
              │   FastAPI     │  (Port 8000)
              │   Backend     │
              └───────┬───────┘
                      │
              ┌───────▼───────┐
              │    Ollama     │  (Port 11434)
              │   Runtime     │
              └───────────────┘
```

## API Reference

### Chat Completions

```bash
curl http://localhost:8000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -d '{
    "model": "qwen2.5:7b",
    "messages": [
      {"role": "system", "content": "You are a helpful assistant."},
      {"role": "user", "content": "Hello!"}
    ],
    "stream": true
  }'
```

### Generate API Key

```bash
curl -X POST http://localhost:8000/api/keys \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"name": "my-app-key"}'
```

## Configuration

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `OLLAMA_BASE_URL` | `http://localhost:11434` | Ollama server URL |
| `DATABASE_PATH` | `./data/chat_platform.db` | SQLite database path |
| `API_KEYS_TABLE` | `api_keys` | API keys table name |
| `LOG_TABLE` | `usage_logs` | Usage logs table name |
| `RATE_LIMIT` | `60` | Requests per minute per key |
| `CORS_ORIGINS` | `*` | Allowed CORS origins |

### Changing Models

The platform supports any model available in your Ollama instance. Common models:

```bash
# Qwen ( Alibaba )
ollama pull qwen2.5:7b
ollama pull qwen2.5:3b

# Mistral ( Mistral AI )
ollama pull mistral:7b
ollama pull openhermes:7b

# DeepSeek
ollama pull deepseek-coder:6.7b
ollama pull deepseek-chat:7b

# Llama ( Meta )
ollama pull llama3.1:8b
ollama pull llama3.2:3b
```

## Frontend Pages

1. **Landing Page** (`/`) - Platform overview and features
2. **Dashboard** (`/dashboard`) - API key management and usage stats
3. **Playground** (`/playground`) - Interactive chat interface
4. **Documentation** (`/docs`) - API documentation and examples

## Security

- **API Key Hashing**: Keys are hashed with SHA-256 before storage
- **Rate Limiting**: 60 requests/minute per API key
- **CORS Protection**: Configure allowed origins for production
- **No Key Storage**: Full keys are only shown once on creation

## Project Structure

```
ai-chat-platform/
├── backend/
│   ├── main.py           # FastAPI application entry point
│   ├── config.py         # Configuration management
│   ├── database.py       # SQLite database operations
│   ├── models.py         # Pydantic models
│   ├── auth.py           # API key authentication
│   └── requirements.txt  # Python dependencies
├── frontend/
│   ├── app/              # Next.js App Router
│   │   ├── page.tsx      # Landing page
│   │   ├── dashboard/    # Dashboard page
│   │   ├── playground/   # Chat playground
│   │   └── docs/         # API documentation
│   ├── components/       # Reusable UI components
│   └── lib/              # Utilities and API client
├── docker-compose.yml    # Docker orchestration
└── README.md            # This file
```

## Deployment

### Local Development

```bash
# Start all services
docker-compose -f docker-compose.dev.yml up -d
```

### Production

```bash
# Build and start
docker-compose -f docker-compose.prod.yml up -d --build
```

### Cloud Deployment Options

#### 1. Railway
1. Push repository to GitHub
2. Connect repository to Railway
3. Set environment variables
4. Deploy

#### 2. DigitalOcean App Platform
1. Create new app from GitHub repository
2. Configure services (Backend, Frontend, Ollama)
3. Deploy

#### 3. AWS EC2 / Google Cloud VM
```bash
# On your VM
sudo apt update && sudo apt install docker docker-compose
git clone <repository-url>
cd ai-chat-platform
docker-compose up -d
```

### Hardware Recommendations

| Use Case | CPU | RAM | GPU |
|----------|-----|-----|-----|
| Development | 4 cores | 8 GB | Optional |
| Production | 8 cores | 16 GB | Recommended |
| Heavy Usage | 16 cores | 32 GB | NVIDIA GPU |

## Troubleshooting

### Ollama Connection Failed

```bash
# Check if Ollama is running
curl http://localhost:11434/api/version

# Restart Ollama
docker restart ollama
```

### API Returns 401 Unauthorized

- Verify your API key is active in the Dashboard
- Check that you're using the correct `Authorization` header format

### Slow Responses

- Ensure you have enough RAM for the model
- Consider using a smaller model (3B parameters)
- Check system resources: `docker stats`

### Port Already in Use

```bash
# Find and kill process using port
lsof -i :8000
kill <PID>
```

## API Compatibility

This platform implements an OpenAI-compatible API format:

```python
# OpenAI SDK example
from openai import OpenAI

client = OpenAI(
    base_url="http://localhost:8000/v1",
    api_key="YOUR_API_KEY"
)

response = client.chat.completions.create(
    model="qwen2.5:7b",
    messages=[{"role": "user", "content": "Hello!"}]
)
print(response.choices[0].message.content)
```

## License

MIT License - Feel free to use and modify for your projects.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## Support

- Create an issue on GitHub for bugs
- Check the API docs at `/docs` for integration help
