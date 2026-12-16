import { useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import {
  COUPON_CODES,
  CartItem,
  CurrencyCode,
  OrderRecord,
  SERVER_IP,
  SupporterEntry,
  formatPrice,
} from '../data/storeData';
import { PlayerAvatar } from './PlayerAvatar';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  currency: CurrencyCode;
  playerIgn: string;
  onSetPlayerIgn: (ign: string) => void;
  onUpdateQty: (
    pkgId: string,
    giftTo: string | undefined,
    upgradedFrom: string | undefined,
    delta: number
  ) => void;
  onRemoveItem: (
    pkgId: string,
    giftTo: string | undefined,
    upgradedFrom: string | undefined
  ) => void;
  onClearCart: () => void;
  onOrderComplete: (newPurchases: SupporterEntry[], record: OrderRecord) => void;
}

type PaymentMethod = 'Card' | 'PayPal' | 'EasyPaisa / JazzCash' | 'Gift Card';

export function CartDrawer({
  open,
  onClose,
  items,
  currency,
  playerIgn,
  onSetPlayerIgn,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onOrderComplete,
}: CartDrawerProps) {
  const [ignDraft, setIgnDraft] = useState(playerIgn);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Card');
  const [agreedTerms, setAgreedTerms] = useState(true);
  const [orderReceipt, setOrderReceipt] = useState<OrderRecord | null>(null);

  if (!open) return null;

  const subtotalUsd = items.reduce(
    (acc, item) => acc + item.unitPriceUsd * item.quantity,
    0
  );
  const discountPct = appliedCoupon ? COUPON_CODES[appliedCoupon]?.discountPct ?? 0 : 0;
  const discountUsd = subtotalUsd * (discountPct / 100);
  const totalUsd = Math.max(0, subtotalUsd - discountUsd);

  const activeIgn = playerIgn || ignDraft.trim();

  const applyCodeValue = (rawCode: string) => {
    const code = rawCode.trim().toUpperCase();
    if (!code) return;
    if (COUPON_CODES[code]) {
      setAppliedCoupon(code);
      setCouponInput(code);
      setCouponError(null);
    } else {
      setCouponError('Invalid code. Try MSPVP10, BLUE15, or KAZE10.');
    }
  };

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    applyCodeValue(couponInput);
  };

  const handleCheckout = () => {
    if (!activeIgn || items.length === 0 || !agreedTerms) return;
    if (!playerIgn && ignDraft.trim()) {
      onSetPlayerIgn(ignDraft.trim());
    }
    const orderNum = `MS-${Math.floor(100000 + Math.random() * 900000)}`;
    const totalFormatted = formatPrice(totalUsd, currency);
    const itemsSummary = items
      .map((i) => `${i.quantity}x ${i.pkg.title}${i.giftTo ? ` (Gift: ${i.giftTo})` : ''}`)
      .join(', ');

    const record: OrderRecord = {
      orderId: orderNum,
      ign: activeIgn,
      itemsSummary,
      totalFormatted,
      method: paymentMethod,
      createdAt: 'Just now',
    };

    const newTickerEntries: SupporterEntry[] = items.map((item) => ({
      ign: item.giftTo || activeIgn,
      rankTitle: item.pkg.title,
      rankTag: item.pkg.tagPrefix,
      amountUsd: item.unitPriceUsd * item.quantity,
      timeAgo: 'just now',
    }));

    onOrderComplete(newTickerEntries, record);
    setOrderReceipt(record);
    onClearCart();
    setAppliedCoupon(null);
    setCouponInput('');
  };

  const handleClose = () => {
    setOrderReceipt(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
      onClick={handleClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-[#081324] border-l border-sky-400/20 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-sky-400/15 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-sky-400" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-white">Your Store Cart</h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close cart"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-sky-400/10 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {orderReceipt ? (
          <div className="flex flex-1 flex-col items-center justify-center p-6 text-center space-y-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-500/20 border border-sky-400/40 text-sky-300">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <p className="font-mono text-xs font-semibold text-sky-300">
                Order {orderReceipt.orderId} Confirmed
              </p>
              <h3 className="mt-1 font-display text-2xl font-bold text-white">
                Rank Queued for Delivery
              </h3>
              <p className="mt-2 text-sm text-slate-300">
                Delivering to <span className="font-semibold text-white">{orderReceipt.ign}</span>{' '}
                on <span className="font-mono text-sky-300">{SERVER_IP}</span>.
              </p>
            </div>

            <div className="w-full rounded-xl bg-[#0b182c] border border-sky-400/15 p-4 text-left space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-slate-400">Packages</span>
                <span className="font-medium text-white text-right">{orderReceipt.itemsSummary}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Payment Method</span>
                <span className="font-medium text-white">{orderReceipt.method}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Total Paid</span>
                <span className="font-mono font-bold text-sky-300 tabular-nums">
                  {orderReceipt.totalFormatted}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">In-Game Command</span>
                <span className="font-mono text-white">/claim</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="w-full rounded-lg bg-sky-500 hover:bg-sky-400 px-5 py-3 text-sm font-semibold text-slate-950 cursor-pointer"
            >
              Return to Store
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0b182c] border border-sky-400/15 text-slate-400">
              <ShoppingBag className="w-7 h-7" />
            </div>
            <p className="mt-4 font-display text-lg font-semibold text-white">
              Your cart is empty
            </p>
            <p className="mt-1 text-sm text-slate-400 max-w-xs">
              Choose a lifetime network rank from the store to get started.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-5 rounded-lg bg-sky-500 hover:bg-sky-400 px-5 py-2.5 text-sm font-semibold text-slate-950 cursor-pointer"
            >
              Browse Ranks
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              <div className="rounded-xl bg-[#0b182c] border border-sky-400/15 p-3.5">
                <div className="flex items-center gap-3">
                  <PlayerAvatar username={activeIgn} size={36} />
                  <div className="flex-1 min-w-0">
                    <label
                      htmlFor="cart-ign-input"
                      className="block text-xs text-slate-400"
                    >
                      Delivering to Minecraft IGN
                    </label>
                    {playerIgn ? (
                      <p className="text-sm font-semibold text-white truncate">
                        {playerIgn}
                      </p>
                    ) : (
                      <input
                        id="cart-ign-input"
                        type="text"
                        value={ignDraft}
                        onChange={(e) => setIgnDraft(e.target.value)}
                        placeholder="Enter username before checkout..."
                        className="mt-1 w-full rounded-md border border-sky-400/25 bg-[#060d18] px-2.5 py-1.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                      />
                    )}
                  </div>
                </div>
              </div>

              <ul className="space-y-3">
                {items.map((item) => (
                  <li
                    key={`${item.pkg.id}-${item.giftTo ?? 'self'}-${item.upgradedFrom ?? 'base'}`}
                    className="rounded-xl bg-[#0b182c] border border-sky-400/15 p-3.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-display text-sm font-bold text-white truncate">
                          {item.pkg.title}
                        </p>
                        <p className="text-xs text-slate-400">
                          {item.upgradedFrom
                            ? `Upgrade from ${item.upgradedFrom}`
                            : item.pkg.duration}
                          {item.giftTo ? ` · Gift for ${item.giftTo}` : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onRemoveItem(item.pkg.id, item.giftTo, item.upgradedFrom)
                        }
                        aria-label={`Remove ${item.pkg.title}`}
                        className="text-slate-500 hover:text-rose-400 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center gap-1 rounded-lg border border-sky-400/20 bg-[#060d18] p-0.5">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQty(item.pkg.id, item.giftTo, item.upgradedFrom, -1)
                          }
                          aria-label="Decrease quantity"
                          className="rounded p-1 text-slate-300 hover:text-white cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-7 text-center font-mono text-xs font-semibold text-white tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQty(item.pkg.id, item.giftTo, item.upgradedFrom, 1)
                          }
                          aria-label="Increase quantity"
                          className="rounded p-1 text-slate-300 hover:text-white cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="font-mono text-sm font-bold text-sky-300 tabular-nums">
                        {formatPrice(item.unitPriceUsd * item.quantity, currency)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Creator / Promo Code Selector */}
              <form onSubmit={handleApplyCoupon} className="space-y-2">
                <label htmlFor="coupon-code" className="text-xs font-medium text-slate-300">
                  Promo or Creator Support Code
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag
                      className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="coupon-code"
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Enter code..."
                      className="w-full rounded-lg border border-sky-400/20 bg-[#060d18] pl-8 pr-3 py-2 text-xs font-mono text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-lg border border-sky-400/30 bg-[#0b182c] hover:border-sky-400/60 px-3.5 py-2 text-xs font-semibold text-sky-300 cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="text-slate-400">Quick codes:</span>
                  {Object.keys(COUPON_CODES).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => applyCodeValue(code)}
                      className="font-mono text-sky-300 hover:text-sky-200 underline cursor-pointer"
                    >
                      {code}
                    </button>
                  ))}
                </div>
                {couponError && <p className="text-xs text-rose-400">{couponError}</p>}
                {appliedCoupon && (
                  <p className="text-xs text-sky-300">
                    Applied {appliedCoupon}: {COUPON_CODES[appliedCoupon].label}
                  </p>
                )}
              </form>

              <div className="space-y-2">
                <p className="text-xs font-medium text-slate-300">Payment Gateway</p>
                <div className="grid grid-cols-2 gap-2">
                  {(['Card', 'PayPal', 'EasyPaisa / JazzCash', 'Gift Card'] as PaymentMethod[]).map(
                    (method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`rounded-lg border px-3 py-2 text-xs font-medium text-left transition-colors cursor-pointer ${
                          paymentMethod === method
                            ? 'border-sky-400 bg-sky-500/15 text-sky-200'
                            : 'border-sky-400/15 bg-[#0b182c] text-slate-300 hover:border-sky-400/35'
                        }`}
                      >
                        {method}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>

            <div className="border-t border-sky-400/15 bg-[#060d18] p-5 space-y-4">
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-slate-400">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">
                    {formatPrice(subtotalUsd, currency)}
                  </span>
                </div>
                {discountUsd > 0 && (
                  <div className="flex justify-between text-sky-300">
                    <span>Discount ({appliedCoupon})</span>
                    <span className="font-mono tabular-nums">
                      -{formatPrice(discountUsd, currency)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-base font-bold text-white pt-1 border-t border-sky-400/10">
                  <span>Total</span>
                  <span className="font-mono text-sky-300 tabular-nums">
                    {formatPrice(totalUsd, currency)}
                  </span>
                </div>
              </div>

              <label className="flex items-start gap-2 text-xs text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreedTerms}
                  onChange={(e) => setAgreedTerms(e.target.checked)}
                  className="mt-0.5 rounded border-sky-400/30 bg-[#0b182c] text-sky-500 focus:ring-sky-400"
                />
                <span>
                  I confirm my Minecraft username is accurate and agree to the MSPVP Store
                  Terms &amp; Refund Policy.
                </span>
              </label>

              <button
                type="button"
                disabled={!activeIgn || !agreedTerms}
                onClick={handleCheckout}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-45 disabled:cursor-not-allowed px-5 py-3 text-sm font-semibold text-slate-950 transition-colors cursor-pointer"
              >
                <CreditCard className="w-4 h-4" aria-hidden="true" />
                <span>
                  {activeIgn
                    ? `Complete Purchase · ${formatPrice(totalUsd, currency)}`
                    : 'Enter Username Above to Checkout'}
                </span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
