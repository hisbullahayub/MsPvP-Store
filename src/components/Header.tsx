import { ShoppingBag } from 'lucide-react';
import { RoutePath } from '../data/storeData';
import { AnimatedMSLogo } from './AnimatedMSLogo';

interface HeaderProps {
  currentRoute: RoutePath;
  onNavigate: (route: RoutePath) => void;
  cartCount: number;
  onOpenCart: () => void;
}

const NAV_ITEMS: { label: string; path: RoutePath }[] = [
  { label: 'Home', path: '/' },
  { label: 'Ranks', path: '/ranks' },
  { label: 'Leaderboard', path: '/leaderboard' },
  { label: 'Community', path: '/community' },
  { label: 'Rules', path: '/rules' },
];

export function Header({ currentRoute, onNavigate, cartCount, onOpenCart }: HeaderProps) {
  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: RoutePath) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-sky-400/15 bg-[#060d18]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 py-2.5 sm:py-3">
        {/* Zone 1: Single-line Brand */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-lg pr-1"
        >
          <AnimatedMSLogo size="nav" />
          <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-white">
            MS<span className="text-sky-400">PVP</span>
          </span>
        </a>

        {/* Zone 2: Clean single-line route links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              currentRoute === item.path ||
              (item.path === '/rules' && currentRoute === '/faq');
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleLinkClick(e, item.path)}
                aria-current={isActive ? 'page' : undefined}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 ${
                  isActive
                    ? 'border-sky-400 text-sky-300 font-semibold'
                    : 'border-transparent hover:text-sky-300'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-500 hover:bg-sky-400 active:scale-[0.98] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-slate-950 transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>Cart ({cartCount})</span>
          </button>
        </div>
      </div>

      {/* Compact mobile route strip */}
      <nav
        aria-label="Mobile Navigation"
        className="flex md:hidden items-center justify-between border-t border-sky-400/10 px-2 py-1.5 text-xs font-medium text-slate-300 overflow-x-auto gap-1"
      >
        {NAV_ITEMS.map((item) => {
          const isActive =
            currentRoute === item.path ||
            (item.path === '/rules' && currentRoute === '/faq');
          return (
            <a
              key={item.path}
              href={item.path}
              onClick={(e) => handleLinkClick(e, item.path)}
              className={`px-2.5 py-1 rounded-md whitespace-nowrap shrink-0 ${
                isActive ? 'bg-sky-500/15 text-sky-300 font-semibold' : 'text-slate-400'
              }`}
            >
              {item.label}
            </a>
          );
        })}
      </nav>
    </header>
  );
}
