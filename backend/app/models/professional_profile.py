from pydantic import BaseModel, field_validator
from typing import Optional, List
from datetime import date, datetime

def empty_to_none(v):
    """Converte string vazia para None."""
    if isinstance(v, str) and v.strip() == "":
        return None
    return v

# ── Skills ────────────────────────────────────────────
class SkillIn(BaseModel):
    category: str = ""
    name: str = ""
    level: Optional[str] = None

class SkillOut(SkillIn):
    id: str
    created_at: Optional[datetime] = None


# ── Experiences ───────────────────────────────────────
class ExperienceIn(BaseModel):
    job_title: str = ""
    company: str = ""
    location: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    is_current: bool = False
    description: Optional[str] = None
    achievements: Optional[List[str]] = []
    technologies: Optional[List[str]] = []
    
    @field_validator("start_date", "end_date", mode="before")
    @classmethod
    def parse_date(cls, v):
        v = empty_to_none(v)
        if v is None:
            return None
        if isinstance(v, str):
            # Aceita "YYYY-MM" (input type=month) ou "YYYY-MM-DD"
            try:
                if len(v) == 7:
                    return date.fromisoformat(v + "-01")
                return date.fromisoformat(v)
            except ValueError:
                return None
        return v
    
    @field_validator("location", "description", mode="before")
    @classmethod
    def str_empty(cls, v):
        return empty_to_none(v)

class ExperienceOut(ExperienceIn):
    id: str
    created_at: Optional[datetime] = None


# ── Projects ──────────────────────────────────────────
class ProjectIn(BaseModel):
    name: str = ""
    description: Optional[str] = None
    url: Optional[str] = None
    repo_url: Optional[str] = None
    technologies: Optional[List[str]] = []
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    is_ongoing: bool = False
    
    @field_validator("start_date", "end_date", mode="before")
    @classmethod
    def parse_date(cls, v):
        v = empty_to_none(v)
        if v is None:
            return None
        if isinstance(v, str):
            try:
                if len(v) == 7:
                    return date.fromisoformat(v + "-01")
                return date.fromisoformat(v)
            except ValueError:
                return None
        return v

    @field_validator("description", "url", "repo_url", mode="before")
    @classmethod
    def str_empty(cls, v):
        return empty_to_none(v)

class ProjectOut(ProjectIn):
    id: str
    created_at: Optional[datetime] = None


# ── Education ─────────────────────────────────────────
class EducationIn(BaseModel):
    institution: str = ""
    degree: Optional[str] = None
    field: str = ""
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    is_ongoing: bool = False
    description: Optional[str] = None

    @field_validator("start_date", "end_date", mode="before")
    @classmethod
    def parse_date(cls, v):
        v = empty_to_none(v)
        if v is None:
            return None
        if isinstance(v, str):
            try:
                if len(v) == 7:
                    return date.fromisoformat(v + "-01")
                return date.fromisoformat(v)
            except ValueError:
                return None
        return v

    @field_validator("degree", "description", mode="before")
    @classmethod
    def str_empty(cls, v):
        return empty_to_none(v)

class EducationOut(EducationIn):
    id: str
    created_at: Optional[datetime] = None


# ── Certifications ────────────────────────────────────
class CertificationIn(BaseModel):
    name: str = ""
    issuer: Optional[str] = None
    description: Optional[str] = None
    issued_year: Optional[int] = None
    expiry_year: Optional[int] = None
    url: Optional[str] = None

    @field_validator("issued_year", "expiry_year", mode="before")
    @classmethod
    def parse_year(cls, v):
        v = empty_to_none(v)
        if v is None:
            return None
        try:
            return int(v)
        except (ValueError, TypeError):
            return None

    @field_validator("issuer", "description", "url", mode="before")
    @classmethod
    def str_empty(cls, v):
        return empty_to_none(v)

class CertificationOut(CertificationIn):
    id: str
    created_at: Optional[datetime] = None


# ── Languages ─────────────────────────────────────────
class LanguageIn(BaseModel):
    name: str = ""
    level: str = ""

class LanguageOut(LanguageIn):
    id: str
    created_at: Optional[datetime] = None


# ── Target Jobs ───────────────────────────────────────
class TargetJobIn(BaseModel):
    title: str = ""
    seniority: Optional[str] = None
    
    @field_validator("seniority", mode="before")
    @classmethod
    def str_empty(cls, v):
        return empty_to_none(v)

class TargetJobOut(TargetJobIn):
    id: str
    created_at: Optional[datetime] = None


# ── Full profile snapshot (used by AI) ───────────────
class FullProfileSnapshot(BaseModel):
    target_jobs: List[TargetJobOut] = []
    skills: List[SkillOut] = []
    experiences: List[ExperienceOut] = []
    projects: List[ProjectOut] = []
    education: List[EducationOut] = []
    certifications: List[CertificationOut] = []
    languages: List[LanguageOut] = []


# ── Wizard bulk save ──────────────────────────────────
class WizardSaveRequest(BaseModel):
    target_jobs: Optional[List[TargetJobIn]] = []
    skills: Optional[List[SkillIn]] = []
    experiences: Optional[List[ExperienceIn]] = []
    projects: Optional[List[ProjectIn]] = []
    education: Optional[List[EducationIn]] = []
    certifications: Optional[List[CertificationIn]] = []
    languages: Optional[List[LanguageIn]] = []
