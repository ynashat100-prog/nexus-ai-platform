'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { SystemStatus } from '@/lib/types';

export default function HomePage() {
  const [status, setStatus] = useState<SystemStatus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkStatus();
    const interval = setInterval(checkStatus, 10000);
    return () => clearInterval(interval);
  }, []);

  const checkStatus = async () => {
    try {
      const systemStatus = await api.getSystemStatus();
      setStatus(systemStatus);
    } catch (error) {
      setStatus(null);
    } finally {
      setLoading(false);
    }
  };

  const features = [
    {
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      ),
      title: 'Private & Secure',
      description: 'Run AI models locally. Your data never leaves your infrastructure.'
    },
    {
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
      title: 'Lightning Fast',
      description: 'Local inference means minimal latency. No API rate limits.'
    },
    {
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
        </svg>
      ),
      title: 'OpenAI Compatible',
      description: 'Drop-in replacement for OpenAI API. Switch with one line change.'
    },
    {
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      ),
      title: 'Multiple Models',
      description: 'Support for Qwen, Mistral, DeepSeek, Llama, and more via Ollama.'
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/20 rounded-full blur-3xl" />
          <div className="absolute top-60 -left-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-6 py-32 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-surface border border-border rounded-full text-sm text-textMuted mb-8">
            <span className={`w-2 h-2 rounded-full ${status?.ollama_connected ? 'bg-success animate-pulse' : 'bg-warning'}`} />
            {loading ? 'Checking status...' : status?.ollama_connected ? 'Ollama Connected' : 'Waiting for Ollama...'}
          </div>

          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-text via-text to-textMuted bg-clip-text text-transparent">
            LocalAI Nexus
          </h1>

          <p className="text-xl text-textMuted max-w-2xl mx-auto mb-10">
            A complete AI chat platform with OpenAI-compatible API. 
            Run powerful language models locally with full API key management and usage tracking.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/dashboard" className="btn btn-primary px-8 py-3 text-lg">
              Get Started
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
            <Link href="/playground" className="btn btn-secondary px-8 py-3 text-lg">
              Try Playground
            </Link>
          </div>

          {/* Quick Stats */}
          {status && (
            <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto">
              <div className="card text-center">
                <div className="text-3xl font-bold text-primary">{status.model_count}</div>
                <div className="text-sm text-textMuted mt-1">Models Available</div>
              </div>
              <div className="card text-center">
                <div className="text-3xl font-bold text-primary">∞</div>
                <div className="text-sm text-textMuted mt-1">Requests/Day</div>
              </div>
              <div className="card text-center">
                <div className="text-3xl font-bold text-primary">0ms</div>
                <div className="text-sm text-textMuted mt-1">Network Latency</div>
              </div>
              <div className="card text-center">
                <div className="text-3xl font-bold text-primary">100%</div>
                <div className="text-sm text-textMuted mt-1">Private</div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 border-t border-border">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-16">Why LocalAI Nexus?</h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="card hover:border-primary/50 transition-colors group">
                <div className="w-14 h-14 bg-surfaceLight rounded-xl flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-textMuted">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Code Example Section */}
      <section className="py-24 border-t border-border">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl font-bold mb-6">Drop-in OpenAI Replacement</h2>
              <p className="text-textMuted text-lg mb-8">
                Already using the OpenAI API? Just change the base URL and API key. 
                Your existing code works with local models.
              </p>

              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 bg-surface rounded-lg border border-border">
                  <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center font-bold text-white">
                    Py
                  </div>
                  <div>
                    <div className="font-medium">Python SDK</div>
                    <div className="text-sm text-textMuted">Compatible with OpenAI Python</div>
                  </div>
                </div>

                <div className="flex items-center gap-4 p-4 bg-surface rounded-lg border border-border">
                  <div className="w-10 h-10 bg-yellow-500 rounded-lg flex items-center justify-center font-bold text-black">
                    JS
                  </div>
                  <div>
                    <div className="font-medium">JavaScript SDK</div>
                    <div className="text-sm text-textMuted">Works with Node.js SDK</div>
                  </div>
                </div>

                <div className="flex items-center gap-4 p-4 bg-surface rounded-lg border border-border">
                  <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center font-bold text-white">
                    cURL
                  </div>
                  <div>
                    <div className="font-medium">cURL</div>
                    <div className="text-sm text-textMuted">Direct HTTP requests</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm text-textMuted">Python Example</span>
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                </div>
              </div>
              <pre className="text-sm overflow-x-auto">
                <code>{`from openai import OpenAI

client = OpenAI(
    base_url="http://localhost:8000/v1",
    api_key="YOUR_API_KEY"
)

response = client.chat.completions.create(
    model="qwen2.5:7b",
    messages=[
        {"role": "system", "content": "You are helpful"},
        {"role": "user", "content": "Hello!"}
    ]
)

print(response.choices[0].message.content)
# "Hello! How can I help you today?"`}</code>
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 border-t border-border">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold mb-6">Ready to Get Started?</h2>
          <p className="text-textMuted text-lg mb-8">
            Install Ollama, pull your favorite model, and start building with LocalAI Nexus today.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/dashboard" className="btn btn-primary px-8 py-3">
              Open Dashboard
            </Link>
            <Link href="/docs" className="btn btn-secondary px-8 py-3">
              Read Documentation
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-border">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <span className="font-semibold">LocalAI Nexus</span>
            </div>

            <div className="flex items-center gap-8 text-sm text-textMuted">
              <Link href="/dashboard" className="hover:text-text transition-colors">Dashboard</Link>
              <Link href="/playground" className="hover:text-text transition-colors">Playground</Link>
              <Link href="/docs" className="hover:text-text transition-colors">Docs</Link>
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="hover:text-text transition-colors">
                GitHub
              </a>
            </div>

            <div className="text-sm text-textMuted">
              Powered by Ollama
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
