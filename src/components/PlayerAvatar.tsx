import { useState } from 'react';

interface PlayerAvatarProps {
  username: string;
  size?: number;
  className?: string;
}

export function PlayerAvatar({ username, size = 36, className = '' }: PlayerAvatarProps) {
  const [failed, setFailed] = useState(false);
  const cleanName = username.trim();

  if (!cleanName || failed) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`flex items-center justify-center rounded-lg bg-sky-950/90 border border-sky-400/30 shrink-0 ${className}`}
        aria-label={cleanName ? `${cleanName} avatar` : 'Guest player avatar'}
      >
        <svg
          viewBox="0 0 16 16"
          className="w-3/4 h-3/4"
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          <rect width="16" height="16" fill="#0c4a6e" />
          <rect x="0" y="0" width="16" height="4" fill="#0284c7" />
          <rect x="2" y="2" width="12" height="2" fill="#38bdf8" />
          <rect x="3" y="6" width="3" height="2" fill="#e0f2fe" />
          <rect x="10" y="6" width="3" height="2" fill="#e0f2fe" />
          <rect x="4" y="6" width="2" height="2" fill="#0f172a" />
          <rect x="10" y="6" width="2" height="2" fill="#0f172a" />
          <rect x="6" y="10" width="4" height="2" fill="#7dd3fc" />
          <rect x="5" y="12" width="6" height="2" fill="#38bdf8" />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={`https://mc-heads.net/avatar/${encodeURIComponent(cleanName)}/${size}`}
      alt={`${cleanName} Minecraft head`}
      width={size}
      height={size}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`rounded-lg border border-sky-400/30 bg-sky-950 object-cover shrink-0 ${className}`}
    />
  );
}
