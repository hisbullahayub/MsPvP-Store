import { useState, useEffect } from "react";

interface MinecraftAvatarProps {
  username?: string;
  size?: number;
  className?: string;
}

const VALID_MC_NAME = /^[A-Za-z0-9_]{3,16}$/;

export function MinecraftAvatar({ username = "", size = 40, className = "" }: MinecraftAvatarProps) {
  const clean = username.trim();
  const isValid = VALID_MC_NAME.test(clean);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [clean]);

  if (!isValid || failed) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`flex shrink-0 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface-raised)] text-[var(--muted)] ${className}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current opacity-70">
          <path d="M4 4h16v16H4V4zm3 5v3h3V9H7zm7 0v3h3V9h-3zm-5 6v2h6v-2H9z" />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={`https://mc-heads.net/avatar/${encodeURIComponent(clean)}/${Math.max(size * 2, 64)}`}
      alt={`${clean} Minecraft avatar`}
      width={size}
      height={size}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`shrink-0 rounded-lg border border-[var(--line)] bg-[var(--surface-raised)] object-cover ${className}`}
    />
  );
}
