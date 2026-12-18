import { useState, useEffect, useRef } from "react";
import {
  X,
  Gift,
  ShoppingBag,
  Terminal,
  Package,
  MessageSquare,
  User,
  Shield,
  Sword,
  Heart,
  FlaskConical,
  Compass,
  Gem,
} from "lucide-react";
import { MinecraftAvatar } from "./MinecraftAvatar";
import { formatPrice, type CurrencyCode, type RankPackage } from "../data/store";

interface PackageModalProps {
  pkg: RankPackage | null;
  currency: CurrencyCode;
  signedInUser: string;
  onClose: () => void;
  onAddToCart: (pkg: RankPackage) => void;
  onAddGiftToCart: (payload: {
    pkg: RankPackage;
    recipient: string;
    note: string;
    anonymous: boolean;
  }) => void;
}

const NAME_OK = /^[A-Za-z0-9_]{3,16}$/;

function getKitIcon(itemName: string) {
  const lower = itemName.toLowerCase();
  if (lower.includes("sword")) return <Sword className="h-4 w-4 text-sky-400" />;
  if (lower.includes("helmet") || lower.includes("chestplate") || lower.includes("leggings") || lower.includes("boots")) {
    return <Shield className="h-4 w-4 text-indigo-400" />;
  }
  if (lower.includes("apple")) return <Heart className="h-4 w-4 text-amber-400" />;
  if (lower.includes("potion") || lower.includes("bottle")) return <FlaskConical className="h-4 w-4 text-emerald-400" />;
  if (lower.includes("pearl")) return <Compass className="h-4 w-4 text-teal-400" />;
  return <Gem className="h-4 w-4 text-amber-300" />;
}

export function PackageModal({
  pkg,
  currency,
  signedInUser,
  onClose,
  onAddToCart,
  onAddGiftToCart,
}: PackageModalProps) {
  const [tab, setTab] = useState<"commands" | "kit">("commands");
  const [purchaseMode, setPurchaseMode] = useState<"self" | "gift">("self");
  const [recipient, setRecipient] = useState("");
  const [giftNote, setGiftNote] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [giftError, setGiftError] = useState("");

  const recipientRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setTab("commands");
    setPurchaseMode("self");
    setRecipient("");
    setGiftNote("");
    setAnonymous(false);
    setGiftError("");
  }, [pkg?.id]);

  useEffect(() => {
    if (purchaseMode === "gift") {
      setTimeout(() => recipientRef.current?.focus(), 60);
    }
  }, [purchaseMode]);

  useEffect(() => {
    if (!pkg) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pkg, onClose]);

  if (!pkg) return null;

  const displayPlayer = signedInUser || "Steve";

  const handleGiftSubmit = () => {
    const clean = recipient.trim();
    if (!NAME_OK.test(clean)) {
      setGiftError("Enter your friend's exact Minecraft username (3 to 16 characters).");
      return;
    }
    if (signedInUser && clean.toLowerCase() === signedInUser.toLowerCase()) {
      setGiftError("That is your own username—switch to 'For myself' instead.");
      return;
    }
    onAddGiftToCart({
      pkg,
      recipient: clean,
      note: giftNote.trim(),
      anonymous,
    });
    onClose();
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="package-modal-title"
    >
      <div
        className="animate-modal-in flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-6 mt-4 h-1.5 shrink-0 rounded-full" style={{ backgroundColor: pkg.color }} />

        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--line)] px-5 py-4 sm:px-6 sm:py-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
              <span>{pkg.durationDays}-Day Monthly Rank</span>
              {pkg.tag && (
                <>
                  <span aria-hidden="true">·</span>
                  <span style={{ color: pkg.color }} className="font-semibold">
                    {pkg.tag}
                  </span>
                </>
              )}
            </div>
            <h2 id="package-modal-title" className="mt-1 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              {pkg.name} Rank
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">{pkg.summary}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close package details"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--line)] text-[var(--muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
          {/* Segmented Purchase Mode Switch */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface-raised)] p-3">
            <span className="text-xs font-semibold text-[var(--muted)]">Who is this rank for?</span>
            <div className="inline-flex rounded-full border border-[var(--line)] bg-[var(--surface)] p-1">
              <button
                type="button"
                onClick={() => setPurchaseMode("self")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  purchaseMode === "self"
                    ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                    : "text-[var(--muted)] hover:text-[var(--text)]"
                }`}
              >
                <User className="h-3.5 w-3.5" />
                <span>For myself</span>
              </button>
              <button
                type="button"
                onClick={() => setPurchaseMode("gift")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  purchaseMode === "gift"
                    ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                    : "text-[var(--muted)] hover:text-[var(--text)]"
                }`}
              >
                <Gift className="h-3.5 w-3.5" />
                <span>Gift to a friend</span>
              </button>
            </div>
          </div>

          {/* Gift Form when Gift mode is active */}
          {purchaseMode === "gift" && (
            <div className="space-y-4 rounded-2xl border border-[var(--accent)]/50 bg-[var(--surface-raised)] p-4">
              <div className="space-y-2">
                <label htmlFor="pkg-gift-recipient" className="block text-xs font-semibold text-[var(--text)]">
                  Friend&apos;s Minecraft username
                </label>
                <div className="flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-2 pr-3 focus-within:border-[var(--accent)]">
                  <MinecraftAvatar username={recipient} size={36} />
                  <input
                    ref={recipientRef}
                    id="pkg-gift-recipient"
                    type="text"
                    value={recipient}
                    onChange={(e) => {
                      setRecipient(e.target.value);
                      setGiftError("");
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleGiftSubmit();
                    }}
                    placeholder="e.g. AlexPvP"
                    maxLength={16}
                    autoComplete="off"
                    className="w-full bg-transparent text-sm font-medium text-[var(--text)] placeholder:text-[var(--muted)]/60 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-[var(--muted)]">
                  <label htmlFor="pkg-gift-note">Personal note (optional)</label>
                  <span className="font-mono-num">{giftNote.length}/120</span>
                </div>
                <input
                  id="pkg-gift-note"
                  type="text"
                  value={giftNote}
                  onChange={(e) => setGiftNote(e.target.value)}
                  maxLength={120}
                  placeholder="Enjoy the rank for this month!"
                  className="w-full rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--text)] placeholder:text-[var(--muted)]/60 focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--muted)] select-none">
                <input
                  type="checkbox"
                  checked={anonymous}
                  onChange={(e) => setAnonymous(e.target.checked)}
                  className="h-4 w-4 rounded border-[var(--line)] accent-sky-500"
                />
                <span>Send anonymously (hide my name from the gift delivery note)</span>
              </label>

              {giftError && <p className="text-xs font-medium text-rose-400">{giftError}</p>}
            </div>
          )}

          {/* In-Game Chat Preview */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--muted)]">
              <MessageSquare className="h-3.5 w-3.5" />
              <span>In-game chat preview</span>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-[#0a0d12] px-4 py-3 font-mono-num text-sm text-slate-200">
              <span className="font-bold" style={{ color: pkg.chatPreview.prefixColor }}>
                {pkg.chatPreview.prefix}
              </span>{" "}
              <span className="font-semibold" style={{ color: pkg.chatPreview.nameColor }}>
                {purchaseMode === "gift" && NAME_OK.test(recipient.trim()) ? recipient.trim() : displayPlayer}
              </span>
              <span className="text-slate-500">:</span>{" "}
              <span className="text-slate-100">{pkg.chatPreview.sampleMessage}</span>
            </div>
          </div>

          {/* Rank Limits Grid */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface-raised)] p-3">
              <p className="text-xs text-[var(--muted)]">Homes</p>
              <p className="font-mono-num mt-0.5 text-sm font-bold">{pkg.limits.homes}</p>
            </div>
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface-raised)] p-3">
              <p className="text-xs text-[var(--muted)]">Storage</p>
              <p className="font-mono-num mt-0.5 text-sm font-bold">{pkg.limits.vaults}</p>
            </div>
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface-raised)] p-3">
              <p className="text-xs text-[var(--muted)]">Join Queue</p>
              <p className="mt-0.5 text-sm font-bold">{pkg.limits.queue}</p>
            </div>
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface-raised)] p-3">
              <p className="text-xs text-[var(--muted)]">Chat Style</p>
              <p className="mt-0.5 text-sm font-bold">{pkg.limits.chatColor}</p>
            </div>
          </div>

          {/* Tabs: Commands vs Kit Loadout */}
          <div>
            <div className="inline-flex rounded-full border border-[var(--line)] bg-[var(--surface-raised)] p-1">
              <button
                type="button"
                onClick={() => setTab("commands")}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  tab === "commands"
                    ? "bg-[var(--surface)] text-[var(--text)] shadow-sm"
                    : "text-[var(--muted)] hover:text-[var(--text)]"
                }`}
              >
                <Terminal className="h-3.5 w-3.5" />
                <span>Commands & Perks</span>
              </button>
              <button
                type="button"
                onClick={() => setTab("kit")}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  tab === "kit"
                    ? "bg-[var(--surface)] text-[var(--text)] shadow-sm"
                    : "text-[var(--muted)] hover:text-[var(--text)]"
                }`}
              >
                <Package className="h-3.5 w-3.5" />
                <span>{pkg.kitName}</span>
              </button>
            </div>

            {tab === "commands" ? (
              <div className="mt-3 divide-y divide-[var(--line)] rounded-2xl border border-[var(--line)]">
                {pkg.commands.map((item) => (
                  <div
                    key={item.cmd}
                    className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <span className="font-mono-num text-sm font-bold text-[var(--accent)]">{item.cmd}</span>
                      <p className="mt-0.5 text-sm text-[var(--muted)]">{item.detail}</p>
                    </div>
                    <span className="font-mono-num shrink-0 text-xs text-[var(--muted)]">{item.cooldown}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-3 space-y-2.5">
                <div className="flex items-center justify-between text-xs text-[var(--muted)]">
                  <span>Included in {pkg.kitName}</span>
                  <span className="font-mono-num">Claim every {pkg.kitCooldown}</span>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {pkg.kitItems.map((gear) => (
                    <div
                      key={gear.name}
                      className="flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface-raised)] px-3.5 py-2.5"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface)]">
                        {getKitIcon(gear.name)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{gear.name}</p>
                        <p className="truncate text-xs text-[var(--muted)]">{gear.enchant}</p>
                      </div>
                      <span className="font-mono-num shrink-0 text-xs font-bold text-[var(--accent)]">
                        x{gear.qty}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sticky Bottom Purchase Module */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] bg-[var(--surface-raised)] px-5 py-4 sm:px-6">
          <div>
            <p className="text-xs text-[var(--muted)]">Monthly (30 days · no auto-renew)</p>
            <p className="font-mono-num text-2xl font-extrabold">
              {formatPrice(pkg, currency)}
              <span className="text-xs font-normal text-[var(--muted)]"> /mo</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {purchaseMode === "self" ? (
              <>
                <button
                  type="button"
                  onClick={() => setPurchaseMode("gift")}
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-4 py-2.5 text-sm font-semibold transition-colors hover:border-[var(--accent)]"
                >
                  <Gift className="h-4 w-4 text-[var(--accent)]" />
                  <span>Gift to friend</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(pkg);
                    onClose();
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-[var(--accent-ink)] transition-transform duration-150 hover:brightness-110 active:scale-[0.98]"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>Add to cart</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleGiftSubmit}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-[var(--accent-ink)] transition-transform duration-150 hover:brightness-110 active:scale-[0.98]"
              >
                <Gift className="h-4 w-4" />
                <span>Add gift to cart</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
