import httpx
from fastapi import APIRouter
from app.upfluence_client import upfluence_client
from app.config import settings

router = APIRouter()


@router.get("/health")
async def health():
    return {"status": "ok"}


@router.get("/debug/upfluence")
async def debug_upfluence(path: str = "/companies"):
    """
    Test any Upfluence API path and return the raw response.
    Usage: GET /debug/upfluence?path=/your/path
    This endpoint exists for development only — remove before production.
    """
    try:
        result = await upfluence_client.get(path)
        return {"path": path, "status": "ok", "response": result}
    except httpx.HTTPStatusError as exc:
        return {
            "path": path,
            "status": "error",
            "http_status": exc.response.status_code,
            "response_body": exc.response.text,
            "request_headers": dict(exc.request.headers),
            "hmac_secret_set": bool(settings.upfluence_hmac_secret),
            "error": str(exc),
        }
    except Exception as exc:
        return {"path": path, "status": "error", "error": str(exc)}
