from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    abacatepay_api_key:         str = ""
    abacatepay_webhook_secret:  str = ""
    ENVIRONMENT:                str = ""
    gemini_api_key: str = ""
    groq_api_key: str = ""
    supabase_url: str = ""
    supabase_service_key: str = ""
    frontend_url: str = "http://localhost:3000"

    class Config:
        env_file = ".env"

settings = Settings()
