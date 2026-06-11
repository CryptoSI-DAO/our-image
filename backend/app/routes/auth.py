"""Authentication routes — Instagram OAuth."""
from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import RedirectResponse
import httpx

from app.config import settings
from app.utils.jwt import create_token
from app.services.supabase import get_supabase

router = APIRouter()


@router.get("/instagram/url")
async def get_instagram_auth_url():
    """Get the Instagram OAuth authorization URL."""
    url = (
        f"https://api.instagram.com/oauth/authorize"
        f"?client_id={settings.instagram_client_id}"
        f"&redirect_uri={settings.instagram_redirect_uri}"
        f"&scope=user_profile,user_media"
        f"&response_type=code"
    )
    return {"url": url}


@router.get("/instagram/callback")
async def instagram_callback(code: str = Query(...)):
    """Handle Instagram OAuth callback."""
    # Exchange code for short-lived token
    async with httpx.AsyncClient() as client:
        token_res = await client.post(
            "https://api.instagram.com/oauth/access_token",
            data={
                "client_id": settings.instagram_client_id,
                "client_secret": settings.instagram_client_secret,
                "grant_type": "authorization_code",
                "redirect_uri": settings.instagram_redirect_uri,
                "code": code,
            },
        )

    if token_res.status_code != 200:
        raise HTTPException(status_code=400, detail="Failed to get Instagram token")

    token_data = token_res.json()
    ig_user_id = token_data["user_id"]
    short_lived_token = token_data["access_token"]

    # Exchange for long-lived token
    async with httpx.AsyncClient() as client:
        long_res = await client.get(
            "https://graph.instagram.com/access_token",
            params={
                "grant_type": "ig_exchange_token",
                "client_secret": settings.instagram_client_secret,
                "access_token": short_lived_token,
            },
        )

    long_token = long_res.json().get("access_token", short_lived_token)

    # Get user profile
    async with httpx.AsyncClient() as client:
        profile_res = await client.get(
            "https://graph.instagram.com/me",
            params={"fields": "id,username", "access_token": long_token},
        )

    if profile_res.status_code != 200:
        raise HTTPException(status_code=400, detail="Failed to get Instagram profile")

    profile = profile_res.json()
    ig_username = profile.get("username", "")

    # Create or update user in DB
    sb = get_supabase()

    # Check if user exists
    existing = sb.table("users").select("*").eq("ig_user_id", str(ig_user_id)).execute()

    if existing.data:
        user_id = existing.data[0]["id"]
        # Update token
        sb.table("users").update({
            "ig_access_token": long_token,
            "ig_username": ig_username,
        }).eq("id", user_id).execute()
    else:
        # Create new user with derived wallet
        from app.services.wallet import derive_user_wallet
        wallet_info = derive_user_wallet(str(ig_user_id))

        new_user = sb.table("users").insert({
            "ig_user_id": str(ig_user_id),
            "ig_username": ig_username,
            "ig_access_token": long_token,
            "wallet_address": wallet_info["address"],
            "credits_balance": 3,  # Free credits for new users
        }).execute()

        user_id = new_user.data[0]["id"]

    # Create JWT
    token = create_token(user_id)

    # Redirect to frontend with token
    return RedirectResponse(url=f"{settings.client_url}/?token={token}")
