from pydantic import BaseModel
from typing import Optional
from app.schemas.limit_entry import LimitEntry


class Company(BaseModel):
    id: int
    name: str
    domain: Optional[str] = None
    active: Optional[bool] = None
    features: list[str] = []
    scopes: list[str] = []
    billing_format: Optional[str] = None
    account_type: Optional[str] = None
    platform: Optional[str] = None
    token_mode: Optional[bool] = False
    deactivation_reason: Optional[str] = None
    chargebee_subscription_id: Optional[int] = None
    limit: dict[str, LimitEntry] = {}
    extra: dict[str, str] = {}
