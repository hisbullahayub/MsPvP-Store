import { useState } from 'react';
import { Check, Gift, Minus, Plus, ShoppingCart, X } from 'lucide-react';
import { CurrencyCode, RankPackage, formatPrice } from '../data/storeData';
import { PackageVisual } from './PackageVisual';

interface PackageModalProps {
  pkg: RankPackage | null;
  effectivePriceUsd: number;
  upgradedFromLabel?: string;
  currency: CurrencyCode;
  onClose: () => void;
  onAddToCart: (
    pkg: RankPackage,
    quantity: number,
    unitPriceUsd: number,
    giftTo?: string,
    upgradedFrom?: string
  ) => void;
}

export function PackageModal({
  pkg,
  effectivePriceUsd,
  upgradedFromLabel,
  currency,
  onClose,
  onAddToCart,
}: PackageModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [isGift, setIsGift] = useState(false);
  const [giftIgn, setGiftIgn] = useState('');

  if (!pkg) return null;

  const finalUnitPrice = isGift ? pkg.priceUsd : effectivePriceUsd;

  const handleConfirmAdd = () => {
    onAddToCart(
      pkg,
      quantity,
      finalUnitPrice,
      isGift && giftIgn.trim() ? giftIgn.trim() : undefined,
      !isGift ? upgradedFromLabel : undefined
    );
    setQuantity(1);
    setIsGift(false);
    setGiftIgn('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-pkg-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl bg-[#0b182c] border border-sky-400/25 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-sky-400/15 px-5 py-4">
          <div className="flex items-center gap-2 text-xs text-sky-300">
            <span>Ranks</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="text-slate-400">{pkg.duration}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close rank details"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-sky-400/10 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-5 border-b md:border-b-0 md:border-r border-sky-400/15 bg-[#071120]">
            <PackageVisual pkg={pkg} />
            <div className="p-4 space-y-1">
              <p className="text-xs text-slate-400">
                {!isGift && upgradedFromLabel ? `Upgrade from ${upgradedFromLabel}` : 'Rank Price'}
              </p>
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-2xl font-bold text-white tabular-nums">
                  {formatPrice(finalUnitPrice * quantity, currency)}
                </span>
                {finalUnitPrice < pkg.priceUsd && (
                  <span className="font-mono text-xs text-slate-500 line-through tabular-nums">
                    {formatPrice(pkg.priceUsd * quantity, currency)}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="md:col-span-7 p-5 flex flex-col justify-between space-y-5">
            <div>
              <h3 id="modal-pkg-title" className="font-display text-2xl font-bold text-white">
                {pkg.title}
              </h3>
              <p className="mt-1.5 text-sm text-slate-300">{pkg.shortDesc}</p>

              <p className="mt-4 text-xs font-semibold text-sky-300">Included Perks</p>
              <ul className="mt-2 space-y-2">
                {pkg.perks.map((perk) => (
                  <li key={perk} className="flex items-start gap-2 text-sm text-slate-200">
                    <Check
                      className="w-4 h-4 text-sky-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-4 border-t border-sky-400/15 pt-4">
              <div>
                <label className="inline-flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isGift}
                    onChange={(e) => setIsGift(e.target.checked)}
                    className="rounded border-sky-400/30 bg-[#060d18] text-sky-500 focus:ring-sky-400"
                  />
                  <Gift className="w-4 h-4 text-sky-400" aria-hidden="true" />
                  <span>Gift this rank to a friend</span>
                </label>

                {isGift && (
                  <input
                    type="text"
                    value={giftIgn}
                    onChange={(e) => setGiftIgn(e.target.value)}
                    placeholder="Recipient Minecraft username..."
                    maxLength={20}
                    className="mt-2 w-full rounded-lg border border-sky-400/25 bg-[#060d18] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                  />
                )}
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-1 rounded-lg border border-sky-400/20 bg-[#060d18] p-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="rounded-md p-1.5 text-slate-300 hover:bg-sky-400/10 hover:text-white cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-8 text-center font-mono text-sm font-semibold text-white tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    aria-label="Increase quantity"
                    className="rounded-md p-1.5 text-slate-300 hover:bg-sky-400/10 hover:text-white cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleConfirmAdd}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-sky-500 hover:bg-sky-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" aria-hidden="true" />
                  <span>Add to Cart</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
