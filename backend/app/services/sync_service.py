"""
Sync service: fetches companies from the Upfluence API (GET only)
and upserts them into Supabase as accounts.
"""
import asyncio
import logging
from datetime import datetime, timezone
from typing import Optional

from app.upfluence_client import upfluence_client, API_WRITABLE_COMPANY_IDS
from app.supabase_client import supabase
from app.schemas.company import Company
from app.schemas.chargebee_subscription import ChargebeeSubscription
from app.schemas.list_response import CompanySingleResponse
from app.schemas.api_user import ApiUser, UserListResponse
from app.schemas.api_team import ApiTeam, TeamListResponse
from app.config_data.active_company_ids import ACTIVE_COMPANY_IDS

logger = logging.getLogger(__name__)

BATCH_SIZE = 50   # upsert rows per Supabase call
CONCURRENCY = 3   # parallel API requests — keep low to avoid 502s on staging
RETRY_DELAYS = [2, 5, 10]  # seconds to wait between retries


def map_company_to_account(company: Company, chargebee: Optional[ChargebeeSubscription]) -> dict:
    extra = company.extra

    def extra_int(key: str, fallback: int = 0) -> int:
        val = extra.get(key)
        try:
            return int(val) if val is not None else fallback
        except (ValueError, TypeError):
            return fallback

    def get_limit(key: str) -> int:
        entry = company.limit.get(key)
        return entry.limit if entry else 0

    return {
        "upfluence_id":   str(company.id),
        "name":           company.name,
        "billing_email":  company.domain,
        "plan":           company.account_type,
        "status":         "inactive" if company.active is False else "active",
        "billing_format": company.billing_format,
        "platform":       company.platform,
        "token_mode":     company.token_mode,
        "deactivation_reason": company.deactivation_reason,
        "features":       company.features,
        "scopes":         company.scopes,

        # Extra (business metadata)
        "salesforce_id":  extra.get("salesforce_id"),
        "mrr":            extra_int("mrr"),
        "csm_name":       extra.get("csm"),
        "ob_specialist":  extra.get("ob_specialist"),
        "tier":           extra.get("tier"),

        # Limits — seats/exports live in limit map; others in extra
        "seat_limit":     get_limit("seats")     or extra_int("seat_limit"),
        "export_limit":   get_limit("exports")   or extra_int("export_limit"),
        "thread_limit":   extra_int("thread_limit"),
        "search_limit":   extra_int("search_limit"),
        "stream_limit":   extra_int("stream_limit"),
        "campaign_limit": extra_int("campaign_limit"),
        "profile_limit":  extra_int("profile_limit"),
        "shopify_usage":  get_limit("shopify_tenant"),
        "tracker_usage":  get_limit("tracker"),
        "woocommerce_usage": get_limit("woocommerce_account"),
        "klaviyo_usage":  get_limit("klaviyo_account"),
        "paypal_usage":   get_limit("paypal_account"),

        # Chargebee
        "is_delinquent":                    chargebee.delinquent             if chargebee else False,
        "chargebee_recurrent_addon_id":     chargebee.recurrent_addon_id     if chargebee else None,
        "chargebee_subscription_string_id": chargebee.subscription_id        if chargebee else None,
        "chargebee_sandbox":                chargebee.sandbox                 if chargebee else False,
        "chargebee_addon_id":               chargebee.addon_id                if chargebee else None,
        "chargebee_currency":               chargebee.subscription_currency   if chargebee else None,
        "chargebee_amount_due_cents":       chargebee.amount_due_cents        if chargebee else 0,
        "chargebee_next_billing_date":      chargebee.next_billing_date.isoformat() if chargebee and chargebee.next_billing_date else None,
        "chargebee_subscription_date":      chargebee.subscription_date.isoformat() if chargebee and chargebee.subscription_date else None,

        # Zeroed until usage sync phase
        "stream_usage": 0, "campaign_usage": 0, "export_usage": 0,
        "thread_usage": 0, "search_usage": 0, "profile_usage": 0,
        "seat_usage": 0, "effective_usage": 0, "magento_usage": 0,

        "synced_at":  datetime.now(timezone.utc).isoformat(),
        "updated_by": None,
    }


async def fetch_company(company_id: int) -> Optional[dict]:
    for attempt, delay in enumerate([0] + RETRY_DELAYS):
        if delay:
            await asyncio.sleep(delay)
        try:
            response = await upfluence_client.get(f"/companies/{company_id}")
            data = CompanySingleResponse.model_validate(response)
            chargebee = data.chargebee_subscriptions[0] if data.chargebee_subscriptions else None
            return map_company_to_account(data.company, chargebee)
        except Exception as exc:
            is_last = attempt == len(RETRY_DELAYS)
            if "502" in str(exc) or "503" in str(exc) or "504" in str(exc):
                if not is_last:
                    logger.info("Retrying company %d after %ds (attempt %d)", company_id, delay, attempt + 1)
                    continue
            logger.warning("Failed to fetch company %d: %s", company_id, exc)
            return None
    return None


async def sync_all() -> tuple[int, int, list]:
    accounts_synced = 0
    accounts_failed = 0
    errors: list = []
    total = len(ACTIVE_COMPANY_IDS)
    logger.info("Starting sync for %d companies (chunk_size=%d)", total, CONCURRENCY)

    for chunk_start in range(0, total, CONCURRENCY):
        chunk = ACTIVE_COMPANY_IDS[chunk_start:chunk_start + CONCURRENCY]
        results = await asyncio.gather(*[fetch_company(cid) for cid in chunk])

        rows = []
        for cid, row in zip(chunk, results):
            if row:
                rows.append(row)
            else:
                accounts_failed += 1
                errors.append({"upfluence_id": str(cid), "message": "fetch failed"})

        if rows:
            for i in range(0, len(rows), BATCH_SIZE):
                batch = rows[i:i + BATCH_SIZE]
                try:
                    await asyncio.to_thread(
                        lambda b=batch: supabase.table("accounts").upsert(b, on_conflict="upfluence_id").execute()
                    )
                    accounts_synced += len(batch)
                except Exception as exc:
                    accounts_failed += len(batch)
                    errors.append({"batch_start": chunk_start + i, "message": str(exc)})
                    logger.warning("Upsert failed at %d: %s", chunk_start + i, exc)

        logger.info("Progress: %d/%d — synced: %d, failed: %d",
                    min(chunk_start + CONCURRENCY, total), total, accounts_synced, accounts_failed)

    logger.info("Sync complete — synced: %d, failed: %d", accounts_synced, accounts_failed)
    return accounts_synced, accounts_failed, errors


# ─── Contacts ────────────────────────────────────────────────────────────────

def map_user_to_contact(user: ApiUser) -> dict:
    from datetime import timezone as tz
    return {
        "id":                   str(user.id),
        "account_id":           str(user.company_id),
        "email":                user.email,
        "first_name":           user.first_name,
        "last_name":            user.last_name,
        "role":                 user.account_type,
        "role_id":              user.role_id,
        "is_active":            user.active,
        "avatar_url":           user.avatar_url,
        "platform":             user.platform,
        "account_type":         user.account_type,
        "sso_issuer":           user.sso_issuer,
        "omniscient":           user.omniscient or False,
        "expires_at":           datetime.fromtimestamp(user.expires_at, tz=tz.utc).isoformat() if user.expires_at else None,
        "email_validated_at":   user.email_validated_at.isoformat() if user.email_validated_at else None,
        "deactivated_at":       user.deactivated_at.isoformat() if user.deactivated_at else None,
        "is_deleted":           False,
        "synced_at":            datetime.now(timezone.utc).isoformat(),
        "updated_by":           None,
    }


async def fetch_contacts_for_company(company_id: int) -> list[dict]:
    contacts = []
    page = 1
    while True:
        try:
            response = await upfluence_client.get("/users", params={
                "company_id": company_id,
                "page": page,
                "per_page": 100,
            })
            data = UserListResponse.model_validate(response)
            for u in data.users:
                if u.company_id is None:
                    u.company_id = company_id
                contacts.append(map_user_to_contact(u))
            if page >= data.meta.total_pages:
                break
            page += 1
        except Exception as exc:
            logger.warning("Failed to fetch users for company %d (page %d): %s", company_id, page, exc)
            break
    return contacts


async def sync_contacts() -> tuple[int, int, list]:
    result = await asyncio.to_thread(
        lambda: supabase.table("accounts").select("upfluence_id").execute()
    )
    company_ids = [int(row["upfluence_id"]) for row in result.data]
    total = len(company_ids)
    contacts_synced = 0
    contacts_failed = 0
    errors: list = []
    logger.info("Starting contact sync for %d companies (from Supabase)", total)

    for chunk_start in range(0, total, CONCURRENCY):
        chunk = company_ids[chunk_start:chunk_start + CONCURRENCY]
        results = await asyncio.gather(*[fetch_contacts_for_company(cid) for cid in chunk])

        rows = [row for company_rows in results for row in company_rows]

        for i in range(0, len(rows), BATCH_SIZE):
            batch = rows[i:i + BATCH_SIZE]
            try:
                await asyncio.to_thread(
                    lambda b=batch: supabase.table("contacts").upsert(b, on_conflict="id").execute()
                )
                contacts_synced += len(batch)
            except Exception as exc:
                contacts_failed += len(batch)
                errors.append({"batch_start": chunk_start + i, "message": str(exc)})
                logger.warning("Contact upsert failed at %d: %s", chunk_start + i, exc)

        logger.info("Contacts progress: %d/%d companies processed, synced: %d",
                    min(chunk_start + CONCURRENCY, total), total, contacts_synced)

    logger.info("Contact sync complete — synced: %d, failed: %d", contacts_synced, contacts_failed)
    return contacts_synced, contacts_failed, errors


# ─── Teams ───────────────────────────────────────────────────────────────────

def map_team_to_row(team: ApiTeam) -> dict:
    return {
        "id":           team.id,
        "account_id":   str(team.company_id),
        "name":         team.name,
        "scopes":       team.scopes,
        "archived":     team.archived,
        "omniscient":   team.omniscient,
        "account_type": team.account_type,
        "currency":     team.currency,
        "user_count":   team.user_count,
        "synced_at":    datetime.now(timezone.utc).isoformat(),
    }


async def fetch_teams_for_company(company_id: int) -> list[ApiTeam]:
    teams = []
    page = 1
    while True:
        try:
            response = await upfluence_client.get("/teams", params={
                "company_id": company_id,
                "page": page,
                "per_page": 100,
            })
            data = TeamListResponse.model_validate(response)
            teams.extend(data.teams)
            if page >= data.meta.total_pages:
                break
            page += 1
        except Exception as exc:
            logger.warning("Failed to fetch teams for company %d (page %d): %s", company_id, page, exc)
            break
    return teams


async def fetch_user_ids_for_team(team_id: int) -> list[int]:
    user_ids = []
    page = 1
    while True:
        try:
            response = await upfluence_client.get("/users", params={
                "team_id": team_id,
                "page": page,
                "per_page": 100,
            })
            data = UserListResponse.model_validate(response)
            user_ids.extend(u.id for u in data.users)
            if page >= data.meta.total_pages:
                break
            page += 1
        except Exception as exc:
            logger.warning("Failed to fetch users for team %d (page %d): %s", team_id, page, exc)
            break
    return user_ids


async def sync_teams() -> tuple[int, int, list]:
    result = await asyncio.to_thread(
        lambda: supabase.table("accounts").select("upfluence_id").execute()
    )
    company_ids = [int(row["upfluence_id"]) for row in result.data]
    total = len(company_ids)
    teams_synced = 0
    teams_failed = 0
    errors: list = []
    logger.info("Starting team sync for %d companies", total)

    for chunk_start in range(0, total, CONCURRENCY):
        chunk = company_ids[chunk_start:chunk_start + CONCURRENCY]
        results = await asyncio.gather(*[fetch_teams_for_company(cid) for cid in chunk])

        for company_id, company_teams in zip(chunk, results):
            if not company_teams:
                continue

            # Upsert teams
            team_rows = [map_team_to_row(t) for t in company_teams]
            try:
                for i in range(0, len(team_rows), BATCH_SIZE):
                    batch = team_rows[i:i + BATCH_SIZE]
                    await asyncio.to_thread(
                        lambda b=batch: supabase.table("teams").upsert(b, on_conflict="id").execute()
                    )
                teams_synced += len(team_rows)
            except Exception as exc:
                teams_failed += len(team_rows)
                errors.append({"company_id": company_id, "message": str(exc)})
                logger.warning("Team upsert failed for company %d: %s", company_id, exc)
                continue

            # Fetch existing contact IDs for this company to avoid FK violations
            existing_result = await asyncio.to_thread(
                lambda: supabase.table("contacts").select("id").eq("account_id", str(company_id)).execute()
            )
            existing_contact_ids = {row["id"] for row in existing_result.data}

            # Build contact_teams memberships
            team_ids = [t.id for t in company_teams]
            member_results = await asyncio.gather(*[fetch_user_ids_for_team(tid) for tid in team_ids])

            contact_team_rows = []
            for team, user_ids in zip(company_teams, member_results):
                for uid in user_ids:
                    if str(uid) in existing_contact_ids:
                        contact_team_rows.append({"contact_id": str(uid), "team_id": team.id})

            # Replace memberships for these teams
            try:
                await asyncio.to_thread(
                    lambda ids=team_ids: supabase.table("contact_teams")
                        .delete()
                        .in_("team_id", ids)
                        .execute()
                )
                if contact_team_rows:
                    for i in range(0, len(contact_team_rows), BATCH_SIZE):
                        batch = contact_team_rows[i:i + BATCH_SIZE]
                        await asyncio.to_thread(
                            lambda b=batch: supabase.table("contact_teams")
                                .upsert(b, on_conflict="contact_id,team_id")
                                .execute()
                        )
            except Exception as exc:
                errors.append({"company_id": company_id, "message": f"contact_teams: {exc}"})
                logger.warning("contact_teams update failed for company %d: %s", company_id, exc)

        logger.info("Teams progress: %d/%d companies, synced: %d", min(chunk_start + CONCURRENCY, total), total, teams_synced)

    logger.info("Team sync complete — synced: %d teams, failed: %d", teams_synced, teams_failed)
    return teams_synced, teams_failed, errors


# ─── Write-back ──────────────────────────────────────────────────────────────

# Direct fields on CompanyPayload (Salesforce Apex UpdateBody schema)
_DIRECT_FIELD_MAP: dict[str, str] = {
    "plan":          "plan",
    "csm_name":      "csm",
    "ob_specialist": "ob_specialist",
    "tier":          "tier",
    "mrr":           "mrr",
}

# Limit keys as used in the Upfluence API "changed_limits" map
_CHANGED_LIMITS_MAP: dict[str, str] = {
    "seat_limit":        "seat_limit",
    "thread_limit":      "thread_limit",
    "stream_limit":      "stream_limit",
    "campaign_limit":    "campaign_limit",
    "search_limit":      "search_limit",
    "profile_limit":     "profile_limit",
    "export_limit":      "export_limit",
    "shopify_usage":     "shopify_tenant",
    "tracker_usage":     "tracker",
    "woocommerce_usage": "woocommerce_account",
    "klaviyo_usage":     "klaviyo_account",
    "paypal_usage":      "paypal_account",
}


async def push_account_to_api(company_id: int, changed_fields: dict) -> dict:
    """Push changed account fields to the Upfluence API. Restricted to API_WRITABLE_COMPANY_IDS."""
    if company_id not in API_WRITABLE_COMPANY_IDS:
        raise ValueError(f"Company {company_id} is not in the write-back allowlist")

    payload: dict = {}
    changed_limits: dict = {}
    removed_limits: list = []

    for key, value in changed_fields.items():
        if key in _DIRECT_FIELD_MAP:
            payload[_DIRECT_FIELD_MAP[key]] = value
        elif key in _CHANGED_LIMITS_MAP:
            api_key = _CHANGED_LIMITS_MAP[key]
            if value is None:
                removed_limits.append(api_key)
            else:
                changed_limits[api_key] = int(value)

    if changed_limits:
        payload["changed_limits"] = changed_limits
    if removed_limits:
        payload["removed_limits"] = removed_limits

    if not payload:
        return {}

    logger.info("Pushing to Upfluence API for company %d — payload: %s", company_id, payload)
    return await upfluence_client.put(f"/companies/{company_id}", {"company": payload})
