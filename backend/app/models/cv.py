from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class GenerateCVRequest(BaseModel):
    job_description: str
    job_title: Optional[str] = None
    company: Optional[str] = None
    platform: Optional[str] = None
    cv_id: Optional[str] = None       # fonte: PDF
    use_profile: bool = False          # fonte: perfil cadastrado


class GeneratedCVResponse(BaseModel):
    id: str
    content_md: str
    ai_model: str
    version: int
    job_title: Optional[str] = None
    company: Optional[str] = None
    created_at: Optional[datetime] = None


class CVUploadResponse(BaseModel):
    id: str
    file_name: str
    raw_text: str
    created_at: Optional[datetime] = None
