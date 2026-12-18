import { ShoppingBag, Eye } from "lucide-react";
import { formatPrice, type CurrencyCode, type RankPackage } from "../data/store";

interface RankCardProps {
  pkg: RankPackage;
  currency: CurrencyCode;
  onInspect: (pkg: RankPackage) => void;
  onAddToCart: (pkg: RankPackage) => void;
}

export function RankCard({ pkg, currency, onInspect, onAddToCart }: RankCardProps) {
  return (
    <article
      onClick={() => onInspect(pkg)}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--surface)] transition-transform duration-150 hover:-translate-y-0.5 hover:border-[var(--accent)]"
    >
      <div className="mx-5 mt-5 h-1.5 rounded-full" style={{ backgroundColor: pkg.color }} />

      <div className="flex flex-1 flex-col p-5 pt-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-xl font-extrabold">{pkg.name}</h3>
          {pkg.tag && (
            <span className="text-xs font-semibold" style={{ color: pkg.color }}>
              {pkg.tag}
            </span>
          )}
        </div>

        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="font-mono-num text-3xl font-extrabold tracking-tight">
            {formatPrice(pkg, currency)}
          </span>
          <span className="text-xs font-medium text-[var(--muted)]">/ month</span>
        </div>

        <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{pkg.summary}</p>

        <ul className="mt-5 flex-1 space-y-2 border-t border-[var(--line)] pt-4 text-sm text-[var(--muted)]">
          {pkg.perks.map((perk) => (
            <li key={perk} className="flex items-start gap-2">
              <span
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: pkg.color }}
                aria-hidden="true"
              />
              <span>{perk}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6 grid grid-cols-2 gap-2" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => onInspect(pkg)}
            className="flex items-center justify-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--surface-raised)] px-3 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors hover:border-[var(--accent)]"
          >
            <Eye className="h-3.5 w-3.5 text-[var(--muted)]" />
            <span>View package</span>
          </button>

          <button
            type="button"
            onClick={() => onAddToCart(pkg)}
            className="flex items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] px-3 py-2.5 text-xs font-bold text-[var(--accent-ink)] whitespace-nowrap transition-transform duration-150 hover:brightness-110 active:scale-[0.98]"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Add to cart</span>
          </button>
        </div>
      </div>
    </article>
  );
}
