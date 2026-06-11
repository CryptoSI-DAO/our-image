'use client';

import { useState } from 'react';
import { User } from '@/types';

interface SettingsModalProps {
  user: User;
  onClose: () => void;
}

export default function SettingsModal({ user, onClose }: SettingsModalProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(user.wallet_address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl p-6 max-w-md w-full mx-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-bold mb-6">Settings</h2>

        {/* Credits */}
        <div className="mb-6">
          <label className="text-sm text-[var(--text-muted)] block mb-1">Credits</label>
          <div className="text-2xl font-bold text-[var(--accent)]">{user.credits_balance}</div>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            1 credit = 1 image upload. Buy more credits to keep archiving.
          </p>
        </div>

        {/* Instagram */}
        <div className="mb-6">
          <label className="text-sm text-[var(--text-muted)] block mb-1">Instagram</label>
          <div className="text-[var(--text-primary)]">@{user.ig_username}</div>
        </div>

        {/* Wallet */}
        <div className="mb-6">
          <label className="text-sm text-[var(--text-muted)] block mb-1">Arweave Wallet</label>
          <div className="flex items-center gap-2">
            <code className="text-xs font-mono text-[var(--text-secondary)] bg-[var(--bg-secondary)] px-2 py-1 rounded flex-1 truncate">
              {user.wallet_address}
            </code>
            <button
              onClick={handleCopy}
              className="p-1.5 hover:bg-[var(--bg-card-hover)] rounded transition-colors text-sm"
              title="Copy address"
            >
              {copied ? '✓' : '📋'}
            </button>
            <a
              href={`https://viewblock.io/arweave/address/${user.wallet_address}`}
              target="_blank"
              rel="noreferrer"
              className="p-1.5 hover:bg-[var(--bg-card-hover)] rounded transition-colors text-sm"
              title="View on Viewblock"
            >
              ↗
            </a>
          </div>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Your unique Arweave wallet. All your uploads are tagged with this address.
          </p>
        </div>

        <button
          onClick={onClose}
          className="w-full px-4 py-2.5 bg-[var(--bg-secondary)] hover:bg-[var(--bg-card-hover)] text-[var(--text-secondary)] rounded-lg transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  );
}
