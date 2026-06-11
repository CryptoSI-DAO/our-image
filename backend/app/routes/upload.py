"""Upload routes — Arweave upload with wallet tagging."""
from fastapi import APIRouter, HTTPException, Depends
import httpx

from app.utils.jwt import verify_token
from app.services.supabase import get_supabase
from app.services.wallet import upload_to_arweave

router = APIRouter()


async def get_current_user_id(authorization: str = None):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing authorization")
    token = authorization.replace("Bearer ", "")
    user_id = verify_token(token)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    return user_id


@router.post("/upload")
async def upload_image(
    body: dict,
    authorization: str = Depends(lambda x: x.headers.get("authorization")),
):
    """Upload an image to Arweave."""
    user_id = await get_current_user_id(authorization)

    image_url = body.get("image_url")
    caption = body.get("caption")
    ig_permalink = body.get("ig_permalink")

    if not image_url:
        raise HTTPException(status_code=400, detail="image_url is required")

    sb = get_supabase()

    # Check credits
    user = sb.table("users").select("credits_balance, wallet_address").eq("id", user_id).execute()
    if not user.data:
        raise HTTPException(status_code=404, detail="User not found")

    if user.data[0]["credits_balance"] < 1:
        raise HTTPException(status_code=402, detail="Insufficient credits")

    # Download the image
    async with httpx.AsyncClient() as client:
        img_res = await client.get(image_url, timeout=30)

    if img_res.status_code != 200:
        raise HTTPException(status_code=400, detail="Failed to download image")

    image_data = img_res.content
    content_type = img_res.headers.get("content-type", "image/jpeg")

    # Upload to Arweave with user tags
    tx_id = upload_to_arweave(
        data=image_data,
        content_type=content_type,
        tags={
            "App-Name": "OurImage",
            "User-Id": user_id,
            "Wallet-Address": user.data[0]["wallet_address"],
            "Instagram-Permalink": ig_permalink or "",
            "Caption": caption or "",
        },
    )

    if not tx_id:
        raise HTTPException(status_code=500, detail="Arweave upload failed")

    # Deduct credit
    sb.table("users").update({
        "credits_balance": user.data[0]["credits_balance"] - 1,
    }).eq("id", user_id).execute()

    # Record upload
    sb.table("uploads").insert({
        "user_id": user_id,
        "arweave_tx_id": tx_id,
        "image_url": image_url,
        "caption": caption,
        "ig_permalink": ig_permalink,
    }).execute()

    # Record credit transaction
    sb.table("credit_transactions").insert({
        "user_id": user_id,
        "amount": -1,
        "type": "deduction",
        "description": f"Upload to Arweave: {tx_id}",
    }).execute()

    return {
        "arweave_tx_id": tx_id,
        "gateway_url": f"https://arweave.net/{tx_id}",
        "credits_remaining": user.data[0]["credits_balance"] - 1,
    }


@router.get("/uploads")
async def get_user_uploads(
    authorization: str = Depends(lambda x: x.headers.get("authorization")),
):
    """Get user's archived uploads."""
    user_id = await get_current_user_id(authorization)

    sb = get_supabase()
    uploads = sb.table("uploads").select("*").eq("user_id", user_id).order("created_at", desc=True).execute()

    return {"uploads": uploads.data or []}
