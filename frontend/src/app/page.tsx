'use client';

import { useState, useEffect, useCallback } from 'react';
import Header from '@/components/Header';
import ImageGrid from '@/components/ImageGrid';
import ConnectModal from '@/components/ConnectModal';
import SettingsModal from '@/components/SettingsModal';
import UploadModal from '@/components/UploadModal';
import { User, UploadedImage } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [showConnect, setShowConnect] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [selectedImage, setSelectedImage] = useState<UploadedImage | null>(null);
  const [loading, setLoading] = useState(true);

  // Check for existing session
  useEffect(() => {
    const token = localStorage.getItem('oi_token');
    if (token) {
      fetchUser(token);
    } else {
      setLoading(false);
    }
  }, []);

  const fetchUser = async (token: string) => {
    try {
      const res = await fetch(`${API_URL}/api/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data);
        fetchUploads(token);
      } else {
        localStorage.removeItem('oi_token');
      }
    } catch {
      localStorage.removeItem('oi_token');
    } finally {
      setLoading(false);
    }
  };

  const fetchUploads = async (token: string) => {
    try {
      const res = await fetch(`${API_URL}/api/uploads`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setImages(data.uploads || []);
      }
    } catch (e) {
      console.error('Failed to fetch uploads:', e);
    }
  };

  const handleConnect = useCallback(() => {
    setShowConnect(true);
  }, []);

  const handleConnected = useCallback((token: string) => {
    localStorage.setItem('oi_token', token);
    setShowConnect(false);
    fetchUser(token);
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('oi_token');
    setUser(null);
    setImages([]);
  }, []);

  const handleUploadComplete = useCallback(() => {
    const token = localStorage.getItem('oi_token');
    if (token) fetchUploads(token);
    setSelectedImage(null);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin w-8 h-8 border-2 border-[var(--accent)] border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        user={user}
        onConnect={handleConnect}
        onSettings={() => setShowSettings(true)}
        onLogout={handleLogout}
      />

      <main className="flex-1 max-w-6xl mx-auto px-4 py-8 w-full">
        {!user ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="text-6xl mb-6">🖼️</div>
            <h1 className="text-4xl font-bold mb-4">Own Your Images Forever</h1>
            <p className="text-[var(--text-secondary)] text-lg mb-8 max-w-md">
              Archive your Instagram images permanently on Arweave. 
              Decentralized, immutable, yours forever.
            </p>
            <button
              onClick={handleConnect}
              className="px-8 py-3 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-semibold rounded-lg transition-colors text-lg"
            >
              Connect Instagram
            </button>
            <div className="mt-12 grid grid-cols-3 gap-8 text-center max-w-lg">
              <div>
                <div className="text-2xl mb-2">🔗</div>
                <div className="text-sm text-[var(--text-muted)]">Connect Instagram</div>
              </div>
              <div>
                <div className="text-2xl mb-2">📤</div>
                <div className="text-sm text-[var(--text-muted)]">Select & Upload</div>
              </div>
              <div>
                <div className="text-2xl mb-2">⬡</div>
                <div className="text-sm text-[var(--text-muted)]">Stored on Arweave</div>
              </div>
            </div>
          </div>
        ) : (
          <ImageGrid
            images={images}
            onImageClick={setSelectedImage}
            onUpload={handleUploadComplete}
          />
        )}
      </main>

      {/* Arweave Footer */}
      <div className="fixed bottom-0 right-0 p-3 z-50">
        <div className="flex items-center gap-2 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-lg px-3 py-1.5 text-xs font-mono text-[var(--text-muted)] shadow-lg">
          <span className="text-[var(--accent)]">⬡</span>
          <span>Arweave</span>
        </div>
      </div>

      {showConnect && (
        <ConnectModal
          apiUrl={API_URL}
          onClose={() => setShowConnect(false)}
          onConnected={handleConnected}
        />
      )}

      {showSettings && user && (
        <SettingsModal
          user={user}
          onClose={() => setShowSettings(false)}
        />
      )}

      {selectedImage && (
        <UploadModal
          image={selectedImage}
          apiUrl={API_URL}
          token={localStorage.getItem('oi_token') || ''}
          onClose={() => setSelectedImage(null)}
          onComplete={handleUploadComplete}
        />
      )}
    </div>
  );
}
