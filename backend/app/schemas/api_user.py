from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class ApiUser(BaseModel):
    id: int
    email: str
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    avatar_url: Optional[str] = None
    platform: Optional[str] = None
    extra: dict = {}
    company_id: Optional[int] = None
    role_id: Optional[int] = None
    account_type: Optional[str] = None
    expires_at: Optional[int] = None
    active: bool = True
    email_validated_at: Optional[datetime] = None
    sso_issuer: Optional[str] = None
    omniscient: Optional[bool] = False
    forward_managed_emails: Optional[bool] = False
    deactivated_at: Optional[datetime] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class UserListResponse(BaseModel):
    users: list[ApiUser]
    meta: "PaginationMeta"


from app.schemas.list_response import PaginationMeta  # noqa: E402
UserListResponse.model_rebuild()
