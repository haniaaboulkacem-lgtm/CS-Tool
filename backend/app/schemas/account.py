from pydantic import BaseModel, field_validator
from typing import Optional
from datetime import date


class AccountSchema(BaseModel):
    upfluence_id: str
    name: str
    billing_email: Optional[str] = None
    plan: Optional[str] = None
    status: Optional[str] = None
    contract_start: Optional[date] = None
    contract_end: Optional[date] = None
    billing_format: Optional[str] = None
    chargebee_recurrent_addon_id: Optional[str] = None
    is_delinquent: bool = False
    stream_limit: int = 0
    campaign_limit: int = 0
    export_limit: int = 0
    thread_limit: int = 0
    search_limit: int = 0
    profile_limit: int = 0
    seat_limit: int = 0
    stream_usage: int = 0
    campaign_usage: int = 0
    export_usage: int = 0
    thread_usage: int = 0
    search_usage: int = 0
    profile_usage: int = 0
    seat_usage: int = 0
    effective_usage: int = 0
    shopify_usage: int = 0
    tracker_usage: int = 0
    woocommerce_usage: int = 0
    klaviyo_usage: int = 0
    magento_usage: int = 0
    paypal_usage: int = 0
    is_deleted: bool = False

    model_config = {"from_attributes": True}

    @field_validator("upfluence_id", "name", mode="before")
    @classmethod
    def coerce_str(cls, v):
        return str(v) if v is not None else v

    @field_validator(
        "stream_limit", "campaign_limit", "export_limit", "thread_limit",
        "search_limit", "profile_limit", "seat_limit", "stream_usage",
        "campaign_usage", "export_usage", "thread_usage", "search_usage",
        "profile_usage", "seat_usage", "effective_usage", "shopify_usage",
        "tracker_usage", "woocommerce_usage", "klaviyo_usage", "magento_usage",
        "paypal_usage", mode="before",
    )
    @classmethod
    def coerce_int(cls, v):
        if v is None:
            return 0
        try:
            return int(v)
        except (TypeError, ValueError):
            return 0

    def to_db_dict(self) -> dict:
        data = self.model_dump()
        for k, v in data.items():
            if isinstance(v, date):
                data[k] = v.isoformat()
        return data
