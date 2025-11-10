from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


# Get the path to api/.env relative to this config file
API_DIR = Path(__file__).parent.parent
ENV_FILE = API_DIR / ".env"


class Settings(BaseSettings):
    database_url: str = "sqlite:///./dev.db"
    jwt_secret: str = "dev_super_secret_key_change_me"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60
    client_origin: str = "http://localhost:3005"
    port: int = 4005
    openai_api_key: str = ""  # OpenAI API key

    model_config = SettingsConfigDict(
        env_file=str(ENV_FILE),  # Load from api/.env with absolute path
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,  # Allow case-insensitive env var matching
    )


def get_settings() -> Settings:
    return Settings()


settings = get_settings()
