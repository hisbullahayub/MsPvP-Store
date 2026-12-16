import { useState } from 'react';
import { Check, Info, Search, ShoppingCart, UserCheck } from 'lucide-react';
import {
  CURRENCY_CONFIG,
  CurrencyCode,
  RANK_PACKAGES,
  RankPackage,
  formatPrice,
} from '../data/storeData';
import { PackageVisual } from './PackageVisual';
import { PlayerAvatar } from './PlayerAvatar';

interface StoreCatalogProps {
  playerIgn: string;
  onSetPlayerIgn: (ign: string) => void;
  currency: CurrencyCode;
  onChangeCurrency: (c: CurrencyCode) => void;
  currentOwnedRankId: string;
  onChangeOwnedRankId: (rankId: string) => void;
  onAddToCart: (pkg: RankPackage, unitPriceUsd: number, upgradedFrom?: string) => void;
  onSelectPackage: (pkg: RankPackage, unitPriceUsd: number, upgradedFrom?: string) => void;
}

export function getEffectiveRankPrice(
  pkg: RankPackage,
  currentOwnedRankId: string
): { effectiveUsd: number; upgradedFromLabel?: string; alreadyOwned: boolean } {
  if (!currentOwnedRankId || currentOwnedRankId === 'none') {
    return { effectiveUsd: pkg.priceUsd, alreadyOwned: false };
  }
  const owned = RANK_PACKAGES.find((r) => r.id === currentOwnedRankId);
  if (!owned) return { effectiveUsd: pkg.priceUsd, alreadyOwned: false };
  if (owned.tierOrder >= pkg.tierOrder) {
    return { effectiveUsd: pkg.priceUsd, alreadyOwned: true };
  }
  const diff = Math.max(1.99, Number((pkg.priceUsd - owned.priceUsd).toFixed(2)));
  return { effectiveUsd: diff, upgradedFromLabel: owned.title, alreadyOwned: false };
}

export function StoreCatalog({
  playerIgn,
  onSetPlayerIgn,
  currency,
  onChangeCurrency,
  currentOwnedRankId,
  onChangeOwnedRankId,
  onAddToCart,
  onSelectPackage,
}: StoreCatalogProps) {
  const [ignInput, setIgnInput] = useState(playerIgn);
  const [searchQuery, setSearchQuery] = useState('');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const handleIgnSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSetPlayerIgn(ignInput.trim());
  };

  const handleQuickAdd = (
    pkg: RankPackage,
    effectiveUsd: number,
    upgradedFromLabel?: string
  ) => {
    onAddToCart(pkg, effectiveUsd, upgradedFromLabel);
    setJustAddedId(pkg.id);
    setTimeout(() => {
      setJustAddedId((curr) => (curr === pkg.id ? null : curr));
    }, 1200);
  };

  const filteredPackages = RANK_PACKAGES.filter((pkg) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      pkg.title.toLowerCase().includes(q) ||
      pkg.shortDesc.toLowerCase().includes(q) ||
      pkg.tagPrefix.toLowerCase().includes(q)
    );
  });

  return (
    <section id="catalog" className="mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-14">
      {/* Player Login & Upgrade Utility Bar */}
      <div className="rounded-2xl bg-[#0b182c] border border-sky-400/15 p-4 sm:p-5 mb-8 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <form
            onSubmit={handleIgnSubmit}
            className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1"
          >
            <div className="flex items-center gap-3 shrink-0">
              <PlayerAvatar username={playerIgn} size={40} />
              <div>
                <p className="text-xs text-slate-400">Active Minecraft Player</p>
                <p className="text-sm font-semibold text-white">
                  {playerIgn ? playerIgn : 'Not logged in'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-1 max-w-md sm:ml-2">
              <input
                type="text"
                value={ignInput}
                onChange={(e) => setIgnInput(e.target.value)}
                placeholder="Enter Java IGN..."
                maxLength={20}
                aria-label="Minecraft Username"
                className="w-full rounded-lg border border-sky-400/20 bg-[#060d18] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 px-4 py-2 text-sm font-semibold text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <UserCheck className="w-4 h-4" aria-hidden="true" />
                <span>{playerIgn ? 'Update' : 'Login'}</span>
              </button>
            </div>
          </form>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:w-52">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter ranks..."
                aria-label="Search ranks"
                className="w-full rounded-lg border border-sky-400/20 bg-[#060d18] pl-9 pr-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </div>

            <div
              className="flex items-center gap-1 rounded-lg bg-[#060d18] border border-sky-400/20 p-1"
              role="group"
              aria-label="Currency selector"
            >
              {(Object.keys(CURRENCY_CONFIG) as CurrencyCode[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeCurrency(code)}
                  className={`px-2.5 py-1.5 text-xs font-mono font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    currency === code
                      ? 'bg-sky-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Current Owned Rank Upgrade Calculator Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-sky-400/10 pt-3.5">
          <p className="text-xs text-slate-300">
            Already own a rank on <span className="font-mono text-sky-300">mspvp.net</span>?
            Select it to calculate instant upgrade discounts:
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'none', label: 'No Rank' },
              ...RANK_PACKAGES.slice(0, 3).map((r) => ({ id: r.id, label: r.title })),
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeOwnedRankId(opt.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  currentOwnedRankId === opt.id
                    ? 'bg-sky-500 text-slate-950'
                    : 'bg-[#060d18] border border-sky-400/20 text-slate-300 hover:border-sky-400/45'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Section Heading */}
      <div className="mb-8">
        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
          Network Ranks
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Permanent lifetime ranks usable across Practice PvP, Duels, FFA, and Lifesteal SMP.
        </p>
      </div>

      {/* Ranks Grid */}
      {filteredPackages.length === 0 ? (
        <div className="rounded-2xl border border-sky-400/15 bg-[#0b182c] px-6 py-12 text-center">
          <p className="text-base font-semibold text-white">No ranks matched your search</p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="mt-4 rounded-lg bg-sky-500 hover:bg-sky-400 px-4 py-2 text-sm font-semibold text-slate-950 cursor-pointer"
          >
            Show All Ranks
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredPackages.map((pkg) => {
            const isAdded = justAddedId === pkg.id;
            const { effectiveUsd, upgradedFromLabel, alreadyOwned } = getEffectiveRankPrice(
              pkg,
              currentOwnedRankId
            );

            return (
              <article
                key={pkg.id}
                className="group flex flex-col overflow-hidden rounded-2xl bg-[#0b182c] border border-sky-400/15 transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-400/40"
              >
                <PackageVisual pkg={pkg} />

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center gap-2 text-xs font-medium text-sky-300/80">
                    <span>Ranks</span>
                    <span aria-hidden="true" className="text-slate-600">·</span>
                    <span className="text-slate-400">
                      {upgradedFromLabel ? `Upgrade` : pkg.duration}
                    </span>
                  </div>

                  <h3 className="mt-1.5 font-display text-lg font-bold text-white">
                    {pkg.title}
                  </h3>

                  <p className="mt-1.5 text-sm text-slate-400 line-clamp-2 flex-1">
                    {pkg.shortDesc}
                  </p>

                  <div className="mt-5 flex items-center justify-between gap-2 border-t border-sky-400/10 pt-4">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-mono text-lg font-bold text-white tabular-nums">
                        {formatPrice(effectiveUsd, currency)}
                      </span>
                      {effectiveUsd < pkg.priceUsd && (
                        <span className="font-mono text-xs text-slate-500 line-through tabular-nums">
                          {formatPrice(pkg.priceUsd, currency)}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onSelectPackage(pkg, effectiveUsd, upgradedFromLabel)}
                        aria-label={`View perks for ${pkg.title}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-sky-400/25 bg-[#071120] hover:border-sky-400/60 hover:text-sky-300 px-2.5 py-2 text-xs font-semibold text-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Info className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Perks</span>
                      </button>

                      <button
                        type="button"
                        disabled={alreadyOwned}
                        onClick={() => handleQuickAdd(pkg, effectiveUsd, upgradedFromLabel)}
                        className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          alreadyOwned
                            ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                            : isAdded
                              ? 'bg-sky-300 text-slate-950 cursor-pointer'
                              : 'bg-sky-500 hover:bg-sky-400 text-slate-950 cursor-pointer'
                        }`}
                      >
                        {alreadyOwned ? (
                          <span>Owned</span>
                        ) : isAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Add</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
