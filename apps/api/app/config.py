"""Application settings, read from environment variables."""

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    auth_secret: str = "dev-only-change-me-in-production"
    auth_token_hours: int = 24

    database_url: str = (
        "postgresql+psycopg://karyvara:karyvara_dev_password"
        "@127.0.0.1:5432/karyvara"
    )


settings = Settings()
