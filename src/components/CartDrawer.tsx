import { useState, useEffect } from "react";
import { X, Plus, Minus, Trash2, Gift, ArrowRight, Copy, Check, ExternalLink, ShieldCheck } from "lucide-react";
import { MinecraftAvatar } from "./MinecraftAvatar";
import {
  apiUrl,
  CURRENCIES,
  formatAmount,
  getUnitPrice,
  RANK_PACKAGES,
  STORE_CONFIG,
  type CartItem,
  type CurrencyCode,
  type LocalOrder,
} from "../data/store";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: CartItem[];
  currency: CurrencyCode;
  user: string;
  token: string;
  onUpdateQty: (lineId: string, delta: number) => void;
  onRemoveLine: (lineId: string) => void;
  onUpdateLineGift: (lineId: string, recipient?: string, giftNote?: string) => void;
  onOpenLogin: () => void;
  onOrderCreated: (order: LocalOrder) => void;
  onClearCart: () => void;
  onToast: (msg: string) => void;
}

export function CartDrawer({
  open,
  onClose,
  cart,
  currency,
  user,
  token,
  onUpdateQty,
  onRemoveLine,
  onUpdateLineGift,
  onOpenLogin,
  onOrderCreated,
  onClearCart,
  onToast,
}: CartDrawerProps) {
  const [view, setView] = useState<"cart" | "checkout" | "receipt">("cart");
  const [discord, setDiscord] = useState("");
  const [payment, setPayment] = useState<string>(STORE_CONFIG.paymentMethods[0]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState<{ id: string; text: string; sentToDiscord: boolean } | null>(null);
  const [copiedOrder, setCopiedOrder] = useState(false);
  const [editingGiftId, setEditingGiftId] = useState<string | null>(null);
  const [giftNameInput, setGiftNameInput] = useState("");
  const [giftNoteInput, setGiftNoteInput] = useState("");

  useEffect(() => {
    if (!open) return;
    if (view === "receipt" && cart.length > 0) {
      setView("cart");
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose, view, cart.length]);

  if (!open) return null;

  const findPkg = (id: string) => RANK_PACKAGES.find((p) => p.id === id);

  const subtotal = cart.reduce((sum, item) => {
    const pkg = findPkg(item.productId);
    if (!pkg) return sum;
    return sum + getUnitPrice(pkg, currency) * item.qty;
  }, 0);

  const formattedTotal = formatAmount(subtotal, currency);

  const handlePlaceOrder = async () => {
    const cleanDiscord = discord.trim();
    if (!cleanDiscord) {
      setError("Drop your Discord username so staff know whose ticket to match.");
      return;
    }
    if (!token || !user) {
      onOpenLogin();
      onToast("Sign in with your Minecraft name first");
      return;
    }

    setBusy(true);
    setError("");

    const orderId = "MS-" + Math.random().toString(36).slice(2, 8).toUpperCase();
    const lines = cart.map((item) => {
      const pkg = findPkg(item.productId);
      const name = pkg ? pkg.name : item.productId;
      if (item.recipient) {
        const fromText = item.anonymous ? "Anonymous" : user;
        const notePart = item.giftNote ? ` | Note: "${item.giftNote}"` : "";
        return `${item.qty}x ${name} [GIFT -> ${item.recipient} from ${fromText}${notePart}]`;
      }
      return `${item.qty}x ${name}`;
    });

    const summaryText = [
      `Order ${orderId}`,
      `Buyer: ${user} (verified)`,
      `Discord: ${cleanDiscord}`,
      `Payment: ${payment}`,
      `Items: ${lines.join("; ")}`,
      `Total: ${formattedTotal} (${CURRENCIES[currency].code})`,
    ].join("\n");

    let sentToDiscord = false;
    try {
      const res = await fetch(apiUrl("/api/order"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ text: summaryText }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setError("Your sign-in timed out. Sign in again to send your order.");
        onOpenLogin();
        setBusy(false);
        return;
      }
      if (!res.ok) {
        setError(data.error || "Could not submit your order right now.");
        setBusy(false);
        return;
      }
      sentToDiscord = data.mode === "discord";
    } catch {
      // Fallback: still record local receipt so user can copy into Discord manually
      sentToDiscord = false;
    }

    const newOrder: LocalOrder = {
      id: orderId,
      status: "Waiting for payment",
      date: new Date().toISOString(),
      buyer: user,
      discord: cleanDiscord,
      payment,
      total: `${formattedTotal} (${currency})`,
      items: cart.map((item) => ({
        name: findPkg(item.productId)?.name || item.productId,
        qty: item.qty,
        recipient: item.recipient,
        giftNote: item.giftNote,
      })),
    };

    onOrderCreated(newOrder);
    onClearCart();
    setReceipt({ id: orderId, text: summaryText, sentToDiscord });
    setView("receipt");
    setBusy(false);
  };

  const copyReceipt = async () => {
    if (!receipt) return;
    try {
      await navigator.clipboard.writeText(receipt.text);
      setCopiedOrder(true);
      onToast("Order summary copied");
      setTimeout(() => setCopiedOrder(false), 1800);
    } catch {
      onToast("Copy failed—select the text above manually");
    }
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-40 flex justify-end bg-slate-950/75"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
    >
      <aside
        className="flex h-full w-full max-w-md flex-col border-l border-[var(--line)] bg-[var(--surface)] shadow-2xl sm:rounded-l-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--line)] px-6 py-4">
          <h2 className="font-display text-xl font-bold">
            {view === "cart" ? "Your Cart" : view === "checkout" ? "Checkout" : "Order Created"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] text-[var(--muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {view === "cart" && (
            <>
              {cart.length === 0 ? (
                <div className="py-16 text-center">
                  <p className="font-display text-lg font-semibold">Nothing in here yet</p>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    Pick a rank for yourself or send one as a gift to a friend.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[var(--line)]">
                  {cart.map((item) => {
                    const pkg = findPkg(item.productId);
                    if (!pkg) return null;
                    const unit = formatAmount(getUnitPrice(pkg, currency), currency);

                    return (
                      <div key={item.lineId} className="flex items-start justify-between gap-4 py-4 first:pt-0">
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 shrink-0 rounded-full"
                              style={{ backgroundColor: pkg.color }}
                              aria-hidden="true"
                            />
                            <span className="font-display text-base font-bold">{pkg.name} Rank</span>
                            <span className="font-mono-num text-xs text-[var(--muted)]">{unit}/mo</span>
                          </div>

                          {editingGiftId === item.lineId ? (
                            <div className="mt-2 space-y-2 rounded-2xl border border-[var(--line)] bg-[var(--surface-raised)] p-3 text-xs">
                              <input
                                type="text"
                                value={giftNameInput}
                                onChange={(e) => setGiftNameInput(e.target.value)}
                                placeholder="Friend's Minecraft username"
                                maxLength={16}
                                className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
                              />
                              <input
                                type="text"
                                value={giftNoteInput}
                                onChange={(e) => setGiftNoteInput(e.target.value)}
                                placeholder="Optional gift note"
                                maxLength={120}
                                className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
                              />
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const clean = giftNameInput.trim();
                                    if (!/^[A-Za-z0-9_]{3,16}$/.test(clean)) {
                                      onToast("Enter a valid 3-16 character Minecraft username");
                                      return;
                                    }
                                    onUpdateLineGift(item.lineId, clean, giftNoteInput.trim());
                                    setEditingGiftId(null);
                                  }}
                                  className="rounded-full bg-[var(--accent)] px-3 py-1 font-bold text-[var(--accent-ink)]"
                                >
                                  Save gift
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingGiftId(null)}
                                  className="rounded-full border border-[var(--line)] px-3 py-1 text-[var(--muted)]"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : item.recipient ? (
                            <div className="flex items-center gap-2 rounded-2xl border border-[var(--line)] bg-[var(--surface-raised)] px-2.5 py-1.5 text-xs">
                              <MinecraftAvatar username={item.recipient} size={24} />
                              <div className="min-w-0 flex-1">
                                <p className="flex items-center gap-1 font-semibold text-[var(--accent)]">
                                  <Gift className="h-3 w-3 shrink-0" />
                                  <span className="truncate">Gift for {item.recipient}</span>
                                </p>
                                {item.giftNote && (
                                  <p className="truncate text-[var(--muted)]">&ldquo;{item.giftNote}&rdquo;</p>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={() => onUpdateLineGift(item.lineId, undefined, undefined)}
                                className="shrink-0 text-[11px] font-medium text-[var(--muted)] hover:text-[var(--text)]"
                              >
                                For self
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                              <span>30-day rank · for you</span>
                              <span aria-hidden="true">·</span>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingGiftId(item.lineId);
                                  setGiftNameInput("");
                                  setGiftNoteInput("");
                                }}
                                className="font-semibold text-[var(--accent)] hover:underline"
                              >
                                Make it a gift
                              </button>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.lineId, -1)}
                            aria-label="Decrease quantity"
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface-raised)] hover:border-[var(--accent)]"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="font-mono-num w-6 text-center text-sm font-semibold">{item.qty}</span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.lineId, 1)}
                            aria-label="Increase quantity"
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface-raised)] hover:border-[var(--accent)]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveLine(item.lineId)}
                            aria-label="Remove item"
                            className="ml-1 flex h-7 w-7 items-center justify-center rounded-lg text-[var(--muted)] hover:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {view === "checkout" && (
            <div className="space-y-5">
              <div className="flex items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface-raised)] px-4 py-3">
                <MinecraftAvatar username={user} size={36} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-500">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Signed in</span>
                  </div>
                  <p className="truncate font-display text-base font-bold">{user}</p>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="checkout-discord" className="block text-sm font-medium text-[var(--text)]">
                  Your Discord username
                </label>
                <input
                  id="checkout-discord"
                  type="text"
                  value={discord}
                  onChange={(e) => {
                    setDiscord(e.target.value);
                    setError("");
                  }}
                  placeholder="e.g. yourname"
                  autoComplete="off"
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface-raised)] px-3.5 py-2.5 text-sm text-[var(--text)] placeholder:text-[var(--muted)]/60 focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="checkout-pay" className="block text-sm font-medium text-[var(--text)]">
                  Payment method
                </label>
                <select
                  id="checkout-pay"
                  value={payment}
                  onChange={(e) => setPayment(e.target.value)}
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface-raised)] px-3.5 py-2.5 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
                >
                  {STORE_CONFIG.paymentMethods.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <p className="text-xs leading-relaxed text-[var(--muted)]">
                Once you place this order, open a ticket in our Discord with your order ID and payment screenshot. Staff check it and push the rank (or gift) straight to the server.
              </p>

              {error && <p className="text-sm font-medium text-rose-400">{error}</p>}
            </div>
          )}

          {view === "receipt" && receipt && (
            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm">
                <p className="font-bold text-emerald-400">Order {receipt.id} is saved</p>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  {receipt.sentToDiscord
                    ? "We sent the details to our staff Discord. Open a ticket there and drop your payment screenshot with this ID."
                    : "Copy the order summary below and paste it inside a ticket on our Discord along with your payment screenshot."}
                </p>
              </div>

              <pre className="font-mono-num max-h-56 overflow-auto rounded-xl border border-dashed border-[var(--accent)]/60 bg-[var(--surface-raised)] p-3.5 text-xs leading-relaxed whitespace-pre-wrap text-[var(--text)]">
                {receipt.text}
              </pre>
            </div>
          )}
        </div>

        {/* Footer */}
        {view === "cart" && cart.length > 0 && (
          <div className="space-y-3 border-t border-[var(--line)] bg-[var(--surface-raised)] px-6 py-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-[var(--muted)]">Total</span>
              <span className="font-mono-num text-xl font-extrabold">{formattedTotal}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                if (!token) {
                  onOpenLogin();
                  onToast("Sign in with Minecraft to check out");
                  return;
                }
                setError("");
                setView("checkout");
              }}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-4 py-3 text-sm font-bold text-[var(--accent-ink)] transition-transform duration-150 hover:brightness-110 active:scale-[0.99]"
            >
              <span>{token ? "Continue to checkout" : "Sign in to checkout"}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {view === "checkout" && (
          <div className="space-y-2.5 border-t border-[var(--line)] bg-[var(--surface-raised)] px-6 py-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-[var(--muted)]">Total</span>
              <span className="font-mono-num text-xl font-extrabold">{formattedTotal}</span>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={handlePlaceOrder}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-4 py-3 text-sm font-bold text-[var(--accent-ink)] transition-transform duration-150 hover:brightness-110 active:scale-[0.99] disabled:opacity-60"
            >
              <span>{busy ? "Placing order..." : "Place order"}</span>
            </button>
            <button
              type="button"
              onClick={() => setView("cart")}
              className="w-full rounded-full border border-[var(--line)] px-4 py-2.5 text-xs font-semibold text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--text)]"
            >
              Back to cart
            </button>
          </div>
        )}

        {view === "receipt" && receipt && (
          <div className="space-y-2.5 border-t border-[var(--line)] bg-[var(--surface-raised)] px-6 py-4">
            <button
              type="button"
              onClick={copyReceipt}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-4 py-3 text-sm font-bold text-[var(--accent-ink)] transition-transform duration-150 hover:brightness-110"
            >
              {copiedOrder ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>{copiedOrder ? "Copied" : "Copy order message"}</span>
            </button>
            <a
              href={STORE_CONFIG.discordInvite}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#5865F2] px-4 py-2.5 text-sm font-semibold text-white hover:brightness-110"
            >
              <span>Open Discord</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        )}
      </aside>
    </div>
  );
}
