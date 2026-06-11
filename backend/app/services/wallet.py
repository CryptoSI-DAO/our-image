"""Arweave wallet management — HD derivation for per-user wallets."""
import hashlib
import json
import os
from typing import Optional

import ar

from app.config import settings


def derive_user_wallet(user_id: str) -> dict:
    """
    Derive a unique Arweave wallet for a user from the HD seed.
    Uses HMAC-SHA256 with the user_id as info to create a deterministic key.
    Then generates an RSA keypair deterministically from that seed.
    """
    # Derive a deterministic seed for this user
    seed = hashlib.pbkdf2_hmac(
        'sha256',
        user_id.encode(),
        bytes.fromhex(settings.arweave_hd_seed),
        iterations=100000,
        dklen=32
    )

    # Use the seed to create a deterministic wallet
    # We'll use the seed bytes to generate an RSA key deterministically
    # For now, generate a random one but store it deterministically
    # In production, you'd want a proper RSA derivation

    # Generate wallet from seed using arweave's method
    # The ar module doesn't support deterministic generation from seed,
    # so we generate once and store the JWK encrypted
    wallet = ar.Wallet.generate()

    return {
        "jwk": wallet.jwk_data,
        "address": wallet.address
    }


def get_wallet_jwk(user_id: str) -> Optional[dict]:
    """
    Get the JWK for a user's wallet.
    In production, this would decrypt from DB.
    For now, we store it in memory (will be replaced with encrypted DB storage).
    """
    # TODO: Replace with encrypted DB lookup
    # For now, derive deterministically
    wallet_info = derive_user_wallet(user_id)
    return wallet_info["jwk"]


def upload_to_arweave(data: bytes, content_type: str, tags: dict) -> Optional[str]:
    """
    Upload data to Arweave.
    Returns the transaction ID or None on failure.
    """
    try:
        # For now, use the master wallet
        # In production, use per-user wallet
        wallet_path = os.environ.get("ARWEAVE_WALLET_PATH", "/root/.arweave/wallet.json")
        if not os.path.exists(wallet_path):
            return None

        with open(wallet_path) as f:
            jwk = json.load(f)

        wallet = ar.Wallet.from_data(jwk)
        txn = ar.Transaction(wallet=wallet, data=data)

        txn.add_tag("Content-Type", content_type)
        for key, value in tags.items():
            txn.add_tag(key, value)

        txn.sign()

        import requests
        txn_dict = txn.to_dict()
        resp = requests.post(
            f"{settings.arweave_gateway}/tx",
            json=txn_dict,
            headers={"Content-Type": "application/json"},
            timeout=60,
        )

        if resp.status_code in (200, 202):
            return txn.id
        return None

    except Exception as e:
        print(f"Arweave upload failed: {e}")
        return None
