import { useState } from 'react';
import { RankPackage } from '../data/storeData';

interface PackageVisualProps {
  pkg: RankPackage;
}

export function PackageVisual({ pkg }: PackageVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const showGeneratedImage = Boolean(pkg.imageUrl) && !imgFailed;

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#081324]">
      {showGeneratedImage ? (
        <>
          <img
            src={pkg.imageUrl}
            alt={pkg.title}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b182c] via-[#0b182c]/30 to-transparent" />
        </>
      ) : (
        <div
          className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0b1c36] via-[#071326] to-[#0d274a]"
          aria-hidden="true"
        >
          <span
            className="font-display text-3xl font-extrabold tracking-tight"
            style={{ color: pkg.accentHex }}
          >
            {pkg.tagPrefix}
          </span>
        </div>
      )}

      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
        <span
          className="font-mono text-xs font-bold tracking-wide px-2.5 py-1 rounded-md bg-[#060d18]/85 border border-sky-400/35 backdrop-blur-sm"
          style={{ color: pkg.accentHex }}
        >
          {pkg.tagPrefix}
        </span>
        {pkg.featuredNote && (
          <span className="text-xs font-semibold text-sky-200 bg-sky-500/20 border border-sky-400/35 px-2 py-0.5 rounded-md backdrop-blur-sm">
            {pkg.featuredNote}
          </span>
        )}
      </div>
    </div>
  );
}
