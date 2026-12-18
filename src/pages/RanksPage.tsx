import { Check, Minus } from "lucide-react";
import { RankCard } from "../components/RankCard";
import { formatPrice, RANK_PACKAGES, type CurrencyCode, type RankPackage } from "../data/store";

interface RanksPageProps {
  currency: CurrencyCode;
  onInspectPkg: (pkg: RankPackage) => void;
  onAddToCart: (pkg: RankPackage) => void;
}

const COMPARISON_ROWS: Array<{
  label: string;
  values: Record<string, string | boolean>;
}> = [
  { label: "Duration", values: { vip: "30 days", mvp: "30 days", elite: "30 days", legend: "30 days" } },
  { label: "Player homes", values: { vip: "2", mvp: "4", elite: "6", legend: "10" } },
  { label: "Private vaults (/pv)", values: { vip: "1 vault", mvp: "2 vaults", elite: "4 vaults", legend: "8 vaults" } },
  { label: "Spawn flight (/fly)", values: { vip: false, mvp: true, elite: true, legend: true } },
  { label: "Portable /craft", values: { vip: false, mvp: true, elite: true, legend: true } },
  { label: "/heal & /feed", values: { vip: false, mvp: false, elite: true, legend: true } },
  { label: "Portable /enderchest", values: { vip: false, mvp: false, elite: true, legend: true } },
  { label: "Spawn /god & /fix all", values: { vip: false, mvp: false, elite: false, legend: true } },
  { label: "Custom /nick", values: { vip: false, mvp: false, elite: false, legend: true } },
];

export function RanksPage({ currency, onInspectPkg, onAddToCart }: RanksPageProps) {
  return (
    <div className="mx-auto max-w-6xl space-y-14 px-4 py-12 sm:px-6 sm:py-16">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-6">
        <div>
          <p className="text-xs font-medium text-[var(--muted)]">Ranks Catalog</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Compare & Pick Your Rank
          </h1>
          <p className="mt-2 max-w-xl text-sm text-[var(--muted)]">
            Every rank runs on a 30-day monthly cycle with manual renewal. Open any package to view its full kit loadout or send it as a gift to a friend.
          </p>
        </div>
        <p className="text-xs text-[var(--muted)]">
          Currency: <span className="font-mono-num font-bold text-[var(--text)]">{currency}</span>
        </p>
      </div>

      {/* Rank Cards */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {RANK_PACKAGES.map((pkg) => (
          <RankCard
            key={pkg.id}
            pkg={pkg}
            currency={currency}
            onInspect={onInspectPkg}
            onAddToCart={onAddToCart}
          />
        ))}
      </div>

      {/* Side-by-Side Comparison Table */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold tracking-tight">Side-by-Side Comparison</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Quick overview of what unlocks as you step up each tier.
          </p>
        </div>

        <div className="overflow-x-auto rounded-3xl border border-[var(--line)] bg-[var(--surface)]">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--line)] bg-[var(--surface-raised)]">
                <th className="px-5 py-4 font-display font-bold text-[var(--muted)]">Feature</th>
                {RANK_PACKAGES.map((pkg) => (
                  <th key={pkg.id} className="px-4 py-4">
                    <span className="font-display text-base font-extrabold" style={{ color: pkg.color }}>
                      {pkg.name}
                    </span>
                    <span className="font-mono-num block text-xs font-semibold text-[var(--muted)]">
                      {formatPrice(pkg, currency)}/mo
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.label} className="hover:bg-[var(--surface-raised)]/50">
                  <td className="px-5 py-3.5 font-medium text-[var(--text)]">{row.label}</td>
                  {RANK_PACKAGES.map((pkg) => {
                    const val = row.values[pkg.id];
                    return (
                      <td key={pkg.id} className="font-mono-num px-4 py-3.5 text-sm">
                        {typeof val === "boolean" ? (
                          val ? (
                            <Check className="h-4 w-4 text-emerald-400" aria-label="Included" />
                          ) : (
                            <Minus className="h-4 w-4 text-[var(--muted)]/45" aria-label="Not included" />
                          )
                        ) : (
                          <span className="text-[var(--muted)]">{val}</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
