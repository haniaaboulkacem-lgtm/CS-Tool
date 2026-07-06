import asyncio
import logging
from datetime import datetime, timezone
from fastapi import APIRouter, BackgroundTasks, HTTPException
from pydantic import BaseModel
from typing import Any

from app.supabase_client import supabase
from app.services.sync_service import sync_all, sync_contacts, sync_teams, push_account_to_api
from app.upfluence_client import API_WRITABLE_COMPANY_IDS

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/sync")


class SyncResponse(BaseModel):
    sync_log_id: str
    status: str
    message: str


async def _create_sync_log(triggered_by: str) -> str:
    log_row = await asyncio.to_thread(
        lambda: supabase.table("sync_log").insert({
            "triggered_by": triggered_by,
            "status": "running",
            "started_at": datetime.now(timezone.utc).isoformat(),
        }).execute()
    )
    return log_row.data[0]["id"]


async def _finish_sync_log(sync_log_id: str, synced: int, failed: int, errors: list):
    final_status = "error" if (failed and not synced) else ("partial" if failed else "success")
    await asyncio.to_thread(
        lambda: supabase.table("sync_log").update({
            "status": final_status,
            "accounts_synced": synced,
            "accounts_failed": failed,
            "errors": errors,
            "finished_at": datetime.now(timezone.utc).isoformat(),
        }).eq("id", sync_log_id).execute()
    )


@router.post("/all", response_model=SyncResponse)
async def trigger_sync_all(background_tasks: BackgroundTasks):
    """Trigger a full sync of all companies from Upfluence API."""
    sync_log_id = await _create_sync_log("manual")
    background_tasks.add_task(_run_full_sync, sync_log_id)
    return SyncResponse(sync_log_id=sync_log_id, status="started", message="Full sync started in background")


async def _run_full_sync(sync_log_id: str):
    synced, failed, errors = 0, 0, []
    try:
        synced, failed, errors = await sync_all()
    except Exception as exc:
        msg = f"Sync aborted: {exc}"
        logger.error(msg)
        errors.append(msg)
        failed += 1
    await _finish_sync_log(sync_log_id, synced, failed, errors)


@router.post("/contacts", response_model=SyncResponse)
async def trigger_sync_contacts(background_tasks: BackgroundTasks):
    """Sync all contacts (users) for every active company."""
    sync_log_id = await _create_sync_log("manual:contacts")
    background_tasks.add_task(_run_contacts_sync, sync_log_id)
    return SyncResponse(sync_log_id=sync_log_id, status="started", message="Contact sync started in background")


async def _run_contacts_sync(sync_log_id: str):
    synced, failed, errors = 0, 0, []
    try:
        synced, failed, errors = await sync_contacts()
    except Exception as exc:
        msg = f"Contact sync aborted: {exc}"
        logger.error(msg)
        errors.append(msg)
        failed += 1
    await _finish_sync_log(sync_log_id, synced, failed, errors)


@router.post("/teams", response_model=SyncResponse)
async def trigger_sync_teams(background_tasks: BackgroundTasks):
    """Sync all teams for every company, and their memberships."""
    sync_log_id = await _create_sync_log("manual:teams")
    background_tasks.add_task(_run_teams_sync, sync_log_id)
    return SyncResponse(sync_log_id=sync_log_id, status="started", message="Team sync started in background")


async def _run_teams_sync(sync_log_id: str):
    synced, failed, errors = 0, 0, []
    try:
        synced, failed, errors = await sync_teams()
    except Exception as exc:
        msg = f"Team sync aborted: {exc}"
        logger.error(msg)
        errors.append(msg)
        failed += 1
    await _finish_sync_log(sync_log_id, synced, failed, errors)


class PushRequest(BaseModel):
    fields: dict[str, Any]


@router.post("/push/{upfluence_id}")
async def push_account(upfluence_id: str, body: PushRequest):
    """Push changed account fields to the Upfluence API. Only allowed for whitelisted company IDs."""
    try:
        company_id = int(upfluence_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid upfluence_id")

    if company_id not in API_WRITABLE_COMPANY_IDS:
        raise HTTPException(status_code=403, detail=f"Company {upfluence_id} is not in the write-back allowlist")

    try:
        result = await push_account_to_api(company_id, body.fields)
        return {"status": "ok", "result": result}
    except Exception as exc:
        logger.error("Push to Upfluence API failed for company %d: %s", company_id, exc)
        raise HTTPException(status_code=502, detail=str(exc))


