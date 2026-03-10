import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.middleware.security import SecurityMiddleware
from app.routers import (
    auth, profile, cv, professional_profile,
    analysis, applications, models,
)

# app = FastAPI(
#     docs_url=None if os.getenv("ENV") == "production" else "/docs",
#     redoc_url=None,
# )

app = FastAPI(
    title="EnhancedCV API",
    description="Backend da plataforma EnhancedCV",
    version="6.0.0",
    docs_url="/docs"    if os.getenv("ENVIRONMENT") == "development" else None,
    redoc_url="/redoc"  if os.getenv("ENVIRONMENT") == "development" else None,
    openapi_url="/openapi.json" if os.getenv("ENVIRONMENT") == "development" else None,
)

# Security middleware
app.add_middleware(SecurityMiddleware)

# CORS restritivo
allowed_origins = [
    "http://localhost:3000",
    os.getenv("FRONTEND_URL", ""),
]

# Remove entradas vazias
allowed_origins = [o for o in allowed_origins if o]


app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept"],
)

app.include_router(auth.router,                 prefix="/auth",         tags=["Auth"])
app.include_router(profile.router,              prefix="/profile",      tags=["Profile"])
app.include_router(cv.router,                   prefix="/cv",           tags=["CV"])
app.include_router(professional_profile.router, prefix="/pro-profile",  tags=["Perfil Profissional"])
app.include_router(analysis.router,             prefix="/analysis",     tags=["Análise IA"])
app.include_router(applications.router,         prefix="/applications", tags=["Candidaturas"])
app.include_router(models.router,               prefix="/models",       tags=["Modelos de IA"])


@app.get("/")
def root():
    return {"status": "ok", "app": "EnhancedCV API v6.0"}

@app.get("/health")
def health():
    return {"status": "healthy"}