"""User routes — profile, wallet, credits."""
from fastapi import APIRouter, HTTPException, Depends

from app.utils.jwt import verify_token
from app.services.supabase import get_supabase

router = APIRouter()


async def get_current_user_id(authorization: str = None):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing authorization")
    token = authorization.replace("Bearer ", "")
    user_id = verify_token(token)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    return user_id


@router.get("/me")
async def get_me(
    authorization: str = Depends(lambda x: x.headers.get("authorization")),
):
    """Get current user profile."""
    user_id = await get_current_user_id(authorization)

    sb = get_supabase()
    user = sb.table("users").select("id, email, ig_username, wallet_address, credits_balance, created_at").eq("id", user_id).execute()

    if not user.data:
        raise HTTPException(status_code=404, detail="User not found")

    return user.data[0]
