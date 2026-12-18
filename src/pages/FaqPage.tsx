import { ChevronDown, ArrowRight } from "lucide-react";
import { FAQ_ITEMS, type StoreRoute } from "../data/store";

interface FaqPageProps {
  onNavigate: (route: StoreRoute) => void;
}

export function FaqPage({ onNavigate }: FaqPageProps) {
  return (
    <div className="mx-auto max-w-3xl space-y-10 px-4 py-12 sm:px-6 sm:py-16">
      <div className="border-b border-[var(--line)] pb-6">
        <p className="text-xs font-medium text-[var(--muted)]">Answers & Guides</p>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          Frequently Asked Questions
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Straightforward answers on monthly ranks, gifting inside packages, payments, and delivery.
        </p>
      </div>

      <div className="space-y-3">
        {FAQ_ITEMS.map((item) => (
          <details
            key={item.q}
            className="group rounded-3xl border border-[var(--line)] bg-[var(--surface)] px-6 py-4"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-bold">
              <span>{item.q}</span>
              <ChevronDown className="h-4 w-4 shrink-0 text-[var(--muted)] transition-transform duration-150 group-open:rotate-180" />
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">{item.a}</p>
          </details>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6">
        <div>
          <h2 className="font-display text-lg font-bold">Still need a hand?</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Track an order or jump into our Discord ticket support anytime.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate("/support")}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-[var(--accent-ink)] hover:brightness-110"
        >
          <span>Go to Support</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
