import { ArrowRight, Check, Copy } from "lucide-react";
import { AnimatedLogo } from "../components/AnimatedLogo";
import { RankCard } from "../components/RankCard";
import { RANK_PACKAGES, STORE_CONFIG, type CurrencyCode, type RankPackage, type StoreRoute } from "../data/store";

interface HomePageProps {
  currency: CurrencyCode;
  copiedIp: boolean;
  onCopyIp: () => void;
  onNavigate: (route: StoreRoute) => void;
  onInspectPkg: (pkg: RankPackage) => void;
  onAddToCart: (pkg: RankPackage) => void;
}

export function HomePage({
  currency,
  copiedIp,
  onCopyIp,
  onNavigate,
  onInspectPkg,
  onAddToCart,
}: HomePageProps) {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[var(--line)] bg-[radial-gradient(720px_300px_at_50%_0%,var(--glow),transparent_70%)] px-4 pt-12 pb-14 sm:px-6 sm:pt-16 sm:pb-20">
        <div className="mx-auto max-w-4xl text-center">
          <AnimatedLogo variant="hero" />

          <p className="mt-5 text-xs font-medium text-[var(--muted)]">
            {STORE_CONFIG.storeDomain} <span aria-hidden="true" className="mx-1.5">·</span> Server IP:{" "}
            <span className="font-mono-num font-semibold text-[var(--text)]">{STORE_CONFIG.serverIP}</span>
          </p>

          <h1 className="mx-auto mt-3 max-w-2xl font-display text-4xl font-extrabold tracking-tight text-balance sm:text-6xl">
            Monthly ranks that keep the server running.
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">
            Click any rank below to inspect its commands, kit gear, or send it to a teammate. Once staff verify your payment in Discord, your 30-day rank goes live in-game.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate("/ranks")}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3.5 text-sm font-bold text-[var(--accent-ink)] transition-transform duration-150 hover:brightness-110 active:scale-[0.98]"
            >
              <span>Compare all ranks</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onCopyIp}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-5 py-3.5 text-sm font-semibold text-[var(--text)] transition-colors hover:border-[var(--accent)]"
            >
              {copiedIp ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4 text-[var(--muted)]" />}
              <span className="font-mono-num">{copiedIp ? "IP copied!" : `Join ${STORE_CONFIG.serverIP}`}</span>
            </button>
          </div>

          {/* 3-Column Trust Row */}
          <div className="mx-auto mt-12 grid max-w-3xl gap-6 border-t border-[var(--line)] pt-8 text-left sm:grid-cols-3">
            <div>
              <p className="font-display text-sm font-bold">30-day monthly ranks</p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
                Pay for one month at a time with zero auto-renewals or surprise charges.
              </p>
            </div>
            <div>
              <p className="font-display text-sm font-bold">Flexible payments</p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
                bKash, Nagad, PayPal, and Binance are all supported at checkout.
              </p>
            </div>
            <div>
              <p className="font-display text-sm font-bold">Gift inside any package</p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
                Open any rank card to view full perks and choose whether to buy or gift.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Ranks Grid */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">Monthly Server Ranks</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Click any rank to check kit items, commands, or send it as a gift.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("/ranks")}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline"
          >
            <span>Full rank comparison</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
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

        {/* How It Works */}
        <div className="mt-14 rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-extrabold tracking-tight sm:text-2xl">
                How delivery works
              </h2>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Three quick steps from checkout to getting your rank in-game.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("/faq")}
              className="text-xs font-semibold text-[var(--accent)] hover:underline"
            >
              Read full FAQ
            </button>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--canvas)] p-4">
              <p className="font-mono-num text-xs font-bold text-[var(--accent)]">01</p>
              <p className="mt-1 font-display text-base font-bold">Pick a rank or gift</p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
                Click any rank card to inspect its commands and kit, or switch to Gift inside the package window.
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--canvas)] p-4">
              <p className="font-mono-num text-xs font-bold text-[var(--accent)]">02</p>
              <p className="mt-1 font-display text-base font-bold">Verify in Minecraft chat</p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
                Sign in with the 6-digit code sent to your in-game chat on {STORE_CONFIG.serverIP}.
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--canvas)] p-4">
              <p className="font-mono-num text-xs font-bold text-[var(--accent)]">03</p>
              <p className="mt-1 font-display text-base font-bold">Drop screenshot in Discord</p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
                Open a ticket with your order ID and payment screenshot. Staff activate your 30-day rank in-game.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
