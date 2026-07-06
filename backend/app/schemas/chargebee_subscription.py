from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class ChargebeeSubscription(BaseModel):
    id: int
    subscription_id: Optional[str] = None
    delinquent: Optional[bool] = None
    sandbox: Optional[bool] = None
    recurrent_addon_id: Optional[str] = None
    addon_id: Optional[str] = None
    subscription_currency: Optional[str] = None
    amount_due_cents: Optional[int] = None
    next_billing_date: Optional[datetime] = None
    subscription_date: Optional[datetime] = None
