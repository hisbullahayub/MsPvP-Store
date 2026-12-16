import { useState } from 'react';
import { Check, ChevronDown, Copy, ExternalLink, Search } from 'lucide-react';
import {
  DISCORD_URL,
  FAQ_ITEMS,
  JAVA_VERSION_LABEL,
  RoutePath,
  SERVER_IP,
  SERVER_RULES,
} from '../data/storeData';

interface RulesFaqProps {
  onNavigate: (route: RoutePath) => void;
}

export function RulesPage({ onNavigate }: RulesFaqProps) {
  return (
    <section className="mx-auto max-w-4xl px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="font-mono text-xs font-semibold text-sky-300">
            store.mspvp.net/rules
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Official Server &amp; Store Rules
          </h1>
          <p className="text-sm sm:text-base text-slate-400">
            All players on {SERVER_IP} ({JAVA_VERSION_LABEL}) agree to follow these network
            guidelines.
          </p>
        </div>

        <div className="flex items-center gap-1.5 rounded-xl bg-[#0b182c] border border-sky-400/15 p-1.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => onNavigate('/rules')}
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-sky-500 text-slate-950 cursor-pointer"
          >
            Rules
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/faq')}
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
          >
            FAQ
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {SERVER_RULES.map((section) => (
          <div
            key={section.title}
            className="rounded-2xl bg-[#0b182c] border border-sky-400/15 p-5 sm:p-6 space-y-3"
          >
            <h2 className="font-display text-lg font-bold text-white">
              {section.title}
            </h2>
            <ul className="space-y-2.5 text-sm text-slate-300">
              {section.rules.map((rule) => (
                <li key={rule} className="flex items-start gap-2.5">
                  <span className="text-sky-400 font-bold" aria-hidden="true">·</span>
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export function FaqPage({ onNavigate }: RulesFaqProps) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const [search, setSearch] = useState('');
  const [copied, setCopied] = useState(false);

  const filteredFaqs = FAQ_ITEMS.filter((item) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      item.question.toLowerCase().includes(q) ||
      item.answer.toLowerCase().includes(q)
    );
  });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(SERVER_IP);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <section className="mx-auto max-w-4xl px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="font-mono text-xs font-semibold text-sky-300">
            store.mspvp.net/faq
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Frequently Asked Questions
          </h1>
          <p className="text-sm sm:text-base text-slate-400">
            Answers about rank delivery, automatic upgrades, gifting, and Java {JAVA_VERSION_LABEL} access.
          </p>
        </div>

        <div className="flex items-center gap-1.5 rounded-xl bg-[#0b182c] border border-sky-400/15 p-1.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => onNavigate('/rules')}
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
          >
            Rules
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/faq')}
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-sky-500 text-slate-950 cursor-pointer"
          >
            FAQ
          </button>
        </div>
      </div>

      {/* How to Connect Card */}
      <div className="rounded-2xl bg-[#0b182c] border border-sky-400/20 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-sky-300">How to Join MSPVP</p>
          <p className="text-sm text-slate-300">
            Server IP: <span className="font-mono font-semibold text-white">{SERVER_IP}</span> ·
            Edition: <span className="font-mono text-white">{JAVA_VERSION_LABEL} (Java Only)</span>
          </p>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-lg bg-sky-500 hover:bg-sky-400 px-4 py-2 text-xs font-semibold text-slate-950 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Copied IP</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Copy {SERVER_IP}</span>
            </>
          )}
        </button>
      </div>

      {/* Search FAQ */}
      <div className="relative">
        <Search
          className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search questions (delivery, upgrade, gift, payment)..."
          className="w-full rounded-xl border border-sky-400/20 bg-[#0b182c] pl-10 pr-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
        />
      </div>

      {/* Accordion */}
      <div className="rounded-2xl bg-[#0b182c] border border-sky-400/15 divide-y divide-sky-400/10">
        {filteredFaqs.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={item.question}>
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer hover:bg-sky-400/5 transition-colors"
              >
                <span className="text-sm sm:text-base font-semibold text-white">
                  {item.question}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-sky-400 shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              {isOpen && (
                <div className="px-5 pb-4 text-sm text-slate-300 leading-relaxed">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl bg-[#0b182c] border border-sky-400/15 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-white">
            Still need help with an order?
          </h2>
          <p className="text-sm text-slate-400">
            Open a store support ticket in our Discord with your Order ID.
          </p>
        </div>
        <a
          href={DISCORD_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg border border-sky-400/35 bg-[#060d18] hover:border-sky-400 px-4 py-2.5 text-sm font-semibold text-sky-300 whitespace-nowrap shrink-0"
        >
          <span>Open Discord Support</span>
          <ExternalLink className="w-4 h-4" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
