import { CurrencyCode, SupporterEntry, formatPrice } from '../data/storeData';
import { PlayerAvatar } from './PlayerAvatar';

interface LivePurchaseTickerProps {
  purchases: SupporterEntry[];
  currency: CurrencyCode;
}

export function LivePurchaseTicker({ purchases, currency }: LivePurchaseTickerProps) {
  const repeated = [...purchases, ...purchases];

  return (
    <div
      aria-label="Recent purchases on mspvp.net"
      className="border-b border-sky-400/15 bg-[#081324]/95 overflow-hidden"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 flex items-center gap-4 py-2.5">
        <div className="shrink-0 pr-3 border-r border-sky-400/20">
          <p className="text-xs font-semibold text-sky-300 whitespace-nowrap">
            Recent Purchases
          </p>
          <p className="font-mono text-[11px] text-slate-400 whitespace-nowrap">
            mspvp.net
          </p>
        </div>

        <div className="relative flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_3%,black_97%,transparent)]">
          <div className="animate-ms-ticker gap-3">
            {repeated.map((item, idx) => (
              <div
                key={`${item.ign}-${item.rankTitle}-${idx}`}
                className="flex items-center gap-2.5 rounded-lg bg-[#0d1d35] border border-sky-400/15 px-3 py-1.5 shrink-0"
              >
                <PlayerAvatar username={item.ign} size={26} />
                <div className="flex items-center gap-2 text-xs whitespace-nowrap">
                  <span className="font-semibold text-white">{item.ign}</span>
                  <span className="text-slate-500" aria-hidden="true">·</span>
                  <span className="font-mono font-semibold text-sky-300">
                    {item.rankTitle}
                  </span>
                  <span className="text-slate-500" aria-hidden="true">·</span>
                  <span className="font-mono text-slate-200 tabular-nums">
                    {formatPrice(item.amountUsd, currency)}
                  </span>
                  <span className="text-slate-500 tabular-nums">({item.timeAgo})</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
