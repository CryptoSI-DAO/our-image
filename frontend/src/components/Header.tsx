'use client';

interface HeaderProps {
  user: import('@/types').User | null;
  onConnect: () => void;
  onSettings: () => void;
  onLogout: () => void;
}

export default function Header({ user, onConnect, onSettings, onLogout }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 bg-[var(--bg-primary)]/95 backdrop-blur-sm border-b border-[var(--border-color)]">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">🖼️</span>
          <span className="font-bold text-lg">OurImage</span>
        </div>

        {user ? (
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-[var(--text-muted)]">Credits:</span>
              <span className="font-semibold text-[var(--accent)]">{user.credits_balance}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-[var(--text-secondary)]">@{user.ig_username}</span>
              <button
                onClick={onSettings}
                className="p-2 hover:bg-[var(--bg-card)] rounded-lg transition-colors text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                title="Settings"
              >
                ⚙️
              </button>
              <button
                onClick={onLogout}
                className="text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={onConnect}
            className="px-4 py-2 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-medium rounded-lg transition-colors text-sm"
          >
            Connect Instagram
          </button>
        )}
      </div>
    </header>
  );
}
