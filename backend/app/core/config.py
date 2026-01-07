from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "ConfEval"
    env: str = "dev"

    database_url: str = "sqlite+pysqlite:///./app.db"

    jwt_secret: str
    jwt_issuer: str = "confeval"
    jwt_audience: str = "confeval-web"

    access_token_expire_minutes: int = 15
    refresh_token_expire_days: int = 7

    cookie_secure: bool = False

    cors_origins: str = "http://localhost:3000"

    allow_privileged_signup: bool = False

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


settings = Settings()
