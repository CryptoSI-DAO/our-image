export interface User {
  id: string;
  email: string | null;
  ig_username: string;
  wallet_address: string;
  credits_balance: number;
  created_at: string;
}

export interface UploadedImage {
  id: string;
  user_id: string;
  arweave_tx_id: string;
  image_url: string;
  thumbnail_url: string | null;
  caption: string | null;
  ig_permalink: string | null;
  uploaded_at: string;
}

export interface InstagramMedia {
  id: string;
  media_type: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM';
  media_url: string;
  thumbnail_url?: string;
  caption?: string;
  permalink: string;
  timestamp: string;
}

export interface ApiResponse<T = unknown> {
  data?: T;
  error?: string;
}
