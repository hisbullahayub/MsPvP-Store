import { useState } from 'react';
import { ArrowDownRight, Check, Copy, ExternalLink } from 'lucide-react';
import { AnimatedMSLogo } from './AnimatedMSLogo';
import {
  DISCORD_URL,
  HERO_BG_IMAGE,
  JAVA_VERSION_LABEL,
  RoutePath,
  SERVER_IP,
  STORE_DOMAIN,
} from '../data/storeData';

interface HeroProps {
  onNavigate: (route: RoutePath) => void;
}

export function Hero({ onNavigate }: HeroProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyIp = async () => {
    try {
      await navigator.clipboard.writeText(SERVER_IP);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-sky-400/15 bg-[#060d18]"
    >
      {/* Hero PvP Duel Background with contrast scrim */}
      <div className="absolute inset-0 pointer-events-none">
        <img
          src={HERO_BG_IMAGE}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#060d18]/75 via-[#060d18]/65 to-[#060d18]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#060d18] via-[#060d18]/75 to-sky-950/25" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 pt-10 pb-10 sm:pt-14 sm:pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-center">
          <div className="lg:col-span-7 space-y-5 sm:space-y-6">
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-sky-300/90">
              <span>{STORE_DOMAIN}</span>
              <span aria-hidden="true" className="text-sky-500/50">·</span>
              <span>{JAVA_VERSION_LABEL}</span>
              <span aria-hidden="true" className="text-sky-500/50">·</span>
              <span>Practice PvP &amp; Lifesteal</span>
            </div>

            <h1
              className="font-display font-extrabold tracking-tight text-white leading-[1.08] max-w-2xl"
              style={{
                fontSize: 'clamp(2.15rem, 4.2vw, 3.65rem)',
                textWrap: 'balance',
              }}
            >
              Competitive Minecraft PvP on{' '}
              <span className="bg-gradient-to-r from-sky-300 via-sky-400 to-blue-400 bg-clip-text text-transparent">
                {SERVER_IP}
              </span>
            </h1>

            <p className="max-w-xl text-sm sm:text-lg text-slate-300 leading-relaxed">
              Built exclusively for Java Edition ({JAVA_VERSION_LABEL}). Jump into ranked
              duels, climb the seasonal PvP ladder, or unlock lifetime ranks on the official
              MSPVP store.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('/ranks')}
                className="inline-flex items-center gap-2 rounded-lg bg-sky-500 hover:bg-sky-400 active:scale-[0.98] px-5 py-3 text-sm font-semibold text-slate-950 transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
              >
                <span>Open Ranks Store</span>
                <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={handleCopyIp}
                className="inline-flex items-center gap-2 rounded-lg border border-sky-400/30 bg-[#0d1c32]/90 hover:bg-[#122645] hover:border-sky-400/60 px-4 py-3 text-sm font-mono font-semibold text-sky-200 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-sky-400" aria-hidden="true" />
                    <span>Copied {SERVER_IP}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-sky-400" aria-hidden="true" />
                    <span>{SERVER_IP}</span>
                  </>
                )}
              </button>

              <a
                href={DISCORD_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#0a1526]/80 hover:border-sky-400/40 hover:text-sky-300 px-4 py-3 text-sm font-medium text-slate-200 transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                <span>Discord</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col items-center justify-center py-2 lg:py-0">
            <AnimatedMSLogo size="hero" />
          </div>
        </div>

        {/* Full-width 4-column server info strip */}
        <div className="mt-8 sm:mt-10 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 border-t border-sky-400/15 pt-6">
          <div className="rounded-xl bg-[#0b182c]/85 border border-sky-400/10 px-3.5 sm:px-4 py-3">
            <p className="text-xs text-slate-400">Java Server IP</p>
            <p className="mt-0.5 font-mono text-sm font-semibold text-sky-300 truncate">
              {SERVER_IP}
            </p>
          </div>
          <div className="rounded-xl bg-[#0b182c]/85 border border-sky-400/10 px-3.5 sm:px-4 py-3">
            <p className="text-xs text-slate-400">Edition &amp; Versions</p>
            <p className="mt-0.5 font-mono text-sm font-semibold text-white truncate">
              {JAVA_VERSION_LABEL}
            </p>
          </div>
          <div className="rounded-xl bg-[#0b182c]/85 border border-sky-400/10 px-3.5 sm:px-4 py-3">
            <p className="text-xs text-slate-400">Rank Delivery</p>
            <p className="mt-0.5 text-sm font-semibold text-white tabular-nums">
              1–3 Min Auto Claim
            </p>
          </div>
          <div className="rounded-xl bg-[#0b182c]/85 border border-sky-400/10 px-3.5 sm:px-4 py-3">
            <p className="text-xs text-slate-400">Promo Code</p>
            <p className="mt-0.5 font-mono text-sm font-semibold text-sky-300">
              Code: MSPVP10
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
