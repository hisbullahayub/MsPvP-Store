import { useState } from "react";

interface AnimatedLogoProps {
  variant?: "hero" | "nav" | "modal";
  className?: string;
}

export function AnimatedLogo({ variant = "hero", className = "" }: AnimatedLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (variant === "nav") {
    return (
      <div className={`relative flex h-9 w-9 shrink-0 items-center justify-center ${className}`}>
        {!imgFailed ? (
          <img
            src="/assets/aistudio/ms-logo_68a1316f.png"
            alt="MS PvP"
            width={36}
            height={36}
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-9 w-9 object-contain transition-transform duration-150 group-hover:scale-105"
          />
        ) : (
          <span className="font-display text-sm font-extrabold tracking-tight text-sky-400">MS</span>
        )}
      </div>
    );
  }

  if (variant === "modal") {
    return (
      <div className={`relative inline-flex items-center justify-center ${className}`}>
        {!imgFailed ? (
          <img
            src="/assets/aistudio/ms-logo_68a1316f.png"
            alt="MS PvP"
            width={48}
            height={48}
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="animate-ms-float h-12 w-12 object-contain"
          />
        ) : (
          <span className="font-display text-xl font-extrabold text-sky-400">MS</span>
        )}
      </div>
    );
  }

  return (
    <div className={`relative mx-auto flex h-32 w-32 items-center justify-center select-none sm:h-40 sm:w-40 ${className}`}>
      {/* Static radial glow — zero CSS blur filter cost */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(14,165,233,0.22) 0%, rgba(14,165,233,0) 68%)",
        }}
      />
      <div className="relative flex h-full w-full items-center justify-center rounded-full border border-sky-400/20 bg-[var(--surface)]/50 transition-transform duration-200 hover:scale-[1.03]">
        {!imgFailed ? (
          <img
            src="/assets/aistudio/ms-logo_68a1316f.png"
            alt="MS PvP Official Logo"
            width={144}
            height={144}
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="animate-ms-float relative h-28 w-28 object-contain sm:h-34 sm:w-34"
          />
        ) : (
          <div className="animate-ms-float flex h-24 w-24 items-center justify-center rounded-full border border-sky-400/40 bg-sky-500/10 font-display text-3xl font-extrabold text-sky-400">
            MS
          </div>
        )}
      </div>
    </div>
  );
}
