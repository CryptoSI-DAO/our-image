"""Instagram media routes."""
from fastapi import APIRouter, HTTPException, Depends
import httpx

from app.utils.jwt import verify_token
from app.services.supabase import get_supabase

router = APIRouter()


async def get_current_user(authorization: str = None):
    """Extract and verify user from JWT."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing authorization")
    token = authorization.replace("Bearer ", "")
    user_id = verify_token(token)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    return user_id


@router.get("/media")
async def get_instagram_media(authorization: str = Depends(lambda x: x.headers.get("authorization"))):
    """Get user's Instagram media."""
    user_id = await get_current_user(authorization)

    sb = get_supabase()
    user = sb.table("users").select("ig_access_token").eq("id", user_id).execute()

    if not user.data:
        raise HTTPException(status_code=404, detail="User not found")

    ig_token = user.data[0]["ig_access_token"]

    # Fetch media from Instagram
    async with httpx.AsyncClient() as client:
        res = await client.get(
            "https://graph.instagram.com/me/media",
            params={
                "fields": "id,media_type,media_url,thumbnail_url,caption,permalink,timestamp",
                "access_token": ig_token,
                "limit": 50,
            },
        )

    if res.status_code != 200:
        raise HTTPException(status_code=400, detail="Failed to fetch Instagram media")

    return res.json()
