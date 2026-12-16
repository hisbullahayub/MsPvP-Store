import { useState } from 'react';
import { Crown, Receipt, Search, Shield, ShieldCheck, Swords, Trophy } from 'lucide-react';
import {
  COMMUNITY_GOAL,
  CurrencyCode,
  OrderRecord,
  SERVER_IP,
  STAFF_ROSTER,
  SupporterEntry,
  formatPrice,
} from '../data/storeData';
import { PlayerAvatar } from './PlayerAvatar';

interface CommunityPageProps {
  currency: CurrencyCode;
  purchases: SupporterEntry[];
  orders: OrderRecord[];
}

export function CommunityPage({ currency, purchases, orders }: CommunityPageProps) {
  const [lookupQuery, setLookupQuery] = useState('');

  const pct = Math.min(
    100,
    Math.round((COMMUNITY_GOAL.raisedUsd / COMMUNITY_GOAL.targetUsd) * 100)
  );

  const matchedOrders = orders.filter((ord) => {
    const q = lookupQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      ord.orderId.toLowerCase().includes(q) || ord.ign.toLowerCase().includes(q)
    );
  });

  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      <div className="space-y-1.5">
        <p className="font-mono text-xs font-semibold text-sky-300">
          store.mspvp.net/community
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
          MSPVP Community &amp; Supporters
        </h1>
        <p className="max-w-2xl text-sm sm:text-base text-slate-400">
          Track monthly network upgrades, staff team, top rank supporters, and look up your
          store order receipts.
        </p>
      </div>

      {/* Monthly Store Funding Goal Bar */}
      <div className="rounded-2xl bg-[#0b182c] border border-sky-400/20 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-sky-300">Monthly Funding Goal</p>
            <h2 className="font-display text-xl font-bold text-white">
              {COMMUNITY_GOAL.title}
            </h2>
          </div>
          <div className="text-left sm:text-right">
            <p className="font-mono text-lg font-bold text-sky-300 tabular-nums">
              {formatPrice(COMMUNITY_GOAL.raisedUsd, currency)} /{' '}
              {formatPrice(COMMUNITY_GOAL.targetUsd, currency)}
            </p>
            <p className="text-xs text-slate-400 tabular-nums">
              {pct}% funded · {COMMUNITY_GOAL.contributorsCount} supporters
            </p>
          </div>
        </div>

        <div className="h-3 w-full overflow-hidden rounded-full bg-[#060d18] border border-sky-400/15">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-500 to-blue-400"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Top Supporter + Recent Purchases */}
        <div className="lg:col-span-6 space-y-5">
          <div className="flex items-center justify-between gap-4 rounded-2xl bg-[#0b182c] border border-sky-400/25 p-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <PlayerAvatar username="xKazePvP" size={48} />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-300">
                  <Crown className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Top Monthly Supporter</span>
                </div>
                <p className="font-display text-lg font-bold text-white truncate">
                  xKazePvP
                </p>
              </div>
            </div>
            <div className="text-right shrink-0">
              <p className="text-xs text-slate-400">Contributed</p>
              <p className="font-mono text-base font-bold text-sky-300 tabular-nums">
                {formatPrice(84.95, currency)}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#0b182c] border border-sky-400/15 overflow-hidden">
            <div className="border-b border-sky-400/10 px-4 py-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Recent Rank Purchases</h3>
              <span className="font-mono text-xs text-slate-400">{SERVER_IP}</span>
            </div>
            <ul className="divide-y divide-sky-400/10">
              {purchases.slice(0, 7).map((entry, idx) => (
                <li
                  key={`${entry.ign}-${entry.timeAgo}-${idx}`}
                  className="flex items-center justify-between gap-3 px-4 py-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <PlayerAvatar username={entry.ign} size={32} />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">
                        {entry.ign}
                      </p>
                      <p className="text-xs text-slate-400 truncate">
                        {entry.rankTitle}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-sm font-semibold text-sky-300 tabular-nums">
                      {formatPrice(entry.amountUsd, currency)}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums">{entry.timeAgo}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right: Network Realms, Staff Roster & Order Receipt Lookup */}
        <div className="lg:col-span-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-[#0b182c] border border-sky-400/15 p-4">
              <Swords className="w-5 h-5 text-sky-400" aria-hidden="true" />
              <h3 className="mt-2.5 font-display text-sm font-bold text-white">
                Practice &amp; Duels
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Crystal, Netherite, Sword &amp; UHC ranked queues.
              </p>
            </div>
            <div className="rounded-xl bg-[#0b182c] border border-sky-400/15 p-4">
              <Trophy className="w-5 h-5 text-sky-400" aria-hidden="true" />
              <h3 className="mt-2.5 font-display text-sm font-bold text-white">
                Competitive FFA
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Fast-paced arenas with live killstreak leaderboards.
              </p>
            </div>
            <div className="rounded-xl bg-[#0b182c] border border-sky-400/15 p-4">
              <Shield className="w-5 h-5 text-sky-400" aria-hidden="true" />
              <h3 className="mt-2.5 font-display text-sm font-bold text-white">
                Lifesteal SMP
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Steal hearts in combat, build clans, and raid rivals.
              </p>
            </div>
          </div>

          {/* Staff Team Roster */}
          <div className="rounded-2xl bg-[#0b182c] border border-sky-400/15 p-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <ShieldCheck className="w-4 h-4 text-sky-400" aria-hidden="true" />
              <h3>Network Staff Team</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {STAFF_ROSTER.map((member) => (
                <div
                  key={member.ign}
                  className="flex items-center gap-3 rounded-xl bg-[#060d18] border border-sky-400/10 p-3"
                >
                  <PlayerAvatar username={member.ign} size={36} />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">
                      {member.ign}
                    </p>
                    <p className="text-xs font-mono text-sky-300 truncate">
                      {member.role}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">
                      {member.specialty}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Receipt Lookup */}
          <div className="rounded-2xl bg-[#0b182c] border border-sky-400/15 p-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Receipt className="w-4 h-4 text-sky-400" aria-hidden="true" />
              <h3>Order Receipt Lookup</h3>
            </div>
            <div className="relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={lookupQuery}
                onChange={(e) => setLookupQuery(e.target.value)}
                placeholder="Search by Order ID (MS-...) or IGN..."
                className="w-full rounded-lg border border-sky-400/20 bg-[#060d18] pl-9 pr-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </div>

            {matchedOrders.length === 0 ? (
              <p className="text-xs text-slate-400 py-2">
                No completed orders recorded in this browser yet. Complete a checkout to
                generate an order receipt.
              </p>
            ) : (
              <ul className="divide-y divide-sky-400/10 text-xs">
                {matchedOrders.map((ord) => (
                  <li key={ord.orderId} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono font-semibold text-sky-300">
                        {ord.orderId} · {ord.ign}
                      </p>
                      <p className="text-slate-400 truncate">{ord.itemsSummary}</p>
                    </div>
                    <span className="font-mono font-semibold text-white shrink-0 tabular-nums">
                      {ord.totalFormatted}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
