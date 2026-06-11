'use client';

import { useState } from 'react';
import { User } from '@/types';

interface ConnectModalProps {
  apiUrl: string;
  onClose: () => void;
  onConnected: (token: string) => void;
}

export default function ConnectModal({ apiUrl, onClose, onConnected }: ConnectModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleConnect = async () => {
    setLoading(true);
    setError('');
    try {
      // Get Instagram OAuth URL from backend
      const res = await fetch(`${apiUrl}/api/auth/instagram/url`);
      if (!res.ok) throw new Error('Failed to get auth URL');
      const data = await res.json();
      // Redirect to Instagram OAuth
      window.location.href = data.url;
    } catch (e) {
      setError('Failed to start Instagram connection. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl p-6 max-w-md w-full mx-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-bold mb-4">Connect Instagram</h2>
        <p className="text-[var(--text-secondary)] text-sm mb-6">
          Connect your Instagram account to start archiving your images on Arweave. 
          We can only access your own media — nothing is posted on your behalf.
        </p>

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
            {error}
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 bg-[var(--bg-secondary)] hover:bg-[var(--bg-card-hover)] text-[var(--text-secondary)] rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleConnect}
            disabled={loading}
            className="flex-1 px-4 py-2.5 bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 hover:from-purple-600 hover:via-pink-600 hover:to-orange-600 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
          >
            {loading ? 'Connecting...' : 'Connect with Instagram'}
          </button>
        </div>
      </div>
    </div>
  );
}
