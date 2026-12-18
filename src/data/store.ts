export type CurrencyCode = "USD" | "BDT" | "PKR" | "INR";
export type StoreRoute = "/" | "/ranks" | "/faq" | "/policy" | "/support";

export interface CurrencyConfig {
  code: CurrencyCode;
  rate: number;
  sym: string;
  label: string;
}

export interface RankCommand {
  cmd: string;
  cooldown: string;
  detail: string;
}

export interface KitItem {
  name: string;
  enchant: string;
  qty: number;
}

export interface RankPackage {
  id: string;
  name: string;
  price: number;
  prices?: Partial<Record<CurrencyCode, number>>;
  color: string;
  tag?: string;
  durationDays: number;
  summary: string;
  perks: string[];
  chatPreview: {
    prefix: string;
    prefixColor: string;
    nameColor: string;
    sampleMessage: string;
  };
  limits: {
    homes: string;
    vaults: string;
    queue: string;
    chatColor: string;
  };
  commands: RankCommand[];
  kitName: string;
  kitCooldown: string;
  kitItems: KitItem[];
}

export interface CartItem {
  lineId: string;
  productId: string;
  qty: number;
  recipient?: string;
  giftNote?: string;
  anonymous?: boolean;
}

export interface LocalOrder {
  id: string;
  status: string;
  date: string;
  buyer: string;
  discord: string;
  payment: string;
  total: string;
  items: Array<{
    name: string;
    qty: number;
    recipient?: string;
    giftNote?: string;
  }>;
}

declare global {
  interface Window {
    STORE_CONFIG?: {
      storeName?: string;
      storeDomain?: string;
      serverIP?: string;
      discordInvite?: string;
      apiUrl?: string;
    };
  }
}

const runtimeCfg = typeof window !== "undefined" ? window.STORE_CONFIG || {} : {};

export const STORE_CONFIG = {
  serverName: runtimeCfg.storeName || "MsPvP",
  storeDomain: runtimeCfg.storeDomain || "store.mspvp.net",
  serverIP: runtimeCfg.serverIP || "mspvp.net",
  discordInvite: runtimeCfg.discordInvite || "https://discord.gg/yourinvite",
  apiUrl: (runtimeCfg.apiUrl || "").replace(/\/+$/, ""),
  paymentMethods: ["bKash", "Nagad", "PayPal", "Binance"] as const,
  defaultCurrency: "USD" as CurrencyCode,
};

export function apiUrl(path: string): string {
  return `${STORE_CONFIG.apiUrl}${path}`;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: "USD", rate: 1, sym: "$", label: "USD ($)" },
  BDT: { code: "BDT", rate: 120, sym: "৳", label: "BDT (৳)" },
  PKR: { code: "PKR", rate: 280, sym: "PKR ", label: "PKR" },
  INR: { code: "INR", rate: 84, sym: "₹", label: "INR (₹)" },
};

export const RANK_PACKAGES: RankPackage[] = [
  {
    id: "vip",
    name: "VIP",
    price: 5,
    prices: { BDT: 600, PKR: 1400 },
    color: "#22c55e",
    durationDays: 30,
    summary: "A solid starter rank for 30 days with extra homes and quicker entry when the server fills up.",
    perks: [
      "Access to /kit vip every 24 hours",
      "Set up to 2 player homes",
      "Colored chat messages",
      "Priority login queue",
    ],
    chatPreview: {
      prefix: "[VIP]",
      prefixColor: "#4ade80",
      nameColor: "#e2e8f0",
      sampleMessage: "Anyone down for a 1v1 at arena?",
    },
    limits: {
      homes: "2 Homes",
      vaults: "1 Private Vault",
      queue: "Priority Queue",
      chatColor: "Standard Colors",
    },
    commands: [
      { cmd: "/kit vip", cooldown: "24h cooldown", detail: "Claim your starter PvP armor, sword, and golden apples." },
      { cmd: "/sethome", cooldown: "No cooldown", detail: "Save up to 2 base or farm coordinates." },
      { cmd: "/pv 1", cooldown: "No cooldown", detail: "Store loot safely in a 27-slot private vault." },
    ],
    kitName: "VIP PvP Kit",
    kitCooldown: "24 hours",
    kitItems: [
      { name: "Diamond Helmet", enchant: "Protection II, Unbreaking II", qty: 1 },
      { name: "Diamond Chestplate", enchant: "Protection II, Unbreaking II", qty: 1 },
      { name: "Diamond Leggings", enchant: "Protection II, Unbreaking II", qty: 1 },
      { name: "Diamond Boots", enchant: "Protection II, Feather Falling II", qty: 1 },
      { name: "Diamond Sword", enchant: "Sharpness II, Unbreaking II", qty: 1 },
      { name: "Golden Apple", enchant: "PvP Healing", qty: 8 },
      { name: "Ender Pearl", enchant: "Quick Escape", qty: 16 },
    ],
  },
  {
    id: "mvp",
    name: "MVP",
    price: 10,
    color: "#38bdf8",
    durationDays: 30,
    summary: "Adds spawn flight, four homes, and a clean cyan chat prefix for a full 30-day cycle.",
    perks: [
      "Access to /kit mvp every 24 hours",
      "Set up to 4 player homes",
      "Fly freely inside spawn (/fly)",
      "Colored chat + custom [MVP] tag",
    ],
    chatPreview: {
      prefix: "[MVP]",
      prefixColor: "#38bdf8",
      nameColor: "#f8fafc",
      sampleMessage: "Meet me at crates, trading sets!",
    },
    limits: {
      homes: "4 Homes",
      vaults: "2 Private Vaults",
      queue: "High Priority",
      chatColor: "All Colors + Bold",
    },
    commands: [
      { cmd: "/kit mvp", cooldown: "24h cooldown", detail: "Upgraded Protection III gear with potions and pearls." },
      { cmd: "/fly", cooldown: "Spawn only", detail: "Fly around spawn and the market area without limits." },
      { cmd: "/pv 1-2", cooldown: "No cooldown", detail: "Two full 54-slot vaults for extra PvP sets." },
      { cmd: "/craft", cooldown: "No cooldown", detail: "Open a portable crafting table anywhere." },
    ],
    kitName: "MVP PvP Kit",
    kitCooldown: "24 hours",
    kitItems: [
      { name: "Diamond Helmet", enchant: "Protection III, Unbreaking III", qty: 1 },
      { name: "Diamond Chestplate", enchant: "Protection III, Unbreaking III", qty: 1 },
      { name: "Diamond Leggings", enchant: "Protection III, Unbreaking III", qty: 1 },
      { name: "Diamond Boots", enchant: "Protection III, Depth Strider II", qty: 1 },
      { name: "Diamond Sword", enchant: "Sharpness III, Fire Aspect I", qty: 1 },
      { name: "Golden Apple", enchant: "PvP Healing", qty: 16 },
      { name: "Potion of Swiftness II", enchant: "1:30 Duration", qty: 3 },
    ],
  },
  {
    id: "elite",
    name: "Elite",
    price: 20,
    color: "#a78bfa",
    tag: "Most picked",
    durationDays: 30,
    summary: "Built for daily grinders—includes /feed, /heal, four private vaults, and a strong PvP kit.",
    perks: [
      "Access to /kit elite every 24 hours",
      "Set up to 6 player homes",
      "Use /feed and /heal outside combat",
      "4 private vaults + custom chat tag",
    ],
    chatPreview: {
      prefix: "[Elite]",
      prefixColor: "#a78bfa",
      nameColor: "#ffffff",
      sampleMessage: "KOTH starts in 5 mins, squad up.",
    },
    limits: {
      homes: "6 Homes",
      vaults: "4 Private Vaults",
      queue: "Instant Join",
      chatColor: "Colors + Formatting",
    },
    commands: [
      { cmd: "/kit elite", cooldown: "24h cooldown", detail: "Full Protection IV diamond kit with Totem and pots." },
      { cmd: "/heal & /feed", cooldown: "3m cooldown", detail: "Refill hearts and hunger bar anytime outside PvP combat." },
      { cmd: "/pv 1-4", cooldown: "No cooldown", detail: "Four large vaults to store armor sets and valuables." },
      { cmd: "/enderchest", cooldown: "No cooldown", detail: "Open your Ender Chest from anywhere on the map." },
    ],
    kitName: "Elite PvP Kit",
    kitCooldown: "24 hours",
    kitItems: [
      { name: "Diamond Helmet", enchant: "Protection IV, Unbreaking III", qty: 1 },
      { name: "Diamond Chestplate", enchant: "Protection IV, Unbreaking III", qty: 1 },
      { name: "Diamond Leggings", enchant: "Protection IV, Unbreaking III", qty: 1 },
      { name: "Diamond Boots", enchant: "Protection IV, Feather Falling IV", qty: 1 },
      { name: "Diamond Sword", enchant: "Sharpness IV, Fire Aspect II", qty: 1 },
      { name: "Totem of Undying", enchant: "Second Chance", qty: 1 },
      { name: "Golden Apple", enchant: "PvP Healing", qty: 24 },
      { name: "Bottle o' Enchanting", enchant: "Armor Repair XP", qty: 32 },
    ],
  },
  {
    id: "legend",
    name: "Legend",
    price: 35,
    color: "#00c2ff",
    durationDays: 30,
    summary: "The top monthly rank on MsPvP with /god in spawn, /fix all, 10 homes, and Legend cosmetics.",
    perks: [
      "Access to /kit legend every 24 hours",
      "Set up to 10 player homes",
      "Spawn /god mode + /fix all gear",
      "All Elite perks + Legend cosmetics",
    ],
    chatPreview: {
      prefix: "[Legend]",
      prefixColor: "#00c2ff",
      nameColor: "#e0f2fe",
      sampleMessage: "GGs everyone, hosting drop party at spawn!",
    },
    limits: {
      homes: "10 Homes",
      vaults: "8 Private Vaults",
      queue: "Top Priority",
      chatColor: "Full RGB + Hex",
    },
    commands: [
      { cmd: "/kit legend", cooldown: "24h cooldown", detail: "Top-tier Netherite PvP loadout with Totems and enchanted apples." },
      { cmd: "/fix all", cooldown: "30m cooldown", detail: "Repair all worn armor and tools in one click." },
      { cmd: "/god", cooldown: "Spawn only", detail: "Stay protected from fall or stray damage around spawn." },
      { cmd: "/nick", cooldown: "No cooldown", detail: "Set a custom colored nickname in tab and chat." },
    ],
    kitName: "Legend PvP Kit",
    kitCooldown: "24 hours",
    kitItems: [
      { name: "Netherite Helmet", enchant: "Protection IV, Mending, Unbreaking III", qty: 1 },
      { name: "Netherite Chestplate", enchant: "Protection IV, Mending, Unbreaking III", qty: 1 },
      { name: "Netherite Leggings", enchant: "Protection IV, Mending, Unbreaking III", qty: 1 },
      { name: "Netherite Boots", enchant: "Protection IV, Soul Speed III", qty: 1 },
      { name: "Netherite Sword", enchant: "Sharpness V, Knockback I, Fire Aspect II", qty: 1 },
      { name: "Totem of Undying", enchant: "Second Chance", qty: 2 },
      { name: "Enchanted Golden Apple", enchant: "Heavy Healing", qty: 2 },
      { name: "Golden Apple", enchant: "PvP Healing", qty: 32 },
    ],
  },
];

export const FAQ_ITEMS = [
  {
    q: "How do monthly ranks work?",
    a: "Every rank lasts 30 days from the moment staff activate it on your account. We never auto-charge your wallet—if you want another month when yours runs out, just place a new order here.",
  },
  {
    q: "How do I buy a rank for myself or gift one to a friend?",
    a: "Click any rank card to open its package details. Inside that window, you can choose between 'Buy for myself' or 'Gift to a friend', enter your friend's username if gifting, and add it straight to your cart.",
  },
  {
    q: "Will a rank auto-renew or pull money next month?",
    a: "No. Every order is a manual one-month payment. Nothing is saved for recurring billing.",
  },
  {
    q: "How long does delivery take after paying?",
    a: "Usually under a couple of hours once you share your payment screenshot and order ID in a Discord ticket. Late-night orders might wait until morning staff are online.",
  },
  {
    q: "Can I upgrade my rank mid-month?",
    a: "Yes. Open a support ticket in Discord with your current order ID and staff will quote you only the price difference for the remaining days.",
  },
  {
    q: "What if I entered the wrong Minecraft username?",
    a: "Message staff inside your Discord ticket before the rank is applied in-game and we will move it to the right username.",
  },
];

export const POLICY_SECTIONS = [
  {
    title: "1. Monthly Billing & Renewals",
    body: "All ranks sold on store.mspvp.net are 30-day monthly packages. Time starts counting when staff apply the rank in-game, not when you click checkout. Because we use manual verification (bKash, Nagad, PayPal, Binance), there are no automatic renewals or surprise recurring charges.",
  },
  {
    title: "2. Refunds & Chargebacks",
    body: "Once a rank or gift has been activated on a Minecraft account, the purchase is final and non-refundable. If you paid by mistake and staff have not delivered the package yet, open a ticket in Discord right away so we can help. Opening a payment dispute or chargeback after delivery results in a permanent server ban.",
  },
  {
    title: "3. Gifting Rules",
    body: "When gifting a rank to another player, make sure their Minecraft username is spelled properly (Java/Bedrock prefix included if applicable). Gifts cannot be transferred to a third account once claimed, and buying a gift for someone does not exempt either player from normal server rules.",
  },
  {
    title: "4. Server Rules & Bans",
    body: "Having a paid rank does not protect an account from punishments for cheating, duping, IRL trading, or toxicity. If an account is banned for breaking server rules, remaining days on an active monthly rank are not paused or refunded.",
  },
  {
    title: "5. Privacy & Minecraft Verification",
    body: "We only collect your Minecraft username, the Discord name you give at checkout, and your chosen payment method so staff can match your ticket. This store is independently operated for MsPvP and is not affiliated with Mojang AB or Microsoft.",
  },
];

export function formatPrice(pkg: RankPackage, cur: CurrencyCode): string {
  const override = pkg.prices?.[cur];
  const val = override !== undefined ? override : pkg.price * CURRENCIES[cur].rate;
  return formatAmount(val, cur);
}

export function getUnitPrice(pkg: RankPackage, cur: CurrencyCode): number {
  const override = pkg.prices?.[cur];
  return override !== undefined ? override : pkg.price * CURRENCIES[cur].rate;
}

export function formatAmount(val: number, cur: CurrencyCode): string {
  const cfg = CURRENCIES[cur];
  const formatted = val >= 100 ? Math.round(val).toLocaleString() : val.toFixed(2).replace(/\.00$/, "");
  return `${cfg.sym}${formatted}`;
}
