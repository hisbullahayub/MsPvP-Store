/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import { CommunityPage } from './components/CommunityPage';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { HomeShowcase } from './components/HomeShowcase';
import { LeaderboardPage } from './components/LeaderboardPage';
import { LivePurchaseTicker } from './components/LivePurchaseTicker';
import { PackageModal } from './components/PackageModal';
import { RankFeaturesToolkit } from './components/RankFeaturesToolkit';
import { FaqPage, RulesPage } from './components/RulesAndFaqPages';
import { StoreCatalog } from './components/StoreCatalog';
import {
  ARENA_ALT_IMAGE,
  CartItem,
  CurrencyCode,
  OrderRecord,
  RECENT_PURCHASES,
  RankPackage,
  RoutePath,
  SupporterEntry,
} from './data/storeData';

const STORAGE_KEY_CART = 'mspvp_ranks_cart_v2';
const STORAGE_KEY_IGN = 'mspvp_store_ign_v1';
const STORAGE_KEY_ORDERS = 'mspvp_store_orders_v1';

const VALID_ROUTES: RoutePath[] = [
  '/',
  '/ranks',
  '/leaderboard',
  '/community',
  '/rules',
  '/faq',
];

function getInitialRoute(): RoutePath {
  if (typeof window === 'undefined') return '/';
  const path = window.location.pathname as RoutePath;
  return VALID_ROUTES.includes(path) ? path : '/';
}

export default function App() {
  const [route, setRoute] = useState<RoutePath>(getInitialRoute);
  const [playerIgn, setPlayerIgn] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_IGN) || '';
    } catch {
      return '';
    }
  });
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [currentOwnedRankId, setCurrentOwnedRankId] = useState<string>('none');

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CART);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [purchases, setPurchases] = useState<SupporterEntry[]>(RECENT_PURCHASES);
  const [orders, setOrders] = useState<OrderRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ORDERS);
      return saved ? (JSON.parse(saved) as OrderRecord[]) : [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedModal, setSelectedModal] = useState<{
    pkg: RankPackage;
    effectiveUsd: number;
    upgradedFrom?: string;
  } | null>(null);

  useEffect(() => {
    const onPopState = () => {
      setRoute(getInitialRoute());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (nextRoute: RoutePath) => {
    if (window.location.pathname !== nextRoute) {
      window.history.pushState({}, '', nextRoute);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CART, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_IGN, playerIgn);
    } catch {
      // Ignore storage quota errors
    }
  }, [playerIgn]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ORDERS, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  const handleAddToCart = (
    pkg: RankPackage,
    qty: number,
    unitPriceUsd: number,
    giftTo?: string,
    upgradedFrom?: string
  ) => {
    setCart((prev) => {
      const existingIdx = prev.findIndex(
        (item) =>
          item.pkg.id === pkg.id &&
          item.giftTo === giftTo &&
          item.upgradedFrom === upgradedFrom
      );
      if (existingIdx > -1) {
        return prev.map((item, idx) =>
          idx === existingIdx ? { ...item, quantity: item.quantity + qty } : item
        );
      }
      return [...prev, { pkg, quantity: qty, unitPriceUsd, giftTo, upgradedFrom }];
    });
  };

  const handleUpdateQty = (
    pkgId: string,
    giftTo: string | undefined,
    upgradedFrom: string | undefined,
    delta: number
  ) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.pkg.id === pkgId &&
          item.giftTo === giftTo &&
          item.upgradedFrom === upgradedFrom
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (
    pkgId: string,
    giftTo: string | undefined,
    upgradedFrom: string | undefined
  ) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          !(
            item.pkg.id === pkgId &&
            item.giftTo === giftTo &&
            item.upgradedFrom === upgradedFrom
          )
      )
    );
  };

  const handleOrderComplete = (
    newPurchases: SupporterEntry[],
    record: OrderRecord
  ) => {
    setPurchases((prev) => [...newPurchases, ...prev]);
    setOrders((prev) => [record, ...prev]);
  };

  const totalItemsCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="relative min-h-screen flex flex-col bg-[#060d18] text-slate-100 overflow-x-hidden">
      {/* Lightweight atmospheric Minecraft PvP background layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-12"
        style={{
          backgroundImage: `url(${ARENA_ALT_IMAGE})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-[#060d18]/80 via-[#060d18]/92 to-[#060d18]"
      />

      <Header
        currentRoute={route}
        onNavigate={navigate}
        cartCount={totalItemsCount}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* Live Recent Purchases Ticker with Minecraft Heads */}
      <div className="relative z-10">
        <LivePurchaseTicker purchases={purchases} currency={currency} />
      </div>

      <main className="relative z-10 flex-1">
        {route === '/' && (
          <>
            <Hero onNavigate={navigate} />
            <HomeShowcase currency={currency} onNavigate={navigate} />
          </>
        )}

        {route === '/ranks' && (
          <>
            <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-8 sm:pt-10">
              <p className="font-mono text-xs font-semibold text-sky-300">
                store.mspvp.net/ranks
              </p>
            </div>
            <StoreCatalog
              playerIgn={playerIgn}
              onSetPlayerIgn={setPlayerIgn}
              currency={currency}
              onChangeCurrency={setCurrency}
              currentOwnedRankId={currentOwnedRankId}
              onChangeOwnedRankId={setCurrentOwnedRankId}
              onAddToCart={(pkg, unitPrice, upgradedFrom) =>
                handleAddToCart(pkg, 1, unitPrice, undefined, upgradedFrom)
              }
              onSelectPackage={(pkg, effectiveUsd, upgradedFrom) =>
                setSelectedModal({ pkg, effectiveUsd, upgradedFrom })
              }
            />
            <RankFeaturesToolkit playerIgn={playerIgn} currency={currency} />
          </>
        )}

        {route === '/leaderboard' && <LeaderboardPage currency={currency} />}

        {route === '/community' && (
          <CommunityPage currency={currency} purchases={purchases} orders={orders} />
        )}

        {route === '/rules' && <RulesPage onNavigate={navigate} />}

        {route === '/faq' && <FaqPage onNavigate={navigate} />}
      </main>

      <Footer onNavigate={navigate} />

      <PackageModal
        pkg={selectedModal?.pkg ?? null}
        effectivePriceUsd={selectedModal?.effectiveUsd ?? 0}
        upgradedFromLabel={selectedModal?.upgradedFrom}
        currency={currency}
        onClose={() => setSelectedModal(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        open={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        currency={currency}
        playerIgn={playerIgn}
        onSetPlayerIgn={setPlayerIgn}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCart([])}
        onOrderComplete={handleOrderComplete}
      />
    </div>
  );
}
