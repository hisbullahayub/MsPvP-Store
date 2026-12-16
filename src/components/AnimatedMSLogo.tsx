import { useEffect, useRef, useState } from 'react';

interface AnimatedMSLogoProps {
  size?: 'nav' | 'hero';
  className?: string;
}

const RAW_LOGO_PATH = '/assets/aistudio/ms-logo_68a1316f.png';

/**
 * Keys out contiguous near-white outer background pixels starting from image corners
 * using BFS flood-fill so internal white metallic highlights on the MS letters stay crisp.
 */
function useTransparentMSLogo(src: string): string {
  const [processedSrc, setProcessedSrc] = useState<string>(src);

  useEffect(() => {
    let active = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = src;

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const w = img.naturalWidth || 512;
        const h = img.naturalHeight || 512;
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.drawImage(img, 0, 0, w, h);
        const imgData = ctx.getImageData(0, 0, w, h);
        const data = imgData.data;

        const visited = new Uint8Array(w * h);
        const queue = new Int32Array(w * h);
        let head = 0;
        let tail = 0;

        const isNearWhite = (idx: number) => {
          const p = idx * 4;
          const r = data[p];
          const g = data[p + 1];
          const b = data[p + 2];
          return r >= 235 && g >= 235 && b >= 235;
        };

        const seedCorners = [0, w - 1, (h - 1) * w, h * w - 1];
        for (const seed of seedCorners) {
          if (!visited[seed] && isNearWhite(seed)) {
            visited[seed] = 1;
            queue[tail++] = seed;
          }
        }

        while (head < tail) {
          const curr = queue[head++];
          const p = curr * 4;
          data[p + 3] = 0;

          const x = curr % w;
          const y = (curr - x) / w;

          if (x > 0) {
            const left = curr - 1;
            if (!visited[left] && isNearWhite(left)) {
              visited[left] = 1;
              queue[tail++] = left;
            }
          }
          if (x < w - 1) {
            const right = curr + 1;
            if (!visited[right] && isNearWhite(right)) {
              visited[right] = 1;
              queue[tail++] = right;
            }
          }
          if (y > 0) {
            const up = curr - w;
            if (!visited[up] && isNearWhite(up)) {
              visited[up] = 1;
              queue[tail++] = up;
            }
          }
          if (y < h - 1) {
            const down = curr + w;
            if (!visited[down] && isNearWhite(down)) {
              visited[down] = 1;
              queue[tail++] = down;
            }
          }
        }

        // Anti-aliased 1px edge softening on border pixels adjacent to transparent background
        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const idx = y * w + x;
            if (visited[idx]) continue;
            if (
              visited[idx - 1] ||
              visited[idx + 1] ||
              visited[idx - w] ||
              visited[idx + w]
            ) {
              const p = idx * 4;
              const minChannel = Math.min(data[p], data[p + 1], data[p + 2]);
              if (minChannel > 195) {
                const alphaScale = Math.max(0, 1 - (minChannel - 195) / 48);
                data[p + 3] = Math.round(data[p + 3] * alphaScale);
              }
            }
          }
        }

        ctx.putImageData(imgData, 0, 0);
        const resultUrl = canvas.toDataURL('image/png');
        if (active) setProcessedSrc(resultUrl);
      } catch {
        // Keep raw src fallback if canvas processing fails
      }
    };

    return () => {
      active = false;
    };
  }, [src]);

  return processedSrc;
}

export function AnimatedMSLogo({ size = 'hero', className = '' }: AnimatedMSLogoProps) {
  const logoSrc = useTransparentMSLogo(RAW_LOGO_PATH);
  const containerRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (size !== 'hero' || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-py * 16).toFixed(2)),
      ry: Number((px * 18).toFixed(2)),
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  if (size === 'nav') {
    return (
      <div className={`relative flex items-center justify-center w-10 h-10 shrink-0 ${className}`}>
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-sky-400/25 blur-md animate-ms-aura"
        />
        <img
          src={logoSrc}
          alt="MSPVP Logo"
          referrerPolicy="no-referrer"
          className="relative z-10 w-10 h-10 object-contain drop-shadow-[0_0_10px_rgba(56,189,248,0.65)] transition-transform duration-200 hover:scale-110"
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative flex items-center justify-center select-none ${className}`}
      style={{ perspective: '900px' }}
    >
      {/* Ambient pulsing azure aura */}
      <div
        aria-hidden="true"
        className="absolute w-72 h-72 sm:w-88 sm:h-88 rounded-full bg-radial from-sky-400/30 via-blue-600/15 to-transparent blur-3xl animate-ms-aura pointer-events-none"
      />

      {/* Subtle orbital ring */}
      <div
        aria-hidden="true"
        className="absolute w-64 h-64 sm:w-80 sm:h-80 rounded-full border border-sky-400/20 animate-ms-orbit pointer-events-none"
      >
        <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-sky-400 shadow-[0_0_14px_#38bdf8]" />
        <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-blue-400 shadow-[0_0_10px_#60a5fa]" />
      </div>

      {/* 3D floating & interactive tilt wrapper */}
      <div
        className="relative z-10 transition-transform duration-200 ease-out"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        <div className="relative overflow-hidden rounded-3xl p-2 animate-ms-float">
          <img
            src={logoSrc}
            alt="MSPVP Animated Emblem"
            referrerPolicy="no-referrer"
            className="w-56 h-56 sm:w-72 sm:h-72 object-contain drop-shadow-[0_14px_32px_rgba(14,165,233,0.45)]"
          />
          {/* Specular sheen sweep */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent animate-ms-sheen"
          />
        </div>
      </div>
    </div>
  );
}
