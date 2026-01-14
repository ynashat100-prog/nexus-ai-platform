"""
Authentication and authorization for LocalAI Nexus Chat Platform.
"""
import hashlib
import re
from typing import Optional
from fastapi import HTTPException, Security, Request, Depends
from fastapi.security import APIKeyHeader, APIKeyQuery
from starlette.status import HTTP_401_UNAUTHORIZED, HTTP_403_FORBIDDEN

from config import get_settings
from database import get_database

settings = get_settings()

# API Key header and query parameter security
api_key_header = APIKeyHeader(name="Authorization", auto_error=False)
api_key_query = APIKeyQuery(name="api_key", auto_error=False)


class AuthenticationError(HTTPException):
    """Authentication error exception."""
    
    def __init__(self, detail: str = "Invalid or missing API key"):
        super().__init__(
            status_code=HTTP_401_UNAUTHORIZED,
            detail=detail,
            headers={"WWW-Authenticate": "Bearer"}
        )


class RateLimitError(HTTPException):
    """Rate limit exceeded exception."""
    
    def __init__(self, detail: str = "Rate limit exceeded. Please try again later."):
        super().__init__(
            status_code=429,
            detail=detail,
            headers={"Retry-After": "60"}
        )


def extract_api_key_from_header(authorization: Optional[str]) -> Optional[str]:
    """Extract API key from Authorization header."""
    if not authorization:
        return None
    
    # Support both "Bearer sk-..." and just "sk-..." formats
    if authorization.startswith("Bearer "):
        return authorization[7:].strip()
    elif authorization.startswith("sk-") or authorization.startswith(settings.api_key_prefix):
        return authorization.strip()
    
    return None


def validate_api_key_format(key: str) -> bool:
    """Validate API key format."""
    if not key:
        return False
    
    # Check minimum length and prefix
    if len(key) < settings.api_key_length + len(settings.api_key_prefix):
        return False
    
    # Key should only contain alphanumeric characters and underscores
    return bool(re.match(r'^[a-zA-Z0-9_-]+$', key))


def hash_api_key(key: str) -> str:
    """Hash an API key for secure storage."""
    return hashlib.sha256(key.encode()).hexdigest()


async def get_api_key(
    api_key_header: Optional[str] = Security(api_key_header),
    api_key_query: Optional[str] = Security(api_key_query),
) -> str:
    """
    Dependency for extracting and validating API key from request.
    
    Supports both header and query parameter formats:
    - Header: Authorization: Bearer sk_xxx
    - Query: ?api_key=sk_xxx
    """
    # Try header first
    if api_key_header:
        key = extract_api_key_from_header(api_key_header)
        if key:
            return key
    
    # Try query parameter
    if api_key_query:
        if validate_api_key_format(api_key_query):
            return api_key_query
    
    raise AuthenticationError(
        detail="Invalid or missing API key. "
               "Provide key in Authorization header or api_key query parameter."
    )


async def verify_api_key(key: str) -> dict:
    """
    Verify API key and return key information.
    
    Args:
        key: The API key to verify
        
    Returns:
        Dictionary with key information
        
    Raises:
        AuthenticationError: If key is invalid or inactive
    """
    # Validate format
    if not validate_api_key_format(key):
        raise AuthenticationError(detail="Invalid API key format")
    
    # Hash and lookup
    key_hash = hash_api_key(key)
    db = get_database()
    
    key_info = db.get_api_key_by_hash(key_hash)
    
    if not key_info:
        raise AuthenticationError(detail="Invalid API key")
    
    if not key_info.get("is_active", True):
        raise AuthenticationError(detail="API key has been revoked")
    
    return key_info


async def get_authenticated_key(
    api_key: str = Depends(get_api_key)
) -> dict:
    """
    Dependency for getting authenticated API key information.
    
    This combines key extraction and verification.
    """
    return await verify_api_key(api_key)


class RateLimiter:
    """Simple in-memory rate limiter."""
    
    def __init__(self, requests_per_minute: int = 60):
        """
        Initialize rate limiter.
        
        Args:
            requests_per_minute: Maximum requests allowed per minute
        """
        self.requests_per_minute = requests_per_minute
        self.requests: dict = {}  # key_id -> list of timestamps
    
    def _get_key_requests(self, key_id: str) -> list:
        """Get recent request timestamps for a key."""
        import time
        now = time.time()
        window = 60  # 1 minute window
        
        if key_id not in self.requests:
            self.requests[key_id] = []
        
        # Filter to only include requests within the window
        self.requests[key_id] = [
            ts for ts in self.requests[key_id]
            if now - ts < window
        ]
        
        return self.requests[key_id]
    
    def check_rate_limit(self, key_id: str) -> tuple:
        """
        Check if request is within rate limit.
        
        Args:
            key_id: The API key ID to check
            
        Returns:
            Tuple of (is_allowed, remaining, reset_time)
        """
        import time
        now = time.time()
        requests = self._get_key_requests(key_id)
        
        if len(requests) >= self.requests_per_minute:
            # Calculate reset time
            oldest = min(requests)
            reset_time = int(oldest + 60 - now)
            return False, 0, reset_time
        
        # Add current request
        requests.append(now)
        
        remaining = self.requests_per_minute - len(requests)
        reset_time = 60
        
        return True, remaining, reset_time
    
    def get_rate_limit_headers(self, key_id: str) -> dict:
        """
        Get rate limit headers for a request.
        
        Args:
            key_id: The API key ID
            
        Returns:
            Dictionary of rate limit headers
        """
        is_allowed, remaining, reset_time = self.check_rate_limit(key_id)
        
        return {
            "X-RateLimit-Limit": str(self.requests_per_minute),
            "X-RateLimit-Remaining": str(remaining),
            "X-RateLimit-Reset": str(reset_time)
        }
    
    def cleanup(self):
        """Clean up old entries."""
        import time
        now = time.time()
        window = 120  # 2 minute cleanup window
        
        for key_id in list(self.requests.keys()):
            self.requests[key_id] = [
                ts for ts in self.requests[key_id]
                if now - ts < window
            ]
            
            if not self.requests[key_id]:
                del self.requests[key_id]


# Global rate limiter instance
rate_limiter = RateLimiter(requests_per_minute=settings.rate_limit_requests)


async def check_rate_limit(key_info: dict) -> None:
    """
    Check rate limit for an API key.
    
    Args:
        key_info: The authenticated key information
        
    Raises:
        RateLimitError: If rate limit is exceeded
    """
    key_id = key_info.get("id")
    if not key_id:
        return
    
    is_allowed, remaining, reset_time = rate_limiter.check_rate_limit(key_id)
    
    if not is_allowed:
        raise RateLimitError(
            detail=f"Rate limit exceeded. Try again in {reset_time} seconds."
        )
