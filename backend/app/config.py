"""Configuration from environment variables."""
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # Server
    server_host: str = "0.0.0.0"
    server_port: int = 8000

    # Supabase
    supabase_url: str = ""
    supabase_service_key: str = ""

    # JWT
    jwt_secret: str = "change-me-in-production"

    # Instagram OAuth
    instagram_client_id: str = ""
    instagram_client_secret: str = ""
    instagram_redirect_uri: str = "http://localhost:8000/api/auth/instagram/callback"

    # Arweave
    arweave_gateway: str = "https://arweave.net"
    arweave_hd_seed: str = ""

    # Frontend
    client_url: str = "http://localhost:3000"

    # Stripe
    stripe_secret_key: str = ""
    stripe_price_id: str = ""

    class Config:
        env_file = ".env"


settings = Settings()
