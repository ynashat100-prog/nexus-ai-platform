'use client';

import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { APIKeyListItem, UsageStats, ModelInfo, SystemStatus } from '@/lib/types';
import { format } from 'date-fns';

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'keys' | 'settings'>('overview');
  const [apiKeys, setApiKeys] = useState<APIKeyListItem[]>([]);
  const [usageStats, setUsageStats] = useState<UsageStats | null>(null);
  const [models, setModels] = useState<ModelInfo[]>([]);
  const [systemStatus, setSystemStatus] = useState<SystemStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [newKeyName, setNewKeyName] = useState('');
  const [creatingKey, setCreatingKey] = useState(false);
  const [showNewKey, setShowNewKey] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // Check for API key
      const storedKey = localStorage.getItem('nexus_api_key');
      if (!storedKey) {
        setLoading(false);
        return;
      }

      api.setApiKey(storedKey);

      const [statusData, keysData, usageData, modelsData] = await Promise.all([
        api.getSystemStatus(),
        api.listApiKeys(),
        api.getUsageStats(7),
        api.listModels(),
      ]);

      setSystemStatus(statusData);
      setApiKeys(keysData.keys);
      setUsageStats(usageData);
      setModels(modelsData);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const createKey = async () => {
    if (!newKeyName.trim()) return;

    setCreatingKey(true);
    try {
      const newKey = await api.createApiKey(newKeyName);
      setShowNewKey(newKey.key);
      setNewKeyName('');
      loadData();
    } catch (error) {
      console.error('Failed to create key:', error);
    } finally {
      setCreatingKey(false);
    }
  };

  const revokeKey = async (keyId: string) => {
    if (!confirm('Are you sure you want to revoke this API key? This action cannot be undone.')) {
      return;
    }

    try {
      await api.revokeApiKey(keyId);
      loadData();
    } catch (error) {
      console.error('Failed to revoke key:', error);
    }
  };

  const copyKey = (key: string) => {
    navigator.clipboard.writeText(key);
    alert('API key copied to clipboard!');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-textMuted">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const storedKey = localStorage.getItem('nexus_api_key');
  if (!storedKey) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="card text-center py-16">
          <div className="w-16 h-16 bg-surfaceLight rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-textMuted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold mb-4">API Key Required</h2>
          <p className="text-textMuted mb-8">
            You need an API key to access the dashboard. Create one using the API or check your existing keys.
          </p>
          <div className="card bg-surfaceLight max-w-md mx-auto">
            <h3 className="font-semibold mb-4">Quick Start with cURL</h3>
            <pre className="text-sm text-left">
              <code>{`# Generate your first API key
curl -X POST http://localhost:8000/api/keys \\
  -H "Authorization: Bearer YOUR_EXISTING_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"name": "my-first-key"}'

# Or use the playground to create keys`}</code>
            </pre>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
        <p className="text-textMuted">Manage your API keys and monitor usage</p>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="card">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${systemStatus?.ollama_connected ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'}`}>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <div className="text-sm text-textMuted">Ollama Status</div>
              <div className="font-semibold">{systemStatus?.ollama_connected ? 'Connected' : 'Disconnected'}</div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-primary/10 text-primary">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <div>
              <div className="text-sm text-textMuted">Models</div>
              <div className="font-semibold">{models.length} Available</div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-primary/10 text-primary">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
              </svg>
            </div>
            <div>
              <div className="text-sm text-textMuted">API Keys</div>
              <div className="font-semibold">{apiKeys.length} Active</div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-primary/10 text-primary">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div>
              <div className="text-sm text-textMuted">7-Day Requests</div>
              <div className="font-semibold">{usageStats?.total_requests || 0}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-border mb-6">
        {['overview', 'keys', 'settings'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`px-6 py-3 text-sm font-medium capitalize transition-colors ${
              activeTab === tab
                ? 'text-primary border-b-2 border-primary -mb-px'
                : 'text-textMuted hover:text-text'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Quick Actions */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button
                onClick={() => setActiveTab('keys')}
                className="w-full flex items-center justify-between p-4 bg-surface rounded-lg border border-border hover:border-primary/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                  </div>
                  <div className="text-left">
                    <div className="font-medium">Generate API Key</div>
                    <div className="text-sm text-textMuted">Create a new key for your app</div>
                  </div>
                </div>
                <svg className="w-5 h-5 text-textMuted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>

              <a
                href="/playground"
                className="w-full flex items-center justify-between p-4 bg-surface rounded-lg border border-border hover:border-primary/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-success/10 rounded-lg flex items-center justify-center text-success">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                    </svg>
                  </div>
                  <div className="text-left">
                    <div className="font-medium">Open Playground</div>
                    <div className="text-sm text-textMuted">Test your models interactively</div>
                  </div>
                </div>
                <svg className="w-5 h-5 text-textMuted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </a>

              <a
                href="/docs"
                className="w-full flex items-center justify-between p-4 bg-surface rounded-lg border border-border hover:border-primary/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-warning/10 rounded-lg flex items-center justify-center text-warning">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div className="text-left">
                    <div className="font-medium">View Documentation</div>
                    <div className="text-sm text-textMuted">API reference and examples</div>
                  </div>
                </div>
                <svg className="w-5 h-5 text-textMuted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </a>
            </div>
          </div>

          {/* Available Models */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Available Models</h3>
            {models.length > 0 ? (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {models.map((model) => (
                  <div
                    key={model.id}
                    className="flex items-center justify-between p-3 bg-surface rounded-lg border border-border"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center text-primary text-sm font-mono">
                        {model.id.split(':')[0]?.charAt(0).toUpperCase() || 'M'}
                      </div>
                      <div>
                        <div className="font-medium text-sm">{model.id}</div>
                        <div className="text-xs text-textMuted">{model.owned_by}</div>
                      </div>
                    </div>
                    <span className="badge badge-success">Available</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-textMuted">
                <p>No models available</p>
                <p className="text-sm mt-2">Pull a model using Ollama CLI</p>
                <pre className="mt-4 text-xs bg-surface p-3 rounded-lg">
                  <code>ollama pull qwen2.5:7b</code>
                </pre>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'keys' && (
        <div className="space-y-6">
          {/* Create New Key */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Generate New API Key</h3>
            <div className="flex gap-4">
              <input
                type="text"
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
                placeholder="Key name (e.g., my-app-production)"
                className="input flex-1"
                onKeyDown={(e) => e.key === 'Enter' && createKey()}
              />
              <button
                onClick={createKey}
                disabled={creatingKey || !newKeyName.trim()}
                className="btn btn-primary"
              >
                {creatingKey ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Generate Key
                  </>
                )}
              </button>
            </div>

            {showNewKey && (
              <div className="mt-4 p-4 bg-success/10 border border-success/20 rounded-lg">
                <div className="flex items-center gap-2 text-success mb-2">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="font-medium">API Key Created!</span>
                </div>
                <p className="text-sm text-textMuted mb-3">
                  Copy this key now. You won&apos;t be able to see it again.
                </p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={showNewKey}
                    readOnly
                    className="input flex-1 font-mono text-sm"
                  />
                  <button
                    onClick={() => copyKey(showNewKey)}
                    className="btn btn-secondary"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    Copy
                  </button>
                  <button
                    onClick={() => setShowNewKey(null)}
                    className="btn btn-secondary"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* API Keys List */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Your API Keys</h3>
            {apiKeys.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-sm text-textMuted border-b border-border">
                      <th className="pb-3 font-medium">Name</th>
                      <th className="pb-3 font-medium">Key Prefix</th>
                      <th className="pb-3 font-medium">Created</th>
                      <th className="pb-3 font-medium">Requests</th>
                      <th className="pb-3 font-medium">Status</th>
                      <th className="pb-3 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {apiKeys.map((key) => (
                      <tr key={key.id} className="border-b border-border last:border-0">
                        <td className="py-4">
                          <div className="font-medium">{key.name}</div>
                        </td>
                        <td className="py-4">
                          <code className="text-sm bg-surface px-2 py-1 rounded">{key.prefix}...</code>
                        </td>
                        <td className="py-4 text-sm text-textMuted">
                          {format(new Date(key.created_at), 'MMM d, yyyy')}
                        </td>
                        <td className="py-4 text-sm">{key.request_count}</td>
                        <td className="py-4">
                          <span className={`badge ${key.is_active ? 'badge-success' : 'badge-error'}`}>
                            {key.is_active ? 'Active' : 'Revoked'}
                          </span>
                        </td>
                        <td className="py-4">
                          {key.is_active && (
                            <button
                              onClick={() => revokeKey(key.id)}
                              className="text-error hover:text-red-400 text-sm transition-colors"
                            >
                              Revoke
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8 text-textMuted">
                <p>No API keys yet</p>
                <p className="text-sm mt-2">Generate your first key above</p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="max-w-2xl">
          <div className="card">
            <h3 className="text-lg font-semibold mb-6">Configuration</h3>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">API Base URL</label>
                <input
                  type="text"
                  value={process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}
                  readOnly
                  className="input"
                />
                <p className="text-xs text-textMuted mt-2">
                  Change this by setting NEXT_PUBLIC_API_URL in your environment
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Your API Key</label>
                <div className="flex gap-2">
                  <input
                    type="password"
                    value={storedKey || ''}
                    readOnly
                    className="input flex-1"
                  />
                  <button
                    onClick={() => {
                      localStorage.removeItem('nexus_api_key');
                      window.location.reload();
                    }}
                    className="btn btn-danger"
                  >
                    Clear Key
                  </button>
                </div>
              </div>

              <div className="pt-6 border-t border-border">
                <h4 className="font-medium mb-4">Danger Zone</h4>
                <button
                  className="btn btn-danger"
                  onClick={() => {
                    if (confirm('This will clear your API key and reload the page. Continue?')) {
                      localStorage.removeItem('nexus_api_key');
                      window.location.reload();
                    }
                  }}
                >
                  Sign Out
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
