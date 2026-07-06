import hmac
import hashlib
import json as _json
from urllib.parse import urlparse
import httpx
from app.config import settings

# Companies whose data can be written back to the Upfluence API.
# Add IDs here as the feature is validated on more accounts.
API_WRITABLE_COMPANY_IDS: set[int] = {122288}


class UpfluenceClient:
    def __init__(self):
        self._base_path = urlparse(settings.upfluence_api_url).path  # /api/v1/internal
        self._client = httpx.AsyncClient(
            base_url=settings.upfluence_api_url,
            timeout=60.0,
        )

    def _digest_path(self, path: str) -> str:
        """GET: HMAC over the full path (no query string)."""
        clean_path = urlparse(path).path
        full_path = self._base_path.rstrip("/") + "/" + clean_path.lstrip("/")
        return hmac.new(
            settings.upfluence_hmac_secret.encode(),
            full_path.encode(),
            hashlib.sha256,
        ).hexdigest()

    def _digest_body(self, body: bytes) -> str:
        """POST/PUT: HMAC over the serialised request body."""
        return hmac.new(
            settings.upfluence_hmac_secret.encode(),
            body,
            hashlib.sha256,
        ).hexdigest()

    async def get(self, path: str, params: dict | None = None) -> dict | list:
        headers = {"X-Upfluence-Digest": self._digest_path(path)}
        response = await self._client.get(path, headers=headers, params=params)
        response.raise_for_status()
        return response.json()

    async def put(self, path: str, data: dict) -> dict | list:
        """Write a company update to the Upfluence API."""
        body = _json.dumps(data, separators=(",", ":")).encode()
        headers = {
            "X-Upfluence-Digest": self._digest_body(body),
            "Content-Type": "application/json",
        }
        response = await self._client.put(path, headers=headers, content=body)
        response.raise_for_status()
        return response.json()

    async def post(self, path: str, data: dict) -> dict | list:
        """POST to the Upfluence API."""
        body = _json.dumps(data, separators=(",", ":")).encode()
        headers = {
            "X-Upfluence-Digest": self._digest_body(body),
            "Content-Type": "application/json",
        }
        response = await self._client.post(path, headers=headers, content=body)
        response.raise_for_status()
        return response.json()

    async def close(self):
        await self._client.aclose()


upfluence_client = UpfluenceClient()
