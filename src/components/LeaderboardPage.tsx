import { useState } from 'react';
import { Crown, Search, Swords, Trophy } from 'lucide-react';
import {
  CurrencyCode,
  LADDER_PLAYERS,
  PvpLadderPlayer,
  TOP_DONORS,
  formatPrice,
} from '../data/storeData';
import { PlayerAvatar } from './PlayerAvatar';

interface LeaderboardPageProps {
  currency: CurrencyCode;
}

type LeaderboardTab = 'pvp' | 'donors';
type KitFilter = 'All' | PvpLadderPlayer['kit'];

export function LeaderboardPage({ currency }: LeaderboardPageProps) {
  const [activeTab, setActiveTab] = useState<LeaderboardTab>('pvp');
  const [kitFilter, setKitFilter] = useState<KitFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const q = searchQuery.trim().toLowerCase();

  const filteredLadder = LADDER_PLAYERS.filter((p) => {
    const matchesKit = kitFilter === 'All' || p.kit === kitFilter;
    const matchesQuery = !q || p.ign.toLowerCase().includes(q);
    return matchesKit && matchesQuery;
  });

  const filteredDonors = TOP_DONORS.filter((d) => !q || d.ign.toLowerCase().includes(q));

  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      {/* Page Header & Tab Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="font-mono text-xs font-semibold text-sky-300">
            store.mspvp.net/leaderboard
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Competitive Leaderboards
          </h1>
          <p className="text-sm sm:text-base text-slate-400">
            Top ranked PvP ladder fighters and store supporters on mspvp.net.
          </p>
        </div>

        <div
          className="flex items-center gap-1.5 rounded-xl bg-[#0b182c] border border-sky-400/15 p-1.5 self-start md:self-auto"
          role="tablist"
          aria-label="Leaderboard sections"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'pvp'}
            onClick={() => setActiveTab('pvp')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'pvp'
                ? 'bg-sky-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Swords className="w-4 h-4" aria-hidden="true" />
            <span>Top PvP Ladder</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'donors'}
            onClick={() => setActiveTab('donors')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'donors'
                ? 'bg-sky-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Crown className="w-4 h-4" aria-hidden="true" />
            <span>Top Store Donors</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-[#0b182c] border border-sky-400/15 p-4">
        <div className="relative flex-1 max-w-sm">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search player IGN..."
            aria-label="Search player"
            className="w-full rounded-lg border border-sky-400/20 bg-[#060d18] pl-9 pr-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
          />
        </div>

        {activeTab === 'pvp' && (
          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', 'Nodebuff', 'Crystal', 'Sword', 'Boxing'] as KitFilter[]).map(
              (kit) => (
                <button
                  key={kit}
                  type="button"
                  onClick={() => setKitFilter(kit)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    kitFilter === kit
                      ? 'bg-sky-500 text-slate-950'
                      : 'bg-[#060d18] border border-sky-400/20 text-slate-300 hover:border-sky-400/50'
                  }`}
                >
                  {kit}
                </button>
              )
            )}
          </div>
        )}
      </div>

      {activeTab === 'pvp' ? (
        <div className="space-y-6">
          {/* Top 3 Ladder Podium */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {LADDER_PLAYERS.slice(0, 3).map((player) => (
              <div
                key={player.ign}
                className="rounded-2xl bg-[#0b182c] border border-sky-400/25 p-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <PlayerAvatar username={player.ign} size={44} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-mono text-sky-300">
                      <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>#{player.rankPos} · {player.kit}</span>
                    </div>
                    <p className="font-display text-lg font-bold text-white truncate">
                      {player.ign}
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono text-lg font-bold text-sky-300 tabular-nums">
                    {player.elo}
                  </p>
                  <p className="text-xs text-slate-400">ELO</p>
                </div>
              </div>
            ))}
          </div>

          {/* Ladder Table */}
          <div className="overflow-x-auto rounded-2xl bg-[#0b182c] border border-sky-400/15">
            <table className="w-full text-left border-collapse text-sm min-w-[620px]">
              <thead>
                <tr className="border-b border-sky-400/15 bg-[#071120] text-xs text-slate-400">
                  <th className="py-3.5 px-4 font-semibold">Pos</th>
                  <th className="py-3.5 px-4 font-semibold">Player</th>
                  <th className="py-3.5 px-4 font-semibold">Kit</th>
                  <th className="py-3.5 px-4 font-semibold">ELO</th>
                  <th className="py-3.5 px-4 font-semibold">W / L</th>
                  <th className="py-3.5 px-4 font-semibold">Streak</th>
                  <th className="py-3.5 px-4 font-semibold">Division</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-400/10">
                {filteredLadder.map((p) => (
                  <tr key={p.ign} className="hover:bg-sky-400/5 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-sky-300 tabular-nums">
                      #{p.rankPos}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <PlayerAvatar username={p.ign} size={28} />
                        <span className="font-mono text-xs font-bold text-sky-300">
                          {p.rankTag}
                        </span>
                        <span className="font-semibold text-white">{p.ign}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-300">{p.kit}</td>
                    <td className="py-3 px-4 font-mono font-bold text-white tabular-nums">
                      {p.elo}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-300 tabular-nums">
                      {p.wins} / {p.losses}
                    </td>
                    <td className="py-3 px-4 font-mono text-sky-300 tabular-nums">
                      {p.winstreak}
                    </td>
                    <td className="py-3 px-4 text-slate-200">{p.division}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Top 3 Donors Podium */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {TOP_DONORS.slice(0, 3).map((donor) => (
              <div
                key={donor.ign}
                className="rounded-2xl bg-[#0b182c] border border-sky-400/25 p-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <PlayerAvatar username={donor.ign} size={44} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-mono text-sky-300">
                      <Crown className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>#{donor.rankPos} · {donor.rankTag}</span>
                    </div>
                    <p className="font-display text-lg font-bold text-white truncate">
                      {donor.ign}
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono text-base font-bold text-sky-300 tabular-nums">
                    {formatPrice(donor.totalDonatedUsd, currency)}
                  </p>
                  <p className="text-xs text-slate-400">Contributed</p>
                </div>
              </div>
            ))}
          </div>

          {/* Donors Table */}
          <div className="overflow-x-auto rounded-2xl bg-[#0b182c] border border-sky-400/15">
            <table className="w-full text-left border-collapse text-sm min-w-[540px]">
              <thead>
                <tr className="border-b border-sky-400/15 bg-[#071120] text-xs text-slate-400">
                  <th className="py-3.5 px-4 font-semibold">Pos</th>
                  <th className="py-3.5 px-4 font-semibold">Supporter</th>
                  <th className="py-3.5 px-4 font-semibold">Highest Rank</th>
                  <th className="py-3.5 px-4 font-semibold">Total Supported</th>
                  <th className="py-3.5 px-4 font-semibold">Member Since</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-400/10">
                {filteredDonors.map((d) => (
                  <tr key={d.ign} className="hover:bg-sky-400/5 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-sky-300 tabular-nums">
                      #{d.rankPos}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <PlayerAvatar username={d.ign} size={28} />
                        <span className="font-semibold text-white">{d.ign}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-sky-300">
                      {d.rankTag} {d.rankTitle.replace(' Rank', '')}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-white tabular-nums">
                      {formatPrice(d.totalDonatedUsd, currency)}
                    </td>
                    <td className="py-3 px-4 text-slate-400">{d.joinedMonth}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
