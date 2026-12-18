import { useState } from "react";
import { Search, ExternalLink, Copy, Check } from "lucide-react";
import { STORE_CONFIG, type LocalOrder } from "../data/store";

interface SupportPageProps {
  orders: Record<string, LocalOrder>;
  copiedIp: boolean;
  onCopyIp: () => void;
}

export function SupportPage({ orders, copiedIp, onCopyIp }: SupportPageProps) {
  const [trackInput, setTrackInput] = useState("");
  const [trackedResult, setTrackedResult] = useState<{
    found: boolean;
    id: string;
    order?: LocalOrder;
  } | null>(null);

  const handleTrackOrder = () => {
    const id = trackInput.trim().toUpperCase();
    if (!id) return;
    const found = orders[id];
    setTrackedResult({
      found: Boolean(found),
      id,
      order: found,
    });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-12 px-4 py-12 sm:px-6 sm:py-16">
      <div className="border-b border-[var(--line)] pb-6">
        <p className="text-xs font-medium text-[var(--muted)]">Help Desk</p>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          Support & Order Tracker
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Check an order you placed on this browser or reach staff on Discord if you need help with payment or delivery.
        </p>
      </div>

      {/* Order Tracker */}
      <section className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6">
        <h2 className="font-display text-xl font-bold">Track an order</h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Enter the order ID you got after checkout (for example <span className="font-mono-num">MS-4F8A12</span>).
        </p>

        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
          <input
            type="text"
            value={trackInput}
            onChange={(e) => setTrackInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleTrackOrder();
            }}
            placeholder="MS-XXXXXX"
            aria-label="Order ID"
            className="font-mono-num flex-1 rounded-full border border-[var(--line)] bg-[var(--surface-raised)] px-5 py-2.5 text-sm uppercase placeholder:normal-case placeholder:text-[var(--muted)]/60 focus:border-[var(--accent)] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleTrackOrder}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 py-2.5 text-sm font-bold text-[var(--accent-ink)] hover:brightness-110"
          >
            <Search className="h-4 w-4" />
            <span>Check order</span>
          </button>
        </div>

        {trackedResult && (
          <div className="mt-4 rounded-xl border border-[var(--line)] bg-[var(--canvas)] p-4 text-sm">
            {trackedResult.found && trackedResult.order ? (
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-num font-bold">{trackedResult.id}</span>
                  <span className="text-xs font-semibold text-[var(--accent)]">{trackedResult.order.status}</span>
                </div>
                <p className="text-xs text-[var(--muted)]">
                  {trackedResult.order.items
                    .map((it) =>
                      it.recipient ? `${it.qty}x ${it.name} (Gift -> ${it.recipient})` : `${it.qty}x ${it.name}`
                    )
                    .join(", ")}{" "}
                  · <span className="font-mono-num">{trackedResult.order.total}</span>
                </p>
                <p className="text-xs text-[var(--muted)]">
                  Payment: {trackedResult.order.payment} · Discord: {trackedResult.order.discord}
                </p>
              </div>
            ) : (
              <p className="text-xs text-[var(--muted)]">
                No order with ID <span className="font-mono-num font-semibold">{trackedResult.id}</span> was found on this browser. Double-check the ID or ping staff in your Discord ticket.
              </p>
            )}
          </div>
        )}
      </section>

      {/* How Tickets Work + Discord CTA */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4 rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6">
          <h2 className="font-display text-xl font-bold">Payment Verification Steps</h2>
          <ol className="space-y-3 text-sm text-[var(--muted)]">
            <li>
              <strong className="text-[var(--text)]">01. Save your order ID:</strong> After placing an order in the cart, copy your order summary.
            </li>
            <li>
              <strong className="text-[var(--text)]">02. Open a Discord ticket:</strong> Paste your order ID along with a clear screenshot of your bKash, Nagad, PayPal, or Binance transfer.
            </li>
            <li>
              <strong className="text-[var(--text)]">03. In-game delivery:</strong> Staff verify the payment and activate the 30-day rank on your (or your friend&apos;s) account.
            </li>
          </ol>
        </div>

        <div className="flex flex-col justify-between space-y-5 rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6">
          <div className="space-y-2">
            <h2 className="font-display text-xl font-bold">Need staff help?</h2>
            <p className="text-sm leading-relaxed text-[var(--muted)]">
              Join the official Discord server to submit payment screenshots, fix a typo in your username, or ask about mid-month rank upgrades.
            </p>
          </div>

          <div className="space-y-2.5">
            <a
              href={STORE_CONFIG.discordInvite}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#5865F2] px-4 py-3 text-sm font-bold text-white hover:brightness-110"
            >
              <span>Open Discord Support</span>
              <ExternalLink className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={onCopyIp}
              className="flex w-full items-center justify-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface-raised)] px-4 py-2.5 text-xs font-semibold text-[var(--text)] hover:border-[var(--accent)]"
            >
              {copiedIp ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5 text-[var(--muted)]" />}
              <span className="font-mono-num">{copiedIp ? "Copied!" : `Server IP: ${STORE_CONFIG.serverIP}`}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
