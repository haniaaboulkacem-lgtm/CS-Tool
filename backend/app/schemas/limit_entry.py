from pydantic import BaseModel
from typing import Optional


class LimitEntry(BaseModel):
    limit: int = 0
    periodicity: Optional[str] = None
    min_timestamp: Optional[int] = None
    max_timestamp: Optional[int] = None
