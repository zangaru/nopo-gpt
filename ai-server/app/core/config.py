from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    groq_api_key: str
    database_url: str
    model_name: str = "llama-3.3-70b-versatile"

    model_config = SettingsConfigDict(
        env_file="../.env.local",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )


settings = Settings()
