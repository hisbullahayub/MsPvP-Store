import { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  Crown,
  ShieldCheck,
  Swords,
  Tag,
  Trophy,
  Users,
} from 'lucide-react';
import {
  COUPON_CODES,
  COMMUNITY_GOAL,
  CurrencyCode,
  GAMEMODE_GUIDES,
  JAVA_VERSION_LABEL,
  RoutePath,
  SERVER_IP,
  WEEKLY_EVENTS,
  formatPrice,
} from '../data/storeData';

interface HomeShowcaseProps {
  currency: CurrencyCode;
  onNavigate: (route: RoutePath) => void;
}

export function HomeShowcase({ currency, onNavigate }: HomeShowcaseProps) {
  const [selectedModeId, setSelectedModeId] = useState(GAMEMODE_GUIDES[0].id);
  const [voucherInput, setVoucherInput] = useState('');
  const [voucherStatus, setVoucherStatus] = useState<{
    valid: boolean;
    message: string;
  } | null>(null);

  const activeMode =
    GAMEMODE_GUIDES.find((m) => m.id === selectedModeId) ?? GAMEMODE_GUIDES[0];

  const goalPct = Math.min(
    100,
    Math.round((COMMUNITY_GOAL.raisedUsd / COMMUNITY_GOAL.targetUsd) * 100)
  );

  const handleCheckVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    const code = voucherInput.trim().toUpperCase();
    if (!code) return;
    if (COUPON_CODES[code]) {
      setVoucherStatus({
        valid: true,
        message: `${code} is active: ${COUPON_CODES[code].label}. Apply it at checkout!`,
      });
    } else {
      setVoucherStatus({
        valid: false,
        message: 'Code not recognized. Try MSPVP10, BLUE15, or KAZE10.',
      });
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-16 space-y-14">
      {/* 1. Quick Portal Cards (Home -> Ranks / Leaderboard / Community) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <button
          type="button"
          onClick={() => onNavigate('/ranks')}
          className="group text-left rounded-2xl bg-[#0b182c]/95 border border-sky-400/20 hover:border-sky-400/50 p-5 sm:p-6 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <Crown className="w-6 h-6 text-sky-400" aria-hidden="true" />
            <ArrowRight
              className="w-4 h-4 text-slate-400 group-hover:text-sky-300 group-hover:translate-x-0.5 transition-transform"
              aria-hidden="true"
            />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-white">
            Network Ranks
          </h2>
          <p className="mt-1.5 text-sm text-slate-400">
            Browse VIP, MVP, MVP+, and MS+ Legend ranks with automatic upgrade pricing.
          </p>
          <p className="mt-3 font-mono text-xs font-semibold text-sky-300">
            store.mspvp.net/ranks
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('/leaderboard')}
          className="group text-left rounded-2xl bg-[#0b182c]/95 border border-sky-400/20 hover:border-sky-400/50 p-5 sm:p-6 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <Trophy className="w-6 h-6 text-sky-400" aria-hidden="true" />
            <ArrowRight
              className="w-4 h-4 text-slate-400 group-hover:text-sky-300 group-hover:translate-x-0.5 transition-transform"
              aria-hidden="true"
            />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-white">
            PvP Leaderboard &amp; Donors
          </h2>
          <p className="mt-1.5 text-sm text-slate-400">
            View top ELO Practice fighters across Nodebuff &amp; Crystal plus top rank supporters.
          </p>
          <p className="mt-3 font-mono text-xs font-semibold text-sky-300">
            store.mspvp.net/leaderboard
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('/community')}
          className="group text-left rounded-2xl bg-[#0b182c]/95 border border-sky-400/20 hover:border-sky-400/50 p-5 sm:p-6 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <Users className="w-6 h-6 text-sky-400" aria-hidden="true" />
            <ArrowRight
              className="w-4 h-4 text-slate-400 group-hover:text-sky-300 group-hover:translate-x-0.5 transition-transform"
              aria-hidden="true"
            />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-white">
            Community &amp; Receipts
          </h2>
          <p className="mt-1.5 text-sm text-slate-400">
            Track the monthly tournament goal, staff team, and look up store order receipts.
          </p>
          <p className="mt-3 font-mono text-xs font-semibold text-sky-300">
            store.mspvp.net/community
          </p>
        </button>
      </div>

      {/* 2. Interactive Gamemode Explorer (Home-specific content) */}
      <section className="rounded-2xl bg-[#0b182c]/95 border border-sky-400/15 p-5 sm:p-7 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-300">
              <Swords className="w-4 h-4" aria-hidden="true" />
              <span>Realms on {SERVER_IP}</span>
            </div>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
              Explore Competitive Gamemodes
            </h2>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#060d18] border border-sky-400/15 p-1.5"
            role="tablist"
            aria-label="Gamemode selector"
          >
            {GAMEMODE_GUIDES.map((mode) => (
              <button
                key={mode.id}
                type="button"
                role="tab"
                aria-selected={selectedModeId === mode.id}
                onClick={() => setSelectedModeId(mode.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedModeId === mode.id
                    ? 'bg-sky-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {mode.name.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start border-t border-sky-400/10 pt-6">
          <div className="lg:col-span-7 space-y-3">
            <p className="text-xs font-medium text-sky-300">{activeMode.tagline}</p>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
              {activeMode.name}
            </h3>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {activeMode.summary}
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('/ranks')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-300 hover:text-sky-200 cursor-pointer"
              >
                <span>See Rank Perks for {activeMode.name}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4 rounded-xl bg-[#060d18] border border-sky-400/15 p-4">
            <div>
              <p className="text-xs font-semibold text-slate-400">Featured Kits &amp; Queues</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {activeMode.kits.map((kit) => (
                  <div
                    key={kit}
                    className="rounded-lg bg-[#0b182c] border border-sky-400/10 px-3 py-2 text-xs font-mono font-semibold text-sky-200"
                  >
                    {kit}
                  </div>
                ))}
              </div>
            </div>
            <div className="border-t border-sky-400/10 pt-3">
              <p className="text-xs font-semibold text-sky-300">Rank Advantage</p>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                {activeMode.rankBenefit}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Weekly Events + Voucher Checker + How to Connect Java 1.8 x 26.3 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Weekly Tournaments */}
        <div className="lg:col-span-6 rounded-2xl bg-[#0b182c]/95 border border-sky-400/15 p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-sky-300">
            <Calendar className="w-4 h-4" aria-hidden="true" />
            <span>Weekly Arena Schedule</span>
          </div>
          <h3 className="font-display text-xl font-bold text-white">
            Tournaments &amp; Events
          </h3>
          <ul className="divide-y divide-sky-400/10 text-sm">
            {WEEKLY_EVENTS.map((ev) => (
              <li key={ev.title} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <div>
                  <p className="font-semibold text-white">{ev.title}</p>
                  <p className="text-xs text-slate-400">
                    {ev.day} · {ev.mode}
                  </p>
                </div>
                <span className="font-mono text-xs font-semibold text-sky-300">
                  {ev.reward}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right Stack: Voucher Tester + Connection Guide + Monthly Goal */}
        <div className="lg:col-span-6 space-y-6">
          {/* Promo / Voucher Code Tester */}
          <div className="rounded-2xl bg-[#0b182c]/95 border border-sky-400/15 p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-300">
              <Tag className="w-4 h-4" aria-hidden="true" />
              <span>Promo &amp; Creator Code Checker</span>
            </div>
            <form onSubmit={handleCheckVoucher} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={voucherInput}
                onChange={(e) => setVoucherInput(e.target.value)}
                placeholder="Test a promo code (e.g. MSPVP10)..."
                className="flex-1 rounded-lg border border-sky-400/20 bg-[#060d18] px-3.5 py-2 text-sm font-mono text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-lg bg-sky-500 hover:bg-sky-400 px-4 py-2 text-sm font-semibold text-slate-950 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Verify Code
              </button>
            </form>
            {voucherStatus && (
              <p
                className={`text-xs flex items-center gap-1.5 ${
                  voucherStatus.valid ? 'text-sky-300' : 'text-rose-400'
                }`}
              >
                {voucherStatus.valid && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                <span>{voucherStatus.message}</span>
              </p>
            )}
          </div>

          {/* Java Connection & Monthly Goal */}
          <div className="rounded-2xl bg-[#0b182c]/95 border border-sky-400/15 p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-sky-300">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Java Edition Only · {JAVA_VERSION_LABEL}</span>
                </div>
                <p className="mt-1 text-sm text-slate-300">
                  Add server <span className="font-mono font-semibold text-white">{SERVER_IP}</span>{' '}
                  in Minecraft Java Multiplayer.
                </p>
              </div>
            </div>

            <div className="border-t border-sky-400/10 pt-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Monthly Node &amp; Prize Goal</span>
                <span className="font-mono font-semibold text-sky-300 tabular-nums">
                  {formatPrice(COMMUNITY_GOAL.raisedUsd, currency)} /{' '}
                  {formatPrice(COMMUNITY_GOAL.targetUsd, currency)} ({goalPct}%)
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#060d18] border border-sky-400/15">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-500 to-blue-400"
                  style={{ width: `${goalPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
