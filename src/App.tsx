import { useState, useEffect, useCallback } from "react";
import { ShoppingBag, Sun, Moon, Download, User, ExternalLink, Menu, X } from "lucide-react";
import { AnimatedLogo } from "./components/AnimatedLogo";
import { MinecraftAvatar } from "./components/MinecraftAvatar";
import { LoginModal } from "./components/LoginModal";
import { PackageModal } from "./components/PackageModal";
import { CartDrawer } from "./components/CartDrawer";
import { HomePage } from "./pages/HomePage";
import { RanksPage } from "./pages/RanksPage";
import { FaqPage } from "./pages/FaqPage";
import { PolicyPage } from "./pages/PolicyPage";
import { SupportPage } from "./pages/SupportPage";
import {
  apiUrl,
  CURRENCIES,
  STORE_CONFIG,
  type CartItem,
  type CurrencyCode,
  type LocalOrder,
  type RankPackage,
  type StoreRoute,
} from "./data/store";

const STORAGE_KEY = "mspvp_store_v2";
const VALID_MC_NAME = /^[A-Za-z0-9_]{3,16}$/;

const NAV_LINKS: Array<{ path: StoreRoute; label: string }> = [
  { path: "/", label: "Home" },
  { path: "/ranks", label: "Ranks" },
  { path: "/faq", label: "FAQ" },
  { path: "/policy", label: "Policy" },
  { path: "/support", label: "Support" },
];

function normalizeRoute(pathname: string): StoreRoute {
  const clean = pathname.replace(/\/+$/, "") || "/";
  if (clean === "/ranks" || clean === "/faq" || clean === "/policy" || clean === "/support") {
    return clean;
  }
  return "/";
}

interface PersistedPrefs {
  theme: "dark" | "light";
  currency: CurrencyCode;
  cart: CartItem[];
  orders: Record<string, LocalOrder>;
}

function loadPrefs(): PersistedPrefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        theme: parsed.theme === "light" ? "light" : "dark",
        currency: parsed.currency && parsed.currency in CURRENCIES ? parsed.currency : STORE_CONFIG.defaultCurrency,
        cart: Array.isArray(parsed.cart) ? parsed.cart : [],
        orders: parsed.orders && typeof parsed.orders === "object" ? parsed.orders : {},
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    theme: "dark",
    currency: STORE_CONFIG.defaultCurrency,
    cart: [],
    orders: {},
  };
}

export default function App() {
  const [route, setRoute] = useState<StoreRoute>(() =>
    typeof window !== "undefined" ? normalizeRoute(window.location.pathname) : "/"
  );
  const [prefs, setPrefs] = useState<PersistedPrefs>(() => loadPrefs());
  const [user, setUser] = useState("");
  const [token, setToken] = useState("");

  const [loginOpen, setLoginOpen] = useState(false);
  const [prefillUser, setPrefillUser] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [inspectPkg, setInspectPkg] = useState<RankPackage | null>(null);

  const [toastMsg, setToastMsg] = useState("");
  const [copiedIp, setCopiedIp] = useState(false);
  const [downloadingZip, setDownloadingZip] = useState(false);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  const navigate = useCallback((nextRoute: StoreRoute) => {
    setRoute(nextRoute);
    setMobileMenuOpen(false);
    if (typeof window !== "undefined") {
      if (normalizeRoute(window.location.pathname) !== nextRoute) {
        window.history.pushState({}, "", nextRoute);
      }
      window.scrollTo(0, 0);
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRoute(normalizeRoute(window.location.pathname));
      setMobileMenuOpen(false);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(""), 2400);
    return () => clearTimeout(t);
  }, [toastMsg]);

  useEffect(() => {
    const root = document.documentElement;
    if (prefs.theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // ignore storage quota errors
    }
  }, [prefs]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qUser = params.get("u")?.trim();
    if (qUser && VALID_MC_NAME.test(qUser)) {
      setPrefillUser(qUser);
      setLoginOpen(true);
    }
  }, []);

  const cartCount = prefs.cart.reduce((sum, item) => sum + item.qty, 0);

  const addSelfToCart = (pkg: RankPackage) => {
    setPrefs((prev) => {
      const lineId = `self:${pkg.id}`;
      const existing = prev.cart.find((c) => c.lineId === lineId);
      const nextCart = existing
        ? prev.cart.map((c) => (c.lineId === lineId ? { ...c, qty: c.qty + 1 } : c))
        : [...prev.cart, { lineId, productId: pkg.id, qty: 1 }];
      return { ...prev, cart: nextCart };
    });
    showToast(`${pkg.name} rank added to your cart`);
  };

  const addGiftToCart = ({
    pkg,
    recipient,
    note,
    anonymous,
  }: {
    pkg: RankPackage;
    recipient: string;
    note: string;
    anonymous: boolean;
  }) => {
    setPrefs((prev) => {
      const lineId = `gift:${pkg.id}:${recipient.toLowerCase()}:${Date.now()}`;
      const nextCart: CartItem[] = [
        ...prev.cart,
        {
          lineId,
          productId: pkg.id,
          qty: 1,
          recipient,
          giftNote: note || undefined,
          anonymous,
        },
      ];
      return { ...prev, cart: nextCart };
    });
    showToast(`${pkg.name} gift for ${recipient} added to cart`);
    setCartOpen(true);
  };

  const updateCartQty = (lineId: string, delta: number) => {
    setPrefs((prev) => {
      const nextCart = prev.cart
        .map((c) => (c.lineId === lineId ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0);
      return { ...prev, cart: nextCart };
    });
  };

  const removeCartLine = (lineId: string) => {
    setPrefs((prev) => ({
      ...prev,
      cart: prev.cart.filter((c) => c.lineId !== lineId),
    }));
  };

  const updateCartLineGift = (lineId: string, recipient?: string, giftNote?: string) => {
    setPrefs((prev) => ({
      ...prev,
      cart: prev.cart.map((c) =>
        c.lineId === lineId
          ? { ...c, recipient, giftNote: giftNote || undefined }
          : c
      ),
    }));
  };

  const handleCopyIp = async () => {
    try {
      await navigator.clipboard.writeText(STORE_CONFIG.serverIP);
      setCopiedIp(true);
      showToast(`Server IP copied: ${STORE_CONFIG.serverIP}`);
      setTimeout(() => setCopiedIp(false), 1800);
    } catch {
      showToast(`Server IP: ${STORE_CONFIG.serverIP}`);
    }
  };

  const handleSignOut = async () => {
    if (token) {
      fetch(apiUrl("/api/auth/logout"), {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    setToken("");
    setUser("");
    showToast("Signed out");
  };

  const handleDownloadZip = async () => {
    if (downloadingZip) return;
    setDownloadingZip(true);
    try {
      const res = await fetch("/api/export-zip", { cache: "no-store" });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Server returned ${res.status}`);
      }
      const buf = await res.arrayBuffer();
      const bytes = new Uint8Array(buf);
      if (bytes.length < 4 || bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
        throw new Error("Download did not return a valid ZIP archive.");
      }
      const blob = new Blob([bytes], { type: "application/zip" });
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = "mspvp-store-full.zip";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 4000);
      showToast("Downloaded mspvp-store-full.zip");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not download the ZIP right now.";
      showToast(msg);
    } finally {
      setDownloadingZip(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--canvas)] text-[var(--text)]">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--canvas)]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6">
          {/* Zone 1: Brand */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate("/");
            }}
            className="group flex shrink-0 items-center gap-2.5 whitespace-nowrap"
          >
            <AnimatedLogo variant="nav" />
            <span className="font-display text-lg font-extrabold tracking-tight">{STORE_CONFIG.serverName}</span>
          </a>

          {/* Zone 2: Desktop Nav Links */}
          <nav className="hidden items-center gap-6 text-sm font-medium md:flex" aria-label="Main navigation">
            {NAV_LINKS.map((item) => {
              const active = route === item.path;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(item.path);
                  }}
                  className={`relative py-1 whitespace-nowrap transition-colors ${
                    active ? "font-semibold text-[var(--text)]" : "text-[var(--muted)] hover:text-[var(--text)]"
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute right-0 -bottom-[21px] left-0 h-0.5 rounded-full bg-[var(--accent)]"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Actions */}
          <div className="flex shrink-0 items-center gap-2">
            <select
              aria-label="Currency"
              value={prefs.currency}
              onChange={(e) =>
                setPrefs((prev) => ({ ...prev, currency: e.target.value as CurrencyCode }))
              }
              className="font-mono-num hidden h-9 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--text)] focus:border-[var(--accent)] focus:outline-none sm:block"
            >
              {Object.values(CURRENCIES).map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() =>
                setPrefs((prev) => ({ ...prev, theme: prev.theme === "dark" ? "light" : "dark" }))
              }
              aria-label="Switch color theme"
              className="hidden h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text)] sm:flex"
            >
              {prefs.theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setLoginOpen(true)}
              className="inline-flex h-9 items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3.5 text-xs font-semibold whitespace-nowrap transition-colors hover:border-[var(--accent)]"
            >
              {token && user ? (
                <>
                  <MinecraftAvatar username={user} size={20} />
                  <span className="max-w-[84px] truncate">{user}</span>
                </>
              ) : (
                <>
                  <User className="h-3.5 w-3.5 text-[var(--muted)]" />
                  <span>Sign in</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex h-9 items-center gap-2 rounded-full bg-[var(--accent)] px-3.5 text-xs font-bold text-[var(--accent-ink)] whitespace-nowrap transition-transform duration-150 hover:brightness-110 active:scale-[0.98]"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Cart</span>
              <span className="font-mono-num rounded-full bg-black/20 px-1.5 py-0.5 text-[11px] leading-none">
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--text)] md:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Dropdown */}
        {mobileMenuOpen && (
          <div className="border-t border-[var(--line)] bg-[var(--surface)] px-4 py-4 md:hidden">
            <nav className="grid gap-1" aria-label="Mobile navigation">
              {NAV_LINKS.map((item) => {
                const active = route === item.path;
                return (
                  <a
                    key={item.path}
                    href={item.path}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(item.path);
                    }}
                    className={`rounded-full px-4 py-2.5 text-sm font-semibold ${
                      active
                        ? "bg-[var(--surface-raised)] text-[var(--accent)]"
                        : "text-[var(--text)] hover:bg-[var(--surface-raised)]"
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>

            <div className="mt-3 flex items-center gap-2 border-t border-[var(--line)] pt-3 sm:hidden">
              <select
                aria-label="Currency"
                value={prefs.currency}
                onChange={(e) =>
                  setPrefs((prev) => ({ ...prev, currency: e.target.value as CurrencyCode }))
                }
                className="font-mono-num h-9 flex-1 rounded-full border border-[var(--line)] bg-[var(--surface-raised)] px-3.5 text-xs font-semibold text-[var(--text)]"
              >
                {Object.values(CURRENCIES).map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() =>
                  setPrefs((prev) => ({ ...prev, theme: prev.theme === "dark" ? "light" : "dark" }))
                }
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--surface-raised)] px-3.5 text-xs font-semibold text-[var(--text)]"
              >
                {prefs.theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                <span>{prefs.theme === "dark" ? "Light" : "Dark"}</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Active Page Content */}
      <main className="flex-1">
        {route === "/" && (
          <HomePage
            currency={prefs.currency}
            copiedIp={copiedIp}
            onCopyIp={handleCopyIp}
            onNavigate={navigate}
            onInspectPkg={setInspectPkg}
            onAddToCart={addSelfToCart}
          />
        )}
        {route === "/ranks" && (
          <RanksPage
            currency={prefs.currency}
            onInspectPkg={setInspectPkg}
            onAddToCart={addSelfToCart}
          />
        )}
        {route === "/faq" && <FaqPage onNavigate={navigate} />}
        {route === "/policy" && <PolicyPage />}
        {route === "/support" && (
          <SupportPage orders={prefs.orders} copiedIp={copiedIp} onCopyIp={handleCopyIp} />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-8 text-xs text-[var(--muted)] sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <p className="font-semibold text-[var(--text)]">
              {STORE_CONFIG.storeDomain} <span aria-hidden="true" className="mx-1.5">·</span> {STORE_CONFIG.serverName}
            </p>
            <p>
              Not affiliated with Mojang AB or Microsoft. Monthly ranks are active for 30 days once delivered in-game.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {NAV_LINKS.map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(item.path);
                }}
                className="font-medium hover:text-[var(--text)]"
              >
                {item.label}
              </a>
            ))}
            <a
              href={STORE_CONFIG.discordInvite}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[var(--text)] hover:text-[var(--accent)]"
            >
              <span>Discord</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              disabled={downloadingZip}
              onClick={handleDownloadZip}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--surface-raised)] px-3.5 py-1.5 font-semibold text-[var(--text)] transition-colors hover:border-[var(--accent)] disabled:opacity-60"
            >
              <Download className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>{downloadingZip ? "Preparing .zip..." : "Download Full Store (.zip)"}</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <LoginModal
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        user={user}
        token={token}
        initialUsername={prefillUser}
        orders={prefs.orders}
        onSignedIn={(signedUser, signedToken) => {
          setUser(signedUser);
          setToken(signedToken);
        }}
        onSignOut={handleSignOut}
        onToast={showToast}
      />

      <PackageModal
        pkg={inspectPkg}
        currency={prefs.currency}
        signedInUser={user}
        onClose={() => setInspectPkg(null)}
        onAddToCart={addSelfToCart}
        onAddGiftToCart={addGiftToCart}
      />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={prefs.cart}
        currency={prefs.currency}
        user={user}
        token={token}
        onUpdateQty={updateCartQty}
        onRemoveLine={removeCartLine}
        onUpdateLineGift={updateCartLineGift}
        onOpenLogin={() => {
          setCartOpen(false);
          setLoginOpen(true);
        }}
        onOrderCreated={(newOrder) => {
          setPrefs((prev) => ({
            ...prev,
            orders: { ...prev.orders, [newOrder.id]: newOrder },
          }));
        }}
        onClearCart={() => setPrefs((prev) => ({ ...prev, cart: [] }))}
        onToast={showToast}
      />

      {/* Toast */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="animate-modal-in fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-xl border border-[var(--line)] bg-[var(--surface-raised)] px-4 py-2.5 text-sm font-semibold text-[var(--text)] shadow-xl"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
