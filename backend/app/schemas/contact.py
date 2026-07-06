from pydantic import BaseModel, field_validator
from typing import Optional
from datetime import datetime


class ContactSchema(BaseModel):
    id: str
    account_id: str
    email: str
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    role: Optional[str] = None
    is_active: bool = True
    last_login: Optional[datetime] = None
    is_deleted: bool = False

    model_config = {"from_attributes": True}

    @field_validator("id", "account_id", "email", mode="before")
    @classmethod
    def coerce_str(cls, v):
        return str(v) if v is not None else v

    def to_db_dict(self) -> dict:
        data = self.model_dump()
        if data.get("last_login") and isinstance(data["last_login"], datetime):
            data["last_login"] = data["last_login"].isoformat()
        return data
