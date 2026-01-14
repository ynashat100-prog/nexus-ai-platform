'use client';

import React, { useState } from 'react';

interface DocSection {
  id: string;
  title: string;
  content: React.ReactNode;
}

const sections: DocSection[] = [
  {
    id: 'introduction',
    title: 'Introduction',
    content: (
      <div className="space-y-6">
        <p>
          LocalAI Nexus is an OpenAI-compatible API for local language models powered by Ollama. 
          It provides a familiar interface for developers already using OpenAI&apos;s API, allowing you to 
          switch to local models with minimal code changes.
        </p>

        <div className="card bg-surfaceLight">
          <h4 className="font-semibold mb-3">Key Features</h4>
          <ul className="space-y-2 text-textMuted">
            <li className="flex items-center gap-2">
              <svg className="w-4 h-4 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              OpenAI-compatible API format
            </li>
            <li className="flex items-center gap-2">
              <svg className="w-4 h-4 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Streaming responses
            </li>
            <li className="flex items-center gap-2">
              <svg className="w-4 h-4 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              API key management with usage tracking
            </li>
            <li className="flex items-center gap-2">
              <svg className="w-4 h-4 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Multiple model support via Ollama
            </li>
          </ul>
        </div>
      </div>
    )
  },
  {
    id: 'authentication',
    title: 'Authentication',
    content: (
      <div className="space-y-6">
        <p>
          All API requests require authentication using an API key. You can provide the key 
          either in the Authorization header or as a query parameter.
        </p>

        <div className="space-y-4">
          <h4 className="font-semibold">Authorization Header (Recommended)</h4>
          <pre className="text-sm">
            <code>{`Authorization: Bearer YOUR_API_KEY`}</code>
          </pre>

          <h4 className="font-semibold">Query Parameter</h4>
          <pre className="text-sm">
            <code>{`?api_key=YOUR_API_KEY`}</code>
          </pre>
        </div>

        <div className="card border-warning bg-warning/5">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div>
              <h5 className="font-semibold">Keep your keys safe</h5>
              <p className="text-sm text-textMuted mt-1">
                Your API key is only shown once when created. Store it securely and never 
                share it in client-side code or public repositories.
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  },
  {
    id: 'chat-completions',
    title: 'Chat Completions',
    content: (
      <div className="space-y-6">
        <p>
          The chat completions endpoint is the primary way to interact with the AI models. 
          It accepts a list of messages and returns an AI-generated response.
        </p>

        <div className="space-y-4">
          <h4 className="font-semibold">Endpoint</h4>
          <pre className="text-sm">
            <code>POST /v1/chat/completions</code>
          </pre>

          <h4 className="font-semibold">Request Body</h4>
          <pre className="text-sm">
            <code>{`{
  "model": "qwen2.5:7b",
  "messages": [
    {"role": "system", "content": "You are a helpful assistant."},
    {"role": "user", "content": "Hello!"}
  ],
  "stream": false,
  "temperature": 0.7,
  "max_tokens": 4096
}`}</code>
          </pre>

          <h4 className="font-semibold">Response</h4>
          <pre className="text-sm">
            <code>{`{
  "id": "chatcmpl-abc123",
  "object": "chat.completion",
  "created": 1699012345,
  "model": "qwen2.5:7b",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "Hello! How can I help you today?"
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 15,
    "completion_tokens": 10,
    "total_tokens": 25
  }
}`}</code>
          </pre>
        </div>
      </div>
    )
  },
  {
    id: 'streaming',
    title: 'Streaming',
    content: (
      <div className="space-y-6">
        <p>
          Enable streaming to receive responses incrementally as they are generated, 
          providing a more interactive experience similar to ChatGPT.
        </p>

        <div className="space-y-4">
          <h4 className="font-semibold">Enable Streaming</h4>
          <pre className="text-sm">
            <code>{`{
  "model": "qwen2.5:7b",
  "messages": [...],
  "stream": true
}`}</code>
          </pre>

          <h4 className="font-semibold">Response Format (SSE)</h4>
          <pre className="text-sm">
            <code>{`data: {"id":"...","choices":[{"delta":{"content":"Hello"},"finish_reason":null}]}

data: {"id":"...","choices":[{"delta":{"content":"!"},"finish_reason":null}]}

data: {"id":"...","choices":[{"delta":{},"finish_reason":"stop"}]}

data: [DONE]`}</code>
          </pre>
        </div>
      </div>
    )
  },
  {
    id: 'examples',
    title: 'Code Examples',
    content: (
      <div className="space-y-6">
        <p>
          Here are examples of how to use the API with different languages and tools.
        </p>

        <div className="space-y-6">
          {/* Python */}
          <div>
            <h4 className="font-semibold mb-3">Python</h4>
            <pre className="text-sm">
              <code>{`from openai import OpenAI

client = OpenAI(
    base_url="http://localhost:8000/v1",
    api_key="YOUR_API_KEY"
)

response = client.chat.completions.create(
    model="qwen2.5:7b",
    messages=[
        {"role": "system", "content": "You are a helpful assistant."},
        {"role": "user", "content": "Explain quantum computing in simple terms"}
    ]
)

print(response.choices[0].message.content)`}</code>
            </pre>
          </div>

          {/* JavaScript */}
          <div>
            <h4 className="font-semibold mb-3">JavaScript / Node.js</h4>
            <pre className="text-sm">
              <code>{`import OpenAI from 'openai'

const client = new OpenAI({
  baseURL: 'http://localhost:8000/v1',
  apiKey: 'YOUR_API_KEY'
})

const response = await client.chat.completions.create({
  model: 'qwen2.5:7b',
  messages: [
    { role: 'system', content: 'You are a helpful assistant.' },
    { role: 'user', content: 'Write a short poem about coding' }
  ]
})

console.log(response.choices[0].message.content)`}</code>
            </pre>
          </div>

          {/* cURL */}
          <div>
            <h4 className="font-semibold mb-3">cURL</h4>
            <pre className="text-sm">
              <code>{`curl -X POST http://localhost:8000/v1/chat/completions \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -d '{
    "model": "qwen2.5:7b",
    "messages": [
      {"role": "system", "content": "You are a helpful assistant."},
      {"role": "user", "content": "What is 2+2?"}
    ],
    "temperature": 0.7
  }'`}</code>
            </pre>
          </div>

          {/* Python with streaming */}
          <div>
            <h4 className="font-semibold mb-3">Python with Streaming</h4>
            <pre className="text-sm">
              <code>{`from openai import OpenAI

client = OpenAI(
    base_url="http://localhost:8000/v1",
    api_key="YOUR_API_KEY"
)

stream = client.chat.completions.create(
    model="qwen2.5:7b",
    messages=[{"role": "user", "content": "Count to 5"}],
    stream=True
)

for chunk in stream:
    if chunk.choices[0].delta.content:
        print(chunk.choices[0].delta.content, end="", flush=True)`}</code>
            </pre>
          </div>
        </div>
      </div>
    )
  },
  {
    id: 'models',
    title: 'Available Models',
    content: (
      <div className="space-y-6">
        <p>
          The available models depend on what you have pulled with Ollama. 
          Here are some popular models you can use:
        </p>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="card">
            <h4 className="font-semibold">Qwen 2.5</h4>
            <p className="text-sm text-textMuted mt-1">Alibaba&apos;s latest language model</p>
            <pre className="text-xs mt-3 bg-surface p-2 rounded">
              <code>ollama pull qwen2.5:7b</code>
            </pre>
          </div>

          <div className="card">
            <h4 className="font-semibold">Mistral</h4>
            <p className="text-sm text-textMuted mt-1">Open-source model from Mistral AI</p>
            <pre className="text-xs mt-3 bg-surface p-2 rounded">
              <code>ollama pull mistral:7b</code>
            </pre>
          </div>

          <div className="card">
            <h4 className="font-semibold">Llama 3.1</h4>
            <p className="text-sm text-textMuted mt-1">Meta&apos;s open language model</p>
            <pre className="text-xs mt-3 bg-surface p-2 rounded">
              <code>ollama pull llama3.1:8b</code>
            </pre>
          </div>

          <div className="card">
            <h4 className="font-semibold">DeepSeek Coder</h4>
            <p className="text-sm text-textMuted mt-1">Specialized for code generation</p>
            <pre className="text-xs mt-3 bg-surface p-2 rounded">
              <code>ollama pull deepseek-coder:6.7b</code>
            </pre>
          </div>
        </div>

        <div className="card bg-surfaceLight">
          <h4 className="font-semibold mb-2">List Available Models</h4>
          <pre className="text-sm">
            <code>{`# Via API
curl http://localhost:8000/v1/models \\
  -H "Authorization: Bearer YOUR_API_KEY"

# Via Ollama CLI
ollama list`}</code>
          </pre>
        </div>
      </div>
    )
  },
  {
    id: 'rate-limits',
    title: 'Rate Limits',
    content: (
      <div className="space-y-6">
        <p>
          Rate limits are applied per API key to prevent abuse and ensure fair usage.
        </p>

        <div className="card">
          <h4 className="font-semibold mb-4">Default Limits</h4>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 font-medium">Endpoint</th>
                <th className="text-left py-2 font-medium">Requests</th>
                <th className="text-left py-2 font-medium">Window</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-border">
                <td className="py-2">Chat Completions</td>
                <td className="py-2">60</td>
                <td className="py-2">per minute</td>
              </tr>
              <tr className="border-b border-border">
                <td className="py-2">API Keys</td>
                <td className="py-2">10</td>
                <td className="py-2">per minute</td>
              </tr>
              <tr>
                <td className="py-2">Other Endpoints</td>
                <td className="py-2">120</td>
                <td className="py-2">per minute</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="card border-warning bg-warning/5">
          <h5 className="font-semibold mb-2">Rate Limit Headers</h5>
          <p className="text-sm text-textMuted">
            All responses include rate limit headers: <code>X-RateLimit-Limit</code>, 
            <code>X-RateLimit-Remaining</code>, and <code>X-RateLimit-Reset</code>.
          </p>
        </div>
      </div>
    )
  },
  {
    id: 'errors',
    title: 'Error Handling',
    content: (
      <div className="space-y-6">
        <p>
          The API uses standard HTTP status codes and returns errors in a consistent format.
        </p>

        <div className="space-y-4">
          <h4 className="font-semibold">Error Response Format</h4>
          <pre className="text-sm">
            <code>{`{
  "error": {
    "message": "Invalid API key",
    "type": "invalid_request_error",
    "code": 401
  }
}`}</code>
          </pre>

          <h4 className="font-semibold">Common Error Codes</h4>
          <div className="card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 font-medium">Code</th>
                  <th className="text-left py-2 font-medium">Meaning</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border">
                  <td className="py-2"><code>401</code></td>
                  <td className="py-2">Invalid or missing API key</td>
                </tr>
                <tr className="border-b border-border">
                  <td className="py-2"><code>429</code></td>
                  <td className="py-2">Rate limit exceeded</td>
                </tr>
                <tr className="border-b border-border">
                  <td className="py-2"><code>500</code></td>
                  <td className="py-2">Internal server error</td>
                </tr>
                <tr>
                  <td className="py-2"><code>503</code></td>
                  <td className="py-2">Service unavailable (Ollama not connected)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    )
  },
];

export default function DocsPage() {
  const [activeSection, setActiveSection] = useState('introduction');

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    const element = document.getElementById(`section-${id}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">API Documentation</h1>
        <p className="text-textMuted">Complete reference for the LocalAI Nexus API</p>
      </div>

      <div className="flex gap-8">
        {/* Sidebar Navigation */}
        <aside className="w-64 flex-shrink-0">
          <nav className="sticky top-8 space-y-1">
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => scrollToSection(section.id)}
                className={`w-full text-left px-4 py-2 rounded-lg text-sm transition-colors ${
                  activeSection === section.id
                    ? 'bg-primary/10 text-primary'
                    : 'text-textMuted hover:text-text hover:bg-surface'
                }`}
              >
                {section.title}
              </button>
            ))}
          </nav>
        </aside>

        {/* Content */}
        <main className="flex-1 min-w-0">
          <div className="space-y-12">
            {sections.map((section) => (
              <div
                key={section.id}
                id={`section-${section.id}`}
                className="scroll-mt-8"
              >
                <h2 className="text-2xl font-bold mb-6">{section.title}</h2>
                {section.content}
              </div>
            ))}
          </div>

          {/* Footer Navigation */}
          <div className="mt-12 pt-8 border-t border-border flex justify-between">
            <a href="/playground" className="text-primary hover:underline">
              ← Try in Playground
            </a>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
              GitHub →
            </a>
          </div>
        </main>
      </div>
    </div>
  );
}
