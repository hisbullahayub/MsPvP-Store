import { useState } from 'react';
import { Check, MessageSquare, Minus } from 'lucide-react';
import { CurrencyCode, RANK_PACKAGES, formatPrice } from '../data/storeData';
import { PlayerAvatar } from './PlayerAvatar';

interface RankFeaturesToolkitProps {
  playerIgn: string;
  currency: CurrencyCode;
}

export function RankFeaturesToolkit({ playerIgn, currency }: RankFeaturesToolkitProps) {
  const [previewRankId, setPreviewRankId] = useState(RANK_PACKAGES[3].id);
  const [chatMessage, setChatMessage] = useState('gg wp! queue duels @ spawn');

  const activeRank = RANK_PACKAGES.find((r) => r.id === previewRankId) ?? RANK_PACKAGES[0];
  const displayIgn = playerIgn.trim() || 'PlayerIGN';

  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-16 space-y-12">
      {/* Feature: In-Game Chat & Tablist Previewer */}
      <div className="rounded-2xl bg-[#0b182c] border border-sky-400/15 p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-300">
              <MessageSquare className="w-4 h-4" aria-hidden="true" />
              <span>In-Game Chat &amp; Tablist Preview</span>
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
              Preview Your Rank Tag Live
            </h3>
            <p className="text-sm text-slate-400">
              Switch ranks below or type a message to see how your prefix appears in chat and
              on the mspvp.net tablist.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {RANK_PACKAGES.map((rank) => (
              <button
                key={rank.id}
                type="button"
                onClick={() => setPreviewRankId(rank.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  previewRankId === rank.id
                    ? 'bg-sky-500 text-slate-950'
                    : 'bg-[#060d18] border border-sky-400/20 text-slate-300 hover:border-sky-400/50'
                }`}
              >
                {rank.tagPrefix}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-5">
            <input
              type="text"
              value={chatMessage}
              onChange={(e) => setChatMessage(e.target.value)}
              maxLength={80}
              placeholder="Type a sample in-game chat message..."
              aria-label="Sample in-game chat message"
              className="w-full rounded-lg border border-sky-400/20 bg-[#060d18] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
            />
          </div>

          <div className="lg:col-span-7 rounded-xl bg-[#050a12] border border-sky-400/20 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0 font-mono text-sm">
              <PlayerAvatar username={displayIgn} size={26} />
              <span className="font-bold shrink-0" style={{ color: activeRank.accentHex }}>
                {activeRank.tagPrefix}
              </span>
              <span className="font-semibold text-white shrink-0">{displayIgn}:</span>
              <span className="text-slate-200 truncate">{chatMessage || '...'}</span>
            </div>
            <span className="text-[11px] font-mono text-slate-400 shrink-0">
              Tablist: {activeRank.tagPrefix} {displayIgn}
            </span>
          </div>
        </div>
      </div>

      {/* Feature: Side-by-Side Rank Perks Comparison Matrix */}
      <div className="space-y-4">
        <div>
          <h3 className="font-display text-2xl font-bold tracking-tight text-white">
            Rank Comparison Matrix
          </h3>
          <p className="mt-1 text-sm text-slate-400">
            Compare limits, cooldowns, and utility commands across every MSPVP tier.
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl bg-[#0b182c] border border-sky-400/15">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-sky-400/15 bg-[#071120]">
                <th className="py-3.5 px-4 font-semibold text-slate-300">Feature / Perk</th>
                {RANK_PACKAGES.map((rank) => (
                  <th key={rank.id} className="py-3.5 px-4 font-display font-bold text-white">
                    <span style={{ color: rank.accentHex }}>{rank.tagPrefix}</span>{' '}
                    <span>{rank.title.replace(' Rank', '')}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-400/10">
              <tr>
                <td className="py-3 px-4 text-slate-300">Lifetime Price</td>
                {RANK_PACKAGES.map((rank) => (
                  <td key={rank.id} className="py-3 px-4 font-mono font-semibold text-sky-300 tabular-nums">
                    {formatPrice(rank.priceUsd, currency)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 text-slate-300">Lifesteal Sethomes</td>
                {RANK_PACKAGES.map((rank) => (
                  <td key={rank.id} className="py-3 px-4 font-mono text-white tabular-nums">
                    {rank.homes}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 text-slate-300">Player Vaults (/pv)</td>
                {RANK_PACKAGES.map((rank) => (
                  <td key={rank.id} className="py-3 px-4 font-mono text-white tabular-nums">
                    {rank.vaults}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 text-slate-300">Kit Cooldown</td>
                {RANK_PACKAGES.map((rank) => (
                  <td key={rank.id} className="py-3 px-4 font-mono text-white tabular-nums">
                    {rank.kitCooldown}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 text-slate-300">Queue Priority</td>
                {RANK_PACKAGES.map((rank) => (
                  <td key={rank.id} className="py-3 px-4 text-slate-200">
                    {rank.queuePriority}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 text-slate-300">/nick &amp; Custom Duel Arena</td>
                {RANK_PACKAGES.map((rank) => (
                  <td key={rank.id} className="py-3 px-4">
                    {rank.hasNick ? (
                      <Check className="w-4 h-4 text-sky-400" aria-label="Included" />
                    ) : (
                      <Minus className="w-4 h-4 text-slate-600" aria-label="Not included" />
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 text-slate-300">Lobby /fly &amp; /fix</td>
                {RANK_PACKAGES.map((rank) => (
                  <td key={rank.id} className="py-3 px-4">
                    {rank.hasFly ? (
                      <Check className="w-4 h-4 text-sky-400" aria-label="Included" />
                    ) : (
                      <Minus className="w-4 h-4 text-slate-600" aria-label="Not included" />
                    )}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
