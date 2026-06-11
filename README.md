# OurImage — Archive Instagram on Arweave

Permanently archive your Instagram images on Arweave's decentralized storage network.

## Structure

```
our-image/
├── frontend/          # Next.js 15 PWA (static export)
│   ├── src/
│   │   ├── app/       # Pages & layouts
│   │   ├── components/# React components
│   │   └── types/     # TypeScript types
│   └── public/        # Static assets, manifest
│
└── backend/           # FastAPI + Arweave
    ├── app/
    │   ├── routes/    # API route handlers
    │   ├── services/  # Supabase, wallet, schema
    │   ├── utils/     # JWT helpers
    │   └── config.py  # Env config
    └── main.py        # Entry point
```

## Quick Start

### Frontend
```bash
cd frontend
npm install
npm run dev   # http://localhost:3000
```

### Backend
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env   # Fill in your values
python main.py          # http://localhost:8000
```

## Setup Checklist

- [ ] Create Meta Developer App → get Instagram Client ID/Secret
- [ ] Set up Supabase project → run schema in SQL editor
- [ ] Generate Arweave HD seed → `python3 -c "import secrets; print(secrets.token_hex(32))"`
- [ ] Configure `.env` files for both frontend and backend
- [ ] Set up Stripe for credits (optional for v1)
