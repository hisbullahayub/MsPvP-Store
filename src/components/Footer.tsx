import { useState } from 'react';
import { Download, X } from 'lucide-react';
import { DISCORD_URL, JAVA_VERSION_LABEL, RoutePath, SERVER_IP } from '../data/storeData';

interface FooterProps {
  onNavigate: (route: RoutePath) => void;
}

type PolicyType = 'terms' | 'privacy' | 'refund' | null;

const POLICY_COPY: Record<Exclude<PolicyType, null>, { title: string; body: string }> = {
  terms: {
    title: 'Terms of Service',
    body: 'MSPVP Network is an independent Minecraft Java server network and is not affiliated with Mojang AB or Microsoft. All virtual ranks are digital goods tied to your Minecraft Java username on mspvp.net. Account sharing or chargebacks result in permanent network restriction.',
  },
  privacy: {
    title: 'Privacy Policy',
    body: 'We collect only your Minecraft Java username, order receipt ID, and selected payment gateway reference needed to deliver in-game ranks and resolve support tickets. We never sell or share player information with third-party marketers.',
  },
  refund: {
    title: 'Refund Policy',
    body: 'All digital rank purchases are delivered instantly and are non-refundable once claimed in-game. If a rank fails to arrive within 15 minutes, open a ticket in our official Discord with your Order ID.',
  },
};

export function Footer({ onNavigate }: FooterProps) {
  const [policyModal, setPolicyModal] = useState<PolicyType>(null);

  return (
    <footer className="relative z-10 border-t border-sky-400/15 bg-[#050b14] py-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1">
          <p className="font-display text-base font-bold text-white">
            MS<span className="text-sky-400">PVP</span> Network ·{' '}
            <span className="font-mono text-sm font-medium text-sky-300">{SERVER_IP}</span> ·{' '}
            <span className="font-mono text-xs text-slate-400">{JAVA_VERSION_LABEL}</span>
          </p>
          <p className="text-xs text-slate-500">
            &copy; 2026 store.mspvp.net. Not an official Minecraft product. Not approved by
            or associated with Mojang or Microsoft.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-400">
          <button
            type="button"
            onClick={() => onNavigate('/ranks')}
            className="hover:text-sky-300 transition-colors cursor-pointer"
          >
            Ranks
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/leaderboard')}
            className="hover:text-sky-300 transition-colors cursor-pointer"
          >
            Leaderboard
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/community')}
            className="hover:text-sky-300 transition-colors cursor-pointer"
          >
            Community
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/rules')}
            className="hover:text-sky-300 transition-colors cursor-pointer"
          >
            Rules
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/faq')}
            className="hover:text-sky-300 transition-colors cursor-pointer"
          >
            FAQ
          </button>
          <button
            type="button"
            onClick={() => setPolicyModal('terms')}
            className="hover:text-sky-300 transition-colors cursor-pointer"
          >
            Terms
          </button>
          <button
            type="button"
            onClick={() => setPolicyModal('refund')}
            className="hover:text-sky-300 transition-colors cursor-pointer"
          >
            Refunds
          </button>
          <a
            href={DISCORD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-sky-300 transition-colors"
          >
            Discord
          </a>
          <a
            href="/mspvp-store.html"
            download="mspvp-store.html"
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/30 bg-[#0b182c] hover:border-sky-400/60 px-3 py-1.5 text-sky-300 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Download .html</span>
          </a>
        </div>
      </div>

      {policyModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setPolicyModal(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#0b182c] border border-sky-400/25 p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-sky-400/15 pb-3">
              <h3 className="font-display text-lg font-bold text-white">
                {POLICY_COPY[policyModal].title}
              </h3>
              <button
                type="button"
                onClick={() => setPolicyModal(null)}
                aria-label="Close modal"
                className="rounded-lg p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="mt-4 text-sm text-slate-300 leading-relaxed">
              {POLICY_COPY[policyModal].body}
            </p>
            <button
              type="button"
              onClick={() => setPolicyModal(null)}
              className="mt-5 w-full rounded-lg bg-sky-500 hover:bg-sky-400 px-4 py-2 text-sm font-semibold text-slate-950 cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </footer>
  );
}
