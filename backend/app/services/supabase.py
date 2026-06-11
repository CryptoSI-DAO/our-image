"""Supabase client initialization."""
from supabase import create_client, Client
from app.config import settings

supabase: Client | None = None


def init_supabase():
    global supabase
    supabase = create_client(settings.supabase_url, settings.supabase_service_key)


def get_supabase() -> Client:
    if supabase is None:
        init_supabase()
    return supabase
