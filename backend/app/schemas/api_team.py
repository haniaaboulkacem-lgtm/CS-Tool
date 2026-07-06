from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class ApiTeam(BaseModel):
    id: int
    name: str
    scopes: list[str] = []
    extra: dict = {}
    archived: bool = False
    omniscient: bool = False
    account_type: Optional[str] = None
    currency: Optional[str] = None
    distance_unit: Optional[int] = None
    max_active_tokens: Optional[int] = None
    show_suggested_price: Optional[bool] = None
    company_id: int
    user_count: int = 0
    limit: dict = {}
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class TeamListResponse(BaseModel):
    teams: list[ApiTeam]
    meta: "PaginationMeta"


from app.schemas.list_response import PaginationMeta  # noqa: E402
TeamListResponse.model_rebuild()
