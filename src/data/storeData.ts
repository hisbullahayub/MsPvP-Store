export type CurrencyCode = 'USD' | 'PKR' | 'EUR';

export type RoutePath =
  | '/'
  | '/ranks'
  | '/leaderboard'
  | '/community'
  | '/rules'
  | '/faq';

export interface RankPackage {
  id: string;
  tierOrder: number;
  title: string;
  duration: string;
  priceUsd: number;
  originalPriceUsd?: number;
  shortDesc: string;
  perks: string[];
  tagPrefix: string;
  accentHex: string;
  imageUrl: string;
  featuredNote?: string;
  homes: number;
  vaults: number;
  kitCooldown: string;
  queuePriority: string;
  hasFly: boolean;
  hasNick: boolean;
  hasFix: boolean;
  hasCustomDuelArena: boolean;
}

export interface CartItem {
  pkg: RankPackage;
  quantity: number;
  giftTo?: string;
  upgradedFrom?: string;
  unitPriceUsd: number;
}

export interface SupporterEntry {
  ign: string;
  rankTitle: string;
  rankTag: string;
  amountUsd: number;
  timeAgo: string;
}

export interface PvpLadderPlayer {
  rankPos: number;
  ign: string;
  kit: 'Nodebuff' | 'Crystal' | 'Sword' | 'Boxing';
  elo: number;
  wins: number;
  losses: number;
  winstreak: number;
  division: string;
  rankTag: string;
}

export interface TopDonorEntry {
  rankPos: number;
  ign: string;
  rankTitle: string;
  rankTag: string;
  totalDonatedUsd: number;
  joinedMonth: string;
}

export interface StaffMember {
  ign: string;
  role: string;
  specialty: string;
}

export interface GamemodeGuide {
  id: 'practice' | 'crystal' | 'ffa' | 'lifesteal';
  name: string;
  tagline: string;
  summary: string;
  kits: string[];
  rankBenefit: string;
}

export interface WeeklyEvent {
  day: string;
  title: string;
  mode: string;
  reward: string;
}

export interface OrderRecord {
  orderId: string;
  ign: string;
  itemsSummary: string;
  totalFormatted: string;
  method: string;
  createdAt: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface RuleSection {
  title: string;
  rules: string[];
}

export const CURRENCY_CONFIG: Record<
  CurrencyCode,
  { symbol: string; rate: number; decimals: number; label: string }
> = {
  USD: { symbol: '$', rate: 1, decimals: 2, label: 'USD ($)' },
  PKR: { symbol: 'Rs ', rate: 278, decimals: 0, label: 'PKR (Rs)' },
  EUR: { symbol: '€', rate: 0.92, decimals: 2, label: 'EUR (€)' },
};

export function formatPrice(amountUsd: number, currency: CurrencyCode): string {
  const cfg = CURRENCY_CONFIG[currency];
  const converted = amountUsd * cfg.rate;
  const formatted =
    cfg.decimals === 0
      ? Math.round(converted).toLocaleString('en-US')
      : converted.toFixed(cfg.decimals);
  return `${cfg.symbol}${formatted}`;
}

export const COUPON_CODES: Record<string, { discountPct: number; label: string }> = {
  MSPVP10: { discountPct: 10, label: '10% Community Discount' },
  BLUE15: { discountPct: 15, label: '15% Blue Launch Promo' },
  KAZE10: { discountPct: 10, label: '10% Partner Creator Code' },
};

export const STORE_DOMAIN = 'store.mspvp.net';
export const SERVER_IP = 'mspvp.net';
export const JAVA_VERSION_LABEL = 'Java 1.8 x 26.3';
export const DISCORD_URL = 'https://discord.gg/mspvp';
export const HERO_BG_IMAGE = '/src/assets/images/mspvp_pvp_duel_bg_1797453641659.jpg';
export const ARENA_ALT_IMAGE = '/src/assets/images/mspvp_hero_arena_1797452912467.jpg';
export const RANK_ART_IMAGE = '/src/assets/images/mspvp_rank_crown_1797452914736.jpg';

export const RANK_PACKAGES: RankPackage[] = [
  {
    id: 'rank-vip',
    tierOrder: 1,
    title: 'VIP Rank',
    duration: 'Lifetime',
    priceUsd: 4.99,
    shortDesc: 'Sky-blue [VIP] chat prefix, priority queue, and daily PvP kit.',
    tagPrefix: '[VIP]',
    accentHex: '#38bdf8',
    imageUrl: RANK_ART_IMAGE,
    homes: 2,
    vaults: 2,
    kitCooldown: '24h',
    queuePriority: 'Standard+',
    hasFly: false,
    hasNick: false,
    hasFix: false,
    hasCustomDuelArena: false,
    perks: [
      'Sky-blue [VIP] prefix in Tablist and Chat',
      '2 extra sethomes in Lifesteal SMP',
      'Access to /kit vip every 24 hours',
      'Priority queue during peak tournaments',
      'Access to /hat and 2 Player Vaults',
    ],
  },
  {
    id: 'rank-mvp',
    tierOrder: 2,
    title: 'MVP Rank',
    duration: 'Lifetime',
    priceUsd: 9.99,
    originalPriceUsd: 12.99,
    shortDesc: 'Frost-cyan [MVP] tag, portable workbench, enderchest, and 5 homes.',
    tagPrefix: '[MVP]',
    accentHex: '#0ea5e9',
    imageUrl: RANK_ART_IMAGE,
    featuredNote: 'Popular',
    homes: 5,
    vaults: 4,
    kitCooldown: '18h',
    queuePriority: 'High',
    hasFly: false,
    hasNick: false,
    hasFix: false,
    hasCustomDuelArena: false,
    perks: [
      'Bright cyan [MVP] prefix in Tablist and Chat',
      '5 sethomes + /craft and /enderchest anywhere',
      'Access to /kit mvp with enchanted diamond gear',
      'Colored chat formatting and custom duel rematch',
      '4 Player Vaults and high queue priority',
    ],
  },
  {
    id: 'rank-mvp-plus',
    tierOrder: 3,
    title: 'MVP+ Rank',
    duration: 'Lifetime',
    priceUsd: 17.99,
    originalPriceUsd: 21.99,
    shortDesc: 'Azure [MVP+] badge, /nick command, arena selector, and 10 homes.',
    tagPrefix: '[MVP+]',
    accentHex: '#2563eb',
    imageUrl: RANK_ART_IMAGE,
    homes: 10,
    vaults: 7,
    kitCooldown: '12h',
    queuePriority: 'Ultra',
    hasFly: false,
    hasNick: true,
    hasFix: false,
    hasCustomDuelArena: true,
    perks: [
      'Electric azure [MVP+] prefix + gradient chat',
      '10 sethomes + /anvil and /nick support',
      'Custom Duel Arena & Kill Effect selector',
      'Access to /kit mvp+ and 7 Player Vaults',
      'Host private Practice PvP party tournaments',
    ],
  },
  {
    id: 'rank-ms-legend',
    tierOrder: 4,
    title: 'MS+ Legend Rank',
    duration: 'Lifetime',
    priceUsd: 29.99,
    originalPriceUsd: 39.99,
    shortDesc: 'Signature [MS+] emblem, lobby /fly, /fix, and top network priority.',
    tagPrefix: '[MS+]',
    accentHex: '#60a5fa',
    imageUrl: RANK_ART_IMAGE,
    featuredNote: 'Best Value',
    homes: 20,
    vaults: 12,
    kitCooldown: '8h',
    queuePriority: 'Instant Bypass',
    hasFly: true,
    hasNick: true,
    hasFix: true,
    hasCustomDuelArena: true,
    perks: [
      'Animated Frost-Blue [MS+] prefix across all realms',
      '20 sethomes + /fly in Lobby & /fix all cooldown',
      'Exclusive Frost-Edge sword & lightning kill effect',
      '12 Player Vaults + maximum auction house slots',
      'Bypass full server slots with instant entry',
    ],
  },
];

export const RECENT_PURCHASES: SupporterEntry[] = [
  { ign: 'xKazePvP', rankTitle: 'MS+ Legend Rank', rankTag: '[MS+]', amountUsd: 29.99, timeAgo: '2m ago' },
  { ign: 'ZayanMC', rankTitle: 'MVP+ Rank', rankTag: '[MVP+]', amountUsd: 17.99, timeAgo: '8m ago' },
  { ign: 'FrostByte99', rankTitle: 'MVP Rank', rankTag: '[MVP]', amountUsd: 9.99, timeAgo: '15m ago' },
  { ign: 'AreebOp', rankTitle: 'VIP Rank', rankTag: '[VIP]', amountUsd: 4.99, timeAgo: '27m ago' },
  { ign: 'NullPot', rankTitle: 'MS+ Legend Rank', rankTag: '[MS+]', amountUsd: 29.99, timeAgo: '41m ago' },
  { ign: 'SoraClutch', rankTitle: 'MVP+ Rank', rankTag: '[MVP+]', amountUsd: 17.99, timeAgo: '54m ago' },
  { ign: 'HamzaCombo', rankTitle: 'MVP Rank', rankTag: '[MVP]', amountUsd: 9.99, timeAgo: '1h ago' },
];

export const LADDER_PLAYERS: PvpLadderPlayer[] = [
  { rankPos: 1, ign: 'xKazePvP', kit: 'Nodebuff', elo: 2184, wins: 412, losses: 38, winstreak: 29, division: 'Grandmaster', rankTag: '[MS+]' },
  { rankPos: 2, ign: 'NullPot', kit: 'Crystal', elo: 2130, wins: 389, losses: 46, winstreak: 21, division: 'Grandmaster', rankTag: '[MS+]' },
  { rankPos: 3, ign: 'SoraClutch', kit: 'Sword', elo: 2048, wins: 340, losses: 52, winstreak: 16, division: 'Master I', rankTag: '[MVP+]' },
  { rankPos: 4, ign: 'ZayanMC', kit: 'Boxing', elo: 1995, wins: 298, losses: 59, winstreak: 14, division: 'Master II', rankTag: '[MVP+]' },
  { rankPos: 5, ign: 'FrostByte99', kit: 'Nodebuff', elo: 1942, wins: 267, losses: 63, winstreak: 11, division: 'Diamond I', rankTag: '[MVP]' },
  { rankPos: 6, ign: 'HamzaCombo', kit: 'Boxing', elo: 1890, wins: 245, losses: 71, winstreak: 9, division: 'Diamond II', rankTag: '[MVP]' },
  { rankPos: 7, ign: 'AreebOp', kit: 'Crystal', elo: 1844, wins: 212, losses: 74, winstreak: 8, division: 'Diamond III', rankTag: '[VIP]' },
  { rankPos: 8, ign: 'VexedTap', kit: 'Sword', elo: 1798, wins: 196, losses: 80, winstreak: 6, division: 'Platinum I', rankTag: '[VIP]' },
];

export const TOP_DONORS: TopDonorEntry[] = [
  { rankPos: 1, ign: 'xKazePvP', rankTitle: 'MS+ Legend Rank', rankTag: '[MS+]', totalDonatedUsd: 84.95, joinedMonth: 'Season 1' },
  { rankPos: 2, ign: 'NullPot', rankTitle: 'MS+ Legend Rank', rankTag: '[MS+]', totalDonatedUsd: 69.97, joinedMonth: 'Season 1' },
  { rankPos: 3, ign: 'SoraClutch', rankTitle: 'MVP+ Rank', rankTag: '[MVP+]', totalDonatedUsd: 52.97, joinedMonth: 'Season 2' },
  { rankPos: 4, ign: 'ZayanMC', rankTitle: 'MVP+ Rank', rankTag: '[MVP+]', totalDonatedUsd: 39.96, joinedMonth: 'Season 2' },
  { rankPos: 5, ign: 'FrostByte99', rankTitle: 'MVP Rank', rankTag: '[MVP]', totalDonatedUsd: 24.98, joinedMonth: 'Season 2' },
  { rankPos: 6, ign: 'HamzaCombo', rankTitle: 'MVP Rank', rankTag: '[MVP]', totalDonatedUsd: 19.98, joinedMonth: 'Season 3' },
];

export const STAFF_ROSTER: StaffMember[] = [
  { ign: 'MS_Owner', role: 'Network Founder', specialty: 'Infrastructure & Events' },
  { ign: 'CryoDev', role: 'Lead Developer', specialty: 'Practice Core & Anti-Cheat' },
  { ign: 'xKazePvP', role: 'Head Admin', specialty: 'Competitive Tiers & Appeals' },
  { ign: 'ZayanMC', role: 'Senior Mod', specialty: 'Lifesteal & Arena Moderation' },
];

export const GAMEMODE_GUIDES: GamemodeGuide[] = [
  {
    id: 'practice',
    name: 'Practice & Ranked Duels',
    tagline: 'Zero-delay knockback · 1v1 & 2v2 ELO ladders',
    summary:
      'Train and climb seasonal ELO leaderboards across Nodebuff, Boxing, Sumo, BuildUHC, and Sword kits tuned for Java 1.8 x 26.3 combat.',
    kits: ['Nodebuff', 'Boxing', 'BuildUHC', 'Sword'],
    rankBenefit: 'Ranks unlock custom arena maps, private party tournaments, and duel rematch shortcuts.',
  },
  {
    id: 'crystal',
    name: 'Crystal & Netherite PvP',
    tagline: 'High-CPS crystal arenas · Totem & anchor mastery',
    summary:
      'Dedicated low-ping crystal combat nodes with instant kit re-equipping, custom obsidian flat & terrain arenas, and ELO tracking.',
    kits: ['CPvP Flat', 'CPvP Terrain', 'Netherite Pot', 'SMP Kit'],
    rankBenefit: 'MVP+ and MS+ Legend players can pick custom arena themes and kill lightning effects.',
  },
  {
    id: 'ffa',
    name: 'Competitive FFA',
    tagline: 'Non-stop arena action · Live killstreaks',
    summary:
      'Drop directly into continuous multi-player PvP arenas with automatic kill-healing, bounty streaks, and spawn protection.',
    kits: ['Diamond FFA', 'Axe & Shield', 'Combo FFA', 'Crystal FFA'],
    rankBenefit: 'Priority queue access and higher Player Vault capacity for storing arena loot.',
  },
  {
    id: 'lifesteal',
    name: 'Lifesteal SMP',
    tagline: 'Steal hearts · Form clans · Raid bases',
    summary:
      'Survival PvP where eliminating rivals grants permanent hearts. Build protected clan bases, claim territory, and fight for server dominance.',
    kits: ['Starter Kit', 'Clan Wars', 'KOTH Drops', 'Boss Raids'],
    rankBenefit: 'Unlock up to 20 sethomes, portable /craft & /enderchest, and 12 Player Vaults.',
  },
];

export const WEEKLY_EVENTS: WeeklyEvent[] = [
  { day: 'Every Friday', title: '1v1 Nodebuff ELO Cup', mode: 'Practice Duels', reward: 'MVP+ Rank Voucher' },
  { day: 'Every Saturday', title: 'Lifesteal Castle Siege', mode: 'Lifesteal SMP', reward: 'Clan Tag & Prize Pool' },
  { day: 'Every Sunday', title: 'FFA Bounty King', mode: 'Competitive FFA', reward: 'MS+ 30d Trial & Trophy' },
];

export const COMMUNITY_GOAL = {
  title: 'Monthly Dedicated Node & Tournament Prize Pool',
  raisedUsd: 385,
  targetUsd: 500,
  contributorsCount: 47,
};

export const SERVER_RULES: RuleSection[] = [
  {
    title: '01. Fair Combat & Client Integrity',
    rules: [
      'No hacked clients, reach modifiers, auto-clickers, killaura, or unfair combat macros.',
      'Only approved Java optimization clients (Lunar, Badlion, Feather, OptiFine, Sodium) are permitted on Java 1.8 x 26.3.',
      'Exploiting map glitches, duplication bugs, or pearl phasing results in an immediate ban.',
    ],
  },
  {
    title: '02. Chat Conduct & Respect',
    rules: [
      'Keep global chat respectful. Slurs, hate speech, doxxing threats, or severe harassment are strictly prohibited.',
      'No spamming, IP advertising, or impersonating MSPVP staff members.',
      'Ranked chat formatting and /nick may not be used to spoof staff or imitate other players.',
    ],
  },
  {
    title: '03. Store & Chargeback Policy',
    rules: [
      'Always verify your exact Minecraft Java username before completing checkout on store.mspvp.net.',
      'Unauthorized chargebacks or payment disputes result in an automatic network-wide blacklist.',
      'Ranks are permanent to your Java UUID and carry across Practice and Lifesteal resets.',
    ],
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'What is the server IP and supported Minecraft version?',
    answer:
      'Connect using the Java Edition IP mspvp.net (no "play." prefix). MSPVP is Java Edition only and supports versions 1.8 x 26.3.',
  },
  {
    question: 'How long does it take to receive my rank after checkout?',
    answer:
      'All ranks are delivered automatically within 1–3 minutes. Join mspvp.net and run /claim if your rank does not appear immediately.',
  },
  {
    question: 'Can I upgrade from VIP to MVP, MVP+, or MS+ Legend later?',
    answer:
      'Yes! Use the Rank Upgrade Calculator on the Ranks tab. When you select your current rank, you only pay the difference toward the higher tier.',
  },
  {
    question: 'Can I gift a rank to my friend on mspvp.net?',
    answer:
      'Yes. Click Perks on any rank card and toggle "Gift this rank to a friend", then enter their exact Java Edition username.',
  },
  {
    question: 'What if I typed the wrong Java username during checkout?',
    answer:
      'Do not run /claim. Open a support ticket on discord.gg/mspvp immediately with your Order ID (MS-XXXXXX) so staff can transfer the rank.',
  },
];
