'use client';

import { useState } from 'react';
import { UploadedImage } from '@/types';

interface UploadModalProps {
  image: UploadedImage;
  apiUrl: string;
  token: string;
  onClose: () => void;
  onComplete: () => void;
}

export default function UploadModal({ image, apiUrl, token, onClose, onComplete }: UploadModalProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [txId, setTxId] = useState('');

  const handleUpload = async () => {
    setUploading(true);
    setError('');

    try {
      const res = await fetch(`${apiUrl}/api/upload`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          image_url: image.image_url,
          caption: image.caption,
          ig_permalink: image.ig_permalink,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Upload failed');
      }

      setTxId(data.arweave_tx_id);
      setSuccess(true);
      setTimeout(() => onComplete(), 2000);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl p-6 max-w-lg w-full mx-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-bold mb-4">Archive to Arweave</h2>

        {/* Preview */}
        <div className="mb-4 rounded-lg overflow-hidden bg-[var(--bg-secondary)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={image.image_url}
            alt={image.caption || 'Image to upload'}
            className="w-full max-h-64 object-contain"
          />
        </div>

        {image.caption && (
          <p className="text-sm text-[var(--text-secondary)] mb-4 line-clamp-2">{image.caption}</p>
        )}

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
            {error}
          </div>
        )}

        {success ? (
          <div className="mb-4 p-3 bg-green-500/10 border border-green-500/30 rounded-lg text-green-400 text-sm">
            <div className="font-medium mb-1">✅ Uploaded to Arweave!</div>
            <div className="text-xs font-mono break-all">TX: {txId}</div>
            <a
              href={`https://arweave.net/${txId}`}
              target="_blank"
              rel="noreferrer"
              className="text-xs underline mt-1 inline-block"
            >
              View on Arweave →
            </a>
          </div>
        ) : (
          <div className="mb-4 p-3 bg-[var(--accent-glow)] border border-[var(--accent)]/30 rounded-lg text-sm">
            <span className="text-[var(--accent)]">⬡</span> This will cost <strong>1 credit</strong> to archive permanently on Arweave.
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={onClose}
            disabled={uploading}
            className="flex-1 px-4 py-2.5 bg-[var(--bg-secondary)] hover:bg-[var(--bg-card-hover)] text-[var(--text-secondary)] rounded-lg transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleUpload}
            disabled={uploading || success}
            className="flex-1 px-4 py-2.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-medium rounded-lg transition-colors disabled:opacity-50"
          >
            {uploading ? 'Uploading...' : success ? 'Done' : 'Archive (1 credit)'}
          </button>
        </div>
      </div>
    </div>
  );
}
