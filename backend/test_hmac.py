"""
Run with: .venv/bin/python test_hmac.py
Tries different HMAC input patterns against the Upfluence API to find the right one.
"""
import hmac
import hashlib
import asyncio
import httpx

from app.config import settings

BASE_URL = settings.upfluence_api_url
SECRET   = settings.upfluence_hmac_secret
PATH     = "/companies"
PARAMS   = {"page": "1", "per_page": "1"}

def digest(msg: str) -> str:
    return hmac.new(SECRET.encode(), msg.encode(), hashlib.sha256).hexdigest()


CANDIDATES = [
    # (label, message_to_sign)
    ("empty string",           ""),
    ("empty JSON body",        "{}"),
    ("path only",              PATH),
    ("path + query",           f"{PATH}?page=1&per_page=1"),
    ("full path with prefix",  f"/api/v1/internal{PATH}"),
    ("GET method",             "GET"),
    ("GET + newline + path",   f"GET\n{PATH}"),
    ("POST method (wrong?)",   "POST"),
]


async def run():
    print(f"Base URL : {BASE_URL}")
    print(f"Secret   : {SECRET[:6]}... (length {len(SECRET)})\n")

    async with httpx.AsyncClient(base_url=BASE_URL, timeout=10) as client:
        for label, msg in CANDIDATES:
            d = digest(msg)
            resp = await client.get(
                PATH,
                params=PARAMS,
                headers={"X-Upfluence-Digest": d},
            )
            status = resp.status_code
            body   = resp.text[:120].replace("\n", " ")
            marker = "✅ SUCCESS" if status == 200 else f"❌ {status}"
            print(f"{marker}  [{label}]")
            print(f"          msg={repr(msg)}")
            print(f"          digest={d}")
            print(f"          response={body}\n")


asyncio.run(run())
