from pydantic import BaseModel, HttpUrl
from typing import Optional, List
from datetime import datetime

class LinkItem(BaseModel):
    label: str
    url: str

class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    country: Optional[str] = "Brasil"
    phone: Optional[str] = None
    job_type: Optional[List[str]] = []
    linkedin_url: Optional[str] = None
    github_url: Optional[str] = None
    portfolio_url: Optional[str] = None
    blog_url: Optional[str] = None
    instagram_url: Optional[str] = None
    other_links: Optional[List[LinkItem]] = []
    onboarding_done: Optional[bool] = None

class ProfileResponse(BaseModel):
    id: str
    full_name: Optional[str]
    email: Optional[str]
    avatar_url: Optional[str]
    city: Optional[str]
    state: Optional[str]
    country: Optional[str]
    phone: Optional[str]
    job_type: Optional[List[str]]
    linkedin_url: Optional[str]
    github_url: Optional[str]
    portfolio_url: Optional[str]
    blog_url: Optional[str]
    instagram_url: Optional[str]
    other_links: Optional[list]
    onboarding_done: bool
    created_at: Optional[datetime]
    updated_at: Optional[datetime]
