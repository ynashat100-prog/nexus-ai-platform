"""
Database operations for LocalAI Nexus Chat Platform.
Uses SQLite for simplicity and portability.
"""
import sqlite3
import json
from datetime import datetime, timedelta
from typing import Optional, List, Dict, Any
from contextlib import contextmanager
import hashlib
import secrets
import logging

from config import get_settings, ensure_database_dir

logger = logging.getLogger(__name__)

# Get settings
settings = get_settings()


class Database:
    """SQLite database manager for the chat platform."""
    
    def __init__(self, db_path: str = None):
        """Initialize database connection."""
        self.db_path = db_path or settings.database_path
        ensure_database_dir()
        self._init_database()
    
    @contextmanager
    def get_connection(self):
        """Context manager for database connections."""
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        try:
            yield conn
            conn.commit()
        except Exception as e:
            conn.rollback()
            logger.error(f"Database error: {e}")
            raise
        finally:
            conn.close()
    
    def _init_database(self):
        """Initialize database tables."""
        with self.get_connection() as conn:
            cursor = conn.cursor()
            
            # Create API keys table
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS api_keys (
                    id TEXT PRIMARY KEY,
                    name TEXT NOT NULL,
                    key_hash TEXT NOT NULL UNIQUE,
                    prefix TEXT NOT NULL,
                    is_active BOOLEAN DEFAULT 1,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    last_used_at TIMESTAMP,
                    request_count INTEGER DEFAULT 0
                )
            ''')
            
            # Create usage logs table
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS usage_logs (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    key_id TEXT NOT NULL,
                    model_used TEXT NOT NULL,
                    prompt_tokens INTEGER DEFAULT 0,
                    response_tokens INTEGER DEFAULT 0,
                    response_time_ms INTEGER DEFAULT 0,
                    status_code INTEGER DEFAULT 200,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (key_id) REFERENCES api_keys(id)
                )
            ''')
            
            # Create conversations table for chat history
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS conversations (
                    id TEXT PRIMARY KEY,
                    key_id TEXT NOT NULL,
                    model TEXT NOT NULL,
                    title TEXT,
                    message_count INTEGER DEFAULT 0,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (key_id) REFERENCES api_keys(id)
                )
            ''')
            
            # Create messages table
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS messages (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    conversation_id TEXT NOT NULL,
                    role TEXT NOT NULL,
                    content TEXT NOT NULL,
                    tokens INTEGER DEFAULT 0,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (conversation_id) REFERENCES conversations(id)
                )
            ''')
            
            # Create index for faster queries
            cursor.execute('''
                CREATE INDEX IF NOT EXISTS idx_usage_logs_key_id 
                ON usage_logs(key_id)
            ''')
            cursor.execute('''
                CREATE INDEX IF NOT EXISTS idx_usage_logs_created_at 
                ON usage_logs(created_at)
            ''')
            
            logger.info("Database initialized successfully")
    
    # ============ API Key Operations ============
    
    def create_api_key(self, name: str) -> Dict[str, Any]:
        """Create a new API key."""
        key_id = secrets.token_hex(16)
        raw_key = f"{settings.api_key_prefix}{secrets.token_hex(settings.api_key_length)}"
        key_hash = hashlib.sha256(raw_key.encode()).hexdigest()
        prefix = raw_key[:12]  # Show first 12 characters
        
        with self.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute(
                '''INSERT INTO api_keys (id, name, key_hash, prefix) 
                   VALUES (?, ?, ?, ?)''',
                (key_id, name, key_hash, prefix)
            )
            
            return {
                "id": key_id,
                "name": name,
                "key": raw_key,  # Only shown once
                "prefix": prefix,
                "created_at": datetime.now().isoformat()
            }
    
    def get_api_keys(self, include_inactive: bool = False) -> List[Dict[str, Any]]:
        """Get all API keys."""
        with self.get_connection() as conn:
            cursor = conn.cursor()
            query = '''
                SELECT id, name, prefix, is_active, created_at, 
                       last_used_at, request_count
                FROM api_keys
            '''
            if not include_inactive:
                query += ' WHERE is_active = 1'
            query += ' ORDER BY created_at DESC'
            
            cursor.execute(query)
            return [dict(row) for row in cursor.fetchall()]
    
    def get_api_key_by_hash(self, key_hash: str) -> Optional[Dict[str, Any]]:
        """Get API key details by its hash."""
        with self.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute(
                '''SELECT id, name, prefix, is_active, created_at, 
                          last_used_at, request_count
                   FROM api_keys WHERE key_hash = ? AND is_active = 1''',
                (key_hash,)
            )
            row = cursor.fetchone()
            return dict(row) if row else None
    
    def deactivate_api_key(self, key_id: str) -> bool:
        """Deactivate an API key."""
        with self.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute(
                'UPDATE api_keys SET is_active = 0 WHERE id = ?',
                (key_id,)
            )
            return cursor.rowcount > 0
    
    def update_key_usage(self, key_id: str):
        """Update the last used time and request count for a key."""
        with self.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute(
                '''UPDATE api_keys 
                   SET last_used_at = ?, request_count = request_count + 1 
                   WHERE id = ?''',
                (datetime.now().isoformat(), key_id)
            )
    
    # ============ Usage Logging ============
    
    def log_usage(self, key_id: str, model: str, prompt_tokens: int = 0,
                  response_tokens: int = 0, response_time_ms: int = 0,
                  status_code: int = 200):
        """Log an API usage event."""
        with self.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute(
                '''INSERT INTO usage_logs 
                   (key_id, model_used, prompt_tokens, response_tokens, 
                    response_time_ms, status_code)
                   VALUES (?, ?, ?, ?, ?, ?)''',
                (key_id, model, prompt_tokens, response_tokens, 
                 response_time_ms, status_code)
            )
    
    def get_usage_stats(self, key_id: str = None, days: int = 7) -> Dict[str, Any]:
        """Get usage statistics."""
        with self.get_connection() as conn:
            cursor = conn.cursor()
            
            # Base query
            base_where = "WHERE created_at >= ?"
            params = [(datetime.now() - timedelta(days=days)).isoformat()]
            
            if key_id:
                base_where += " AND key_id = ?"
                params.append(key_id)
            
            # Total requests
            cursor.execute(
                f'SELECT COUNT(*) as total FROM usage_logs {base_where}',
                params
            )
            total_requests = cursor.fetchone()[0]
            
            # Requests by model
            cursor.execute(
                f'''SELECT model_used, COUNT(*) as count 
                    FROM usage_logs {base_where}
                    GROUP BY model_used
                    ORDER BY count DESC''',
                params
            )
            requests_by_model = {row[0]: row[1] for row in cursor.fetchall()}
            
            # Requests by day
            cursor.execute(
                f'''SELECT DATE(created_at) as date, COUNT(*) as count 
                    FROM usage_logs {base_where}
                    GROUP BY DATE(created_at)
                    ORDER BY date''',
                params
            )
            requests_by_day = [{row[0]: row[1]} for row in cursor.fetchall()]
            
            # Average response time
            cursor.execute(
                f'''SELECT AVG(response_time_ms) as avg_time 
                    FROM usage_logs {base_where}''',
                params
            )
            avg_response_time = cursor.fetchone()[0] or 0
            
            return {
                "total_requests": total_requests,
                "requests_by_model": requests_by_model,
                "requests_by_day": requests_by_day,
                "average_response_time_ms": round(avg_response_time, 2)
            }
    
    # ============ Conversation Operations ============
    
    def create_conversation(self, key_id: str, model: str, 
                            title: str = None) -> str:
        """Create a new conversation."""
        conv_id = secrets.token_hex(16)
        with self.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute(
                '''INSERT INTO conversations (id, key_id, model, title)
                   VALUES (?, ?, ?, ?)''',
                (conv_id, key_id, model, title or "New Conversation")
            )
            return conv_id
    
    def get_conversations(self, key_id: str, limit: int = 50) -> List[Dict[str, Any]]:
        """Get conversations for a key."""
        with self.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute(
                '''SELECT id, model, title, message_count, created_at, updated_at
                   FROM conversations 
                   WHERE key_id = ?
                   ORDER BY updated_at DESC
                   LIMIT ?''',
                (key_id, limit)
            )
            return [dict(row) for row in cursor.fetchall()]
    
    def add_message(self, conversation_id: str, role: str, content: str,
                    tokens: int = 0):
        """Add a message to a conversation."""
        with self.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute(
                '''INSERT INTO messages (conversation_id, role, content, tokens)
                   VALUES (?, ?, ?, ?)''',
                (conversation_id, role, content, tokens)
            )
            
            # Update conversation
            cursor.execute(
                '''UPDATE conversations 
                   SET message_count = message_count + 1,
                       updated_at = ?
                   WHERE id = ?''',
                (datetime.now().isoformat(), conversation_id)
            )
    
    def get_conversation_messages(self, conversation_id: str) -> List[Dict[str, Any]]:
        """Get all messages in a conversation."""
        with self.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute(
                '''SELECT role, content, created_at
                   FROM messages
                   WHERE conversation_id = ?
                   ORDER BY created_at''',
                (conversation_id,)
            )
            return [dict(row) for row in cursor.fetchall()]
    
    def delete_conversation(self, conversation_id: str) -> bool:
        """Delete a conversation and its messages."""
        with self.get_connection() as conn:
            cursor = conn.cursor()
            # Delete messages first
            cursor.execute('DELETE FROM messages WHERE conversation_id = ?',
                          (conversation_id,))
            # Delete conversation
            cursor.execute('DELETE FROM conversations WHERE id = ?',
                          (conversation_id,))
            return cursor.rowcount > 0
    
    # ============ Utility Operations ============
    
    def cleanup_old_logs(self, days: int = 30):
        """Remove usage logs older than specified days."""
        with self.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute(
                'DELETE FROM usage_logs WHERE created_at < ?',
                ((datetime.now() - timedelta(days=days)).isoformat(),)
            )
            deleted_count = cursor.rowcount
            logger.info(f"Cleaned up {deleted_count} old usage logs")
            return deleted_count
    
    def get_ollama_status(self) -> Dict[str, Any]:
        """Check Ollama connection and available models."""
        import requests
        try:
            # Check if Ollama is running
            response = requests.get(f"{settings.ollama_base_url}/api/version", 
                                   timeout=5)
            if response.status_code == 200:
                version = response.json().get("version", "unknown")
                
                # Get available models
                models_response = requests.get(
                    f"{settings.ollama_base_url}/api/tags", timeout=5)
                if models_response.status_code == 200:
                    models = models_response.json().get("models", [])
                    model_list = [m["name"] for m in models]
                else:
                    model_list = []
                
                return {
                    "connected": True,
                    "version": version,
                    "models": model_list,
                    "model_count": len(model_list)
                }
            else:
                return {"connected": False, "error": "Ollama not responding"}
        except Exception as e:
            return {"connected": False, "error": str(e)}


# Global database instance
_db_instance: Optional[Database] = None


def get_database() -> Database:
    """Get the global database instance."""
    global _db_instance
    if _db_instance is None:
        _db_instance = Database()
    return _db_instance
