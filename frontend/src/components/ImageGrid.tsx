'use client';

import { useState, useEffect } from 'react';
import { InstagramMedia, UploadedImage } from '@/types';

interface ImageGridProps {
  images: UploadedImage[];
  onImageClick: (image: UploadedImage) => void;
  onUpload: () => void;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export default function ImageGrid({ images, onImageClick, onUpload }: ImageGridProps) {
  const [igMedia, setIgMedia] = useState<InstagramMedia[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'instagram' | 'archived'>('instagram');

  const token = typeof window !== 'undefined' ? localStorage.getItem('oi_token') : null;

  useEffect(() => {
    if (token) fetchInstagramMedia();
  }, [token]);

  const fetchInstagramMedia = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/instagram/media`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setIgMedia(data.data || []);
      }
    } catch (e) {
      console.error('Failed to fetch Instagram media:', e);
    } finally {
      setLoading(false);
    }
  };

  const uploadedIds = new Set(images.map(img => img.ig_permalink));
  const availableMedia = igMedia.filter(m => !uploadedIds.has(m.permalink));

  return (
    <div>
      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setTab('instagram')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            tab === 'instagram'
              ? 'bg-[var(--accent)] text-white'
              : 'bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          Instagram ({availableMedia.length})
        </button>
        <button
          onClick={() => setTab('archived')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            tab === 'archived'
              ? 'bg-[var(--accent)] text-white'
              : 'bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          Archived ({images.length})
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin w-8 h-8 border-2 border-[var(--accent)] border-t-transparent rounded-full" />
        </div>
      ) : (
        <>
          {tab === 'instagram' && (
            <>
              {availableMedia.length === 0 ? (
                <div className="text-center py-20 text-[var(--text-muted)]">
                  <div className="text-4xl mb-4">📸</div>
                  <p>All your Instagram images have been archived!</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {availableMedia.map((media) => (
                    <div
                      key={media.id}
                      onClick={() => onImageClick({
                        id: '',
                        user_id: '',
                        arweave_tx_id: '',
                        image_url: media.media_url,
                        thumbnail_url: media.thumbnail_url || null,
                        caption: media.caption || null,
                        ig_permalink: media.permalink,
                        uploaded_at: '',
                      })}
                      className="aspect-square rounded-lg overflow-hidden cursor-pointer group relative bg-[var(--bg-card)] border border-[var(--border-color)] hover:border-[var(--accent)] transition-colors"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={media.media_url}
                        alt={media.caption || 'Instagram image'}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                        <span className="opacity-0 group-hover:opacity-100 transition-opacity text-white text-2xl">⬡</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {tab === 'archived' && (
            <>
              {images.length === 0 ? (
                <div className="text-center py-20 text-[var(--text-muted)]">
                  <div className="text-4xl mb-4">⬡</div>
                  <p>No archived images yet. Go to Instagram tab to upload!</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {images.map((img) => (
                    <a
                      key={img.id}
                      href={`https://arweave.net/${img.arweave_tx_id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="aspect-square rounded-lg overflow-hidden group relative bg-[var(--bg-card)] border border-[var(--border-color)] hover:border-[var(--accent)] transition-colors"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`https://arweave.net/${img.arweave_tx_id}`}
                        alt={img.caption || 'Archived image'}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <p className="text-white text-xs truncate">{img.caption || 'View on Arweave'}</p>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
