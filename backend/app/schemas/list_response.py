from pydantic import BaseModel
from app.schemas.company import Company
from app.schemas.chargebee_subscription import ChargebeeSubscription


class PaginationMeta(BaseModel):
    total: int
    total_pages: int
    per_page: int


class CompanyListResponse(BaseModel):
    companies: list[Company]
    chargebee_subscriptions: list[ChargebeeSubscription] = []
    meta: PaginationMeta


class CompanySingleResponse(BaseModel):
    company: Company
    chargebee_subscriptions: list[ChargebeeSubscription] = []
