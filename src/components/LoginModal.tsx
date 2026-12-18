import { useState, useEffect, useRef, type ClipboardEvent, type KeyboardEvent } from "react";
import { X, ArrowRight, RotateCcw, Copy, Check, LogOut, ShieldCheck } from "lucide-react";
import { AnimatedLogo } from "./AnimatedLogo";
import { MinecraftAvatar } from "./MinecraftAvatar";
import { apiUrl, STORE_CONFIG, type LocalOrder } from "../data/store";

interface LoginModalProps {
  open: boolean;
  onClose: () => void;
  user: string;
  token: string;
  initialUsername?: string;
  orders: Record<string, LocalOrder>;
  onSignedIn: (user: string, token: string) => void;
  onSignOut: () => void;
  onToast: (msg: string) => void;
}

const NAME_OK = /^[A-Za-z0-9_]{3,16}$/;

export function LoginModal({
  open,
  onClose,
  user,
  token,
  initialUsername = "",
  orders,
  onSignedIn,
  onSignOut,
  onToast,
}: LoginModalProps) {
  const [step, setStep] = useState<"username" | "code">("username");
  const [username, setUsername] = useState(initialUsername);
  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [demoCode, setDemoCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [expiresIn, setExpiresIn] = useState(300);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [copiedIp, setCopiedIp] = useState(false);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setError("");
    if (initialUsername) {
      setUsername((prev) => prev || initialUsername);
    }
    if (!token) {
      setTimeout(() => nameInputRef.current?.focus(), 60);
    }
  }, [open, token, initialUsername]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (step !== "code" || expiresIn <= 0) return;
    const t = setInterval(() => setExpiresIn((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [step, expiresIn]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setInterval(() => setResendCooldown((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [resendCooldown]);

  if (!open) return null;

  const copyIp = async () => {
    try {
      await navigator.clipboard.writeText(STORE_CONFIG.serverIP);
      setCopiedIp(true);
      onToast(`Copied ${STORE_CONFIG.serverIP}`);
      setTimeout(() => setCopiedIp(false), 1800);
    } catch {
      onToast(`Server IP: ${STORE_CONFIG.serverIP}`);
    }
  };

  const requestCode = async (targetName?: string) => {
    const clean = (targetName ?? username).trim();
    if (!NAME_OK.test(clean)) {
      setError("Enter a valid Minecraft name (3 to 16 letters, numbers, or underscores).");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: clean }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not send a code right now. Try again.");
        return;
      }
      setUsername(clean);
      setDemoCode(data.mode === "demo" && data.demoCode ? String(data.demoCode) : "");
      setDigits(["", "", "", "", "", ""]);
      setExpiresIn(300);
      setResendCooldown(25);
      setStep("code");
      setTimeout(() => inputRefs.current[0]?.focus(), 80);
    } catch {
      setError("Connection error. Make sure the server is running and try again.");
    } finally {
      setBusy(false);
    }
  };

  const verifyCode = async (fullCode?: string) => {
    const codeStr = fullCode ?? digits.join("");
    if (codeStr.length !== 6) {
      setError("Type all 6 numbers from your Minecraft chat.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), code: codeStr }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "That code did not work. Double-check and try again.");
        return;
      }
      onSignedIn(data.user || username.trim(), data.token);
      setStep("username");
      setDigits(["", "", "", "", "", ""]);
      setDemoCode("");
      onToast(`Signed in as ${data.user || username.trim()}`);
      onClose();
    } catch {
      setError("Connection error while checking your code.");
    } finally {
      setBusy(false);
    }
  };

  const handleDigitChange = (idx: number, raw: string) => {
    const val = raw.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[idx] = val;
    setDigits(next);
    setError("");
    if (val && idx < 5) {
      inputRefs.current[idx + 1]?.focus();
    }
    if (val && idx === 5 && next.every((d) => d.length === 1)) {
      verifyCode(next.join(""));
    }
  };

  const handleDigitKeyDown = (idx: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
    if (e.key === "Enter") {
      verifyCode();
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pasted.length === 6) {
      e.preventDefault();
      const split = pasted.split("");
      setDigits(split);
      inputRefs.current[5]?.focus();
      verifyCode(pasted);
    }
  };

  const mins = Math.floor(expiresIn / 60);
  const secs = String(expiresIn % 60).padStart(2, "0");
  const recentOrders = Object.values(orders).slice(-3).reverse();

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
    >
      <div
        className="animate-modal-in relative w-full max-w-md overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--line)] px-6 py-4">
          <div className="flex items-center gap-3">
            <AnimatedLogo variant="modal" />
            <div>
              <h2 id="login-modal-title" className="font-display text-lg font-bold tracking-tight">
                {token ? "Your Account" : "Sign in with Minecraft"}
              </h2>
              <p className="text-xs text-[var(--muted)]">
                {token ? "Verified in-game session" : "Quick check so ranks go to the right player"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in window"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] text-[var(--muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          {token ? (
            <div className="space-y-5">
              <div className="flex items-center gap-4 rounded-xl border border-[var(--line)] bg-[var(--surface-raised)] p-4">
                <MinecraftAvatar username={user} size={52} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-500">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Verified in-game</span>
                  </div>
                  <p className="truncate font-display text-xl font-bold">{user}</p>
                </div>
              </div>

              {recentOrders.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-[var(--muted)]">Recent orders on this browser</p>
                  <div className="divide-y divide-[var(--line)] rounded-xl border border-[var(--line)]">
                    {recentOrders.map((ord) => (
                      <div key={ord.id} className="flex items-center justify-between px-3.5 py-2.5 text-sm">
                        <div>
                          <span className="font-mono-num font-semibold">{ord.id}</span>
                          <span className="ml-2 text-xs text-[var(--muted)]">{ord.status}</span>
                        </div>
                        <span className="font-mono-num text-xs font-semibold text-[var(--accent)]">{ord.total}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  onSignOut();
                  onClose();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface-raised)] px-4 py-2.5 text-sm font-semibold transition-colors hover:border-rose-500/60 hover:text-rose-400"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign out</span>
              </button>
            </div>
          ) : step === "username" ? (
            <div className="space-y-5">
              {/* Step indicator */}
              <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                <span className="font-semibold text-[var(--accent)]">Step 1 of 2</span>
                <span aria-hidden="true">·</span>
                <span>Enter your Minecraft username</span>
              </div>

              {/* Username input + live skin preview */}
              <div className="space-y-2">
                <label htmlFor="mc-login-user" className="block text-sm font-medium text-[var(--text)]">
                  Minecraft username
                </label>
                <div className="flex items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface-raised)] p-2 pr-3 focus-within:border-[var(--accent)]">
                  <MinecraftAvatar username={username} size={42} />
                  <input
                    ref={nameInputRef}
                    id="mc-login-user"
                    type="text"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      setError("");
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") requestCode();
                    }}
                    placeholder="e.g. Steve"
                    autoComplete="off"
                    maxLength={16}
                    className="w-full bg-transparent text-base font-medium text-[var(--text)] placeholder:text-[var(--muted)]/60 focus:outline-none"
                  />
                </div>
              </div>

              {/* Friendly server IP tip */}
              <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--line)] bg-[var(--canvas)] px-3.5 py-3 text-xs text-[var(--muted)]">
                <span>
                  Be online on <strong className="text-[var(--text)]">{STORE_CONFIG.serverIP}</strong> so the code arrives in chat.
                </span>
                <button
                  type="button"
                  onClick={copyIp}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 font-medium text-[var(--text)] transition-colors hover:border-[var(--accent)]"
                >
                  {copiedIp ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedIp ? "Copied" : "Copy IP"}</span>
                </button>
              </div>

              {error && <p className="text-sm font-medium text-rose-400">{error}</p>}

              <button
                type="button"
                disabled={busy}
                onClick={() => requestCode()}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-4 py-3 text-sm font-bold text-[var(--accent-ink)] transition-transform duration-150 hover:brightness-110 active:scale-[0.99] disabled:opacity-60"
              >
                <span>{busy ? "Sending code..." : "Send 6-digit code"}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex items-center justify-between text-xs text-[var(--muted)]">
                <div>
                  <span className="font-semibold text-[var(--accent)]">Step 2 of 2</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>Check Minecraft chat</span>
                </div>
                <span className="font-mono-num">
                  Expires in {mins}:{secs}
                </span>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface-raised)] px-3.5 py-2.5">
                <MinecraftAvatar username={username} size={36} />
                <div className="min-w-0 flex-1 text-sm">
                  <p className="truncate font-semibold">{username}</p>
                  <p className="text-xs text-[var(--muted)]">Code sent to your in-game chat</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setStep("username");
                    setError("");
                  }}
                  className="text-xs font-medium text-[var(--accent)] hover:underline"
                >
                  Switch
                </button>
              </div>

              {demoCode && (
                <div className="rounded-xl border border-dashed border-[var(--accent)]/60 bg-sky-500/10 px-3.5 py-2.5 text-xs text-[var(--text)]">
                  Preview mode is active (no live RCON server linked). Use code{" "}
                  <button
                    type="button"
                    onClick={() => {
                      const arr = demoCode.split("");
                      setDigits(arr);
                      verifyCode(demoCode);
                    }}
                    className="font-mono-num font-bold text-[var(--accent)] underline underline-offset-2"
                  >
                    {demoCode}
                  </button>{" "}
                  to sign in right now.
                </div>
              )}

              {/* 6-digit OTP inputs */}
              <div className="grid grid-cols-6 gap-2">
                {digits.map((digit, i) => (
                  <input
                    key={i}
                    ref={(el) => {
                      inputRefs.current[i] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    aria-label={`Code digit ${i + 1}`}
                    onChange={(e) => handleDigitChange(i, e.target.value)}
                    onKeyDown={(e) => handleDigitKeyDown(i, e)}
                    onPaste={i === 0 ? handlePaste : undefined}
                    className="font-mono-num h-12 rounded-2xl border border-[var(--line)] bg-[var(--surface-raised)] text-center text-xl font-bold text-[var(--text)] transition-colors focus:border-[var(--accent)] focus:outline-none"
                  />
                ))}
              </div>

              {error && <p className="text-sm font-medium text-rose-400">{error}</p>}

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => verifyCode()}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-4 py-3 text-sm font-bold text-[var(--accent-ink)] transition-transform duration-150 hover:brightness-110 active:scale-[0.99] disabled:opacity-60"
                >
                  <span>{busy ? "Checking code..." : "Verify & sign in"}</span>
                </button>
                <button
                  type="button"
                  disabled={resendCooldown > 0 || busy}
                  onClick={() => requestCode(username)}
                  className="flex w-full items-center justify-center gap-1.5 rounded-full border border-[var(--line)] px-4 py-2.5 text-xs font-semibold text-[var(--muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text)] disabled:opacity-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{resendCooldown > 0 ? `Resend available in ${resendCooldown}s` : "Resend code"}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
