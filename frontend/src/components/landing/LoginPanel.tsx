"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Lock, Shield, Terminal, User, X } from "lucide-react";
import { devAccounts, DevAccount, setCookie } from "../../lib/devAuth";
import TurnstileGate from "./TurnstileGate";

interface LoginPanelProps {
  onClose: () => void;
  onSuccess: () => void;
}

type DevLoginResponse = {
  ok: boolean;
  data?: DevAccount;
  error?: {
    code?: string;
    message?: string;
  };
};

const devPasswords: Record<string, string> = {
  "platform.admin": "platform123",
  "tenant.admin": "admin123",
  "content.author": "author123",
  "review.manager": "manager123",
  "learner.user": "learner123",
  "support.agent": "support123",
  "demo.admin": "admin123",
  "demo.manager": "manager123",
  "demo.trainee": "learner123"
};

export default function LoginPanel({ onClose, onSuccess }: LoginPanelProps) {
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [selectedAccount, setSelectedAccount] = useState<DevAccount | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetSignal, setTurnstileResetSignal] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [areDevAccountsUnlocked, setAreDevAccountsUnlocked] = useState(false);
  const isSubmittingRef = useRef(false);
  const submittedKeyRef = useRef<string | null>(null);

  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "1x00000000000000000000BB";
  const canSubmit = loginId.trim().length > 0 && password.length > 0 && !!turnstileToken && !loading;

  useEffect(() => {
    const handleDevAccountUnlock = (event: KeyboardEvent) => {
      if (event.repeat || event.isComposing) return;

      const usesPrimaryModifier = event.ctrlKey || event.metaKey;
      const isKeyE = event.key.toLowerCase() === "e" || event.code === "KeyE";
      const isUnlockCombo = usesPrimaryModifier && event.shiftKey && !event.altKey && isKeyE;
      const isLegacyUnlockCombo = usesPrimaryModifier && event.altKey && !event.shiftKey && isKeyE;
      if (!isUnlockCombo && !isLegacyUnlockCombo) return;

      event.preventDefault();
      event.stopPropagation();
      setAreDevAccountsUnlocked(true);
    };

    window.addEventListener("keydown", handleDevAccountUnlock, { capture: true });
    return () => window.removeEventListener("keydown", handleDevAccountUnlock, { capture: true });
  }, []);

  const resetTurnstile = useCallback(() => {
    setTurnstileToken(null);
    setTurnstileResetSignal((current) => current + 1);
  }, []);

  const completeLogin = (data: DevAccount) => {
    setCookie("dev_login_id", data.loginId);
    setCookie("dev_user_role", data.role);
    setCookie("dev_display_name", data.displayName);
    setCookie("dev_tenant_id", data.tenantId || "");
    setCookie("dev_user_id", data.userId || "");
    setCookie("dev_workspaces", JSON.stringify(data.workspaces));
    setCookie("dev_default_workspace", data.defaultWorkspace);
    setCookie("dev_default_page", data.defaultPage);

    if (data.role === "AUTHOR") {
      window.location.assign("/studio?fresh=1");
      onSuccess();
      return;
    }

    const hash = `workspace=${data.defaultWorkspace}&page=${data.defaultPage}`;
    window.location.assign(`/workspace#${hash}`);
    onSuccess();
  };

  const submitLogin = async (nextLoginId: string, nextPassword: string, token: string) => {
    const trimmedLoginId = nextLoginId.trim();
    if (!trimmedLoginId || !nextPassword || !token || isSubmittingRef.current) return;

    const requestKey = `${trimmedLoginId}:${nextPassword}:${token}`;
    if (submittedKeyRef.current === requestKey) return;

    submittedKeyRef.current = requestKey;
    isSubmittingRef.current = true;
    setError(null);
    setLoading(true);
    const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

    try {
      const response = await fetch(`${apiBaseUrl}/auth/dev-login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          loginId: trimmedLoginId,
          password: nextPassword,
          turnstileToken: token
        })
      });

      const body = (await response.json()) as DevLoginResponse;
      if (response.ok && body.ok && body.data) {
        completeLogin(body.data);
        return;
      }

      setError(body.error?.message || "Invalid credentials or human verification failed.");
      resetTurnstile();
    } catch {
      setError("Backend authentication service is unavailable. Please start the backend and try again.");
      submittedKeyRef.current = null;
    } finally {
      isSubmittingRef.current = false;
      setLoading(false);
    }
  };

  const maybeAutoLogin = (nextLoginId: string, nextPassword: string, token: string | null) => {
    if (!token || devPasswords[nextLoginId] !== nextPassword) return;
    void submitLogin(nextLoginId, nextPassword, token);
  };

  const handleShortcutClick = (account: DevAccount) => {
    const nextPassword = devPasswords[account.loginId] || "";
    setSelectedAccount(account);
    setLoginId(account.loginId);
    setPassword(nextPassword);
    setError(null);
    maybeAutoLogin(account.loginId, nextPassword, turnstileToken);
  };

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!turnstileToken) {
      setError("Security check is still running. Please try again in a moment.");
      return;
    }

    await submitLogin(loginId, password, turnstileToken);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div
        className="relative max-h-[92svh] w-full max-w-xl overflow-hidden rounded-radius-lg border border-[#9beaf8]/25 bg-[#0b1726]/90 text-white shadow-[0_28px_90px_rgba(0,0,0,0.48)] backdrop-blur-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#9beaf8]/15 bg-[#07111d]/70 px-6 py-4">
          <div className="flex items-center gap-2">
            <Terminal size={18} className="text-brand-gold" />
            <div>
              <h3 className="font-display text-lg font-bold text-white">Development Login</h3>
              <p className="text-xs text-[#bff7ff]">Role-based EuclidPro.ai workspace access</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-radius-full p-2 text-[#bff7ff] transition-default hover:bg-white/10 hover:text-white"
            aria-label="Close login panel"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleLogin} className="max-h-[calc(92svh-73px)] space-y-4 overflow-y-auto p-6">
          {error && (
            <div className="flex items-start gap-2 rounded-radius-md border border-color-danger/40 bg-color-danger-bg/10 p-3 text-xs text-[#ffb8b0]">
              <AlertTriangle size={14} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#bff7ff]">
              Login ID
            </label>
            <div className="relative">
              <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9beaf8]/75" />
              <input
                type="text"
                required
                placeholder="tenant.admin"
                value={loginId}
                onChange={(event) => {
                  const nextLoginId = event.target.value;
                  setLoginId(nextLoginId);
                  setSelectedAccount(devAccounts.find((account) => account.loginId === nextLoginId) || null);
                  maybeAutoLogin(nextLoginId, password, turnstileToken);
                }}
                className="h-11 w-full rounded-radius-md border border-[#9beaf8]/25 bg-[#07111d]/70 pl-10 pr-4 text-sm text-white outline-none transition-default placeholder:text-[#9beaf8]/40 focus:border-brand-gold"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#bff7ff]">
              Password
            </label>
            <div className="relative">
              <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9beaf8]/75" />
              <input
                type="password"
                required
                placeholder="Enter password"
                value={password}
                onChange={(event) => {
                  const nextPassword = event.target.value;
                  setPassword(nextPassword);
                  maybeAutoLogin(loginId, nextPassword, turnstileToken);
                }}
                className="h-11 w-full rounded-radius-md border border-[#9beaf8]/25 bg-[#07111d]/70 pl-10 pr-4 text-sm text-white outline-none transition-default placeholder:text-[#9beaf8]/40 focus:border-brand-gold"
              />
            </div>
          </div>

          {selectedAccount && (
            <div className="space-y-2 rounded-radius-md border border-[#9beaf8]/20 bg-white/[0.045] p-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-brand-glow">
                Workspace access
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedAccount.workspaces.map((workspace) => (
                  <span
                    key={workspace}
                    className="rounded-radius-full border border-[#9beaf8]/25 bg-[#9beaf8]/10 px-2 py-1 text-[10px] font-semibold capitalize text-[#d8fbff]"
                  >
                    {workspace.replace("_", " ")}
                  </span>
                ))}
              </div>
              <div className="text-[10px] text-[#bff7ff]">
                Default: <span className="font-bold text-white">{selectedAccount.defaultWorkspace.replace("_", " ")}</span>
              </div>
            </div>
          )}

          <TurnstileGate
            siteKey={siteKey}
            resetSignal={turnstileResetSignal}
            onVerify={(token) => {
              setTurnstileToken(token);
              setError(null);
              maybeAutoLogin(loginId, password, token);
            }}
            onExpire={() => {
              setTurnstileToken(null);
              setError("Security check expired. Please try again.");
            }}
            onError={(message) => {
              setTurnstileToken(null);
              setError(message);
            }}
          />

          <button
            type="submit"
            disabled={!canSubmit}
            className="flex w-full items-center justify-center gap-2 rounded-radius-md bg-brand-gold py-3 text-sm font-bold text-brand-navy shadow-gold-glow transition-default hover:bg-brand-glow disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Shield size={16} />
            {loading ? "Signing in..." : "Login"}
          </button>
          <div className="flex h-5 items-center justify-center text-[11px] font-bold tracking-wide text-[#7CFF6B]">
            {turnstileToken ? (
              <span className="flex items-center gap-1.5 text-[#64F05A]">
                <CheckCircle2 size={13} />
                Human Verified!
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-[#9CFF7A]">
                Verifying Human User
                <span className="inline-flex w-5 justify-start">
                  <span className="human-dot" />
                  <span className="human-dot human-dot-delay-1" />
                  <span className="human-dot human-dot-delay-2" />
                </span>
              </span>
            )}
          </div>

          <div className="space-y-2 border-t border-[#9beaf8]/15 pt-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#bff7ff]">
              <span>Development accounts</span>
            </div>
            <div className="relative overflow-hidden rounded-radius-sm">
              <div
                className={`grid grid-cols-2 gap-2 transition-opacity duration-300 ${
                  areDevAccountsUnlocked ? "opacity-100" : "pointer-events-none select-none opacity-0"
                }`}
                aria-hidden={!areDevAccountsUnlocked}
              >
                {devAccounts.filter(acc => ["platform.admin", "demo.admin", "demo.manager", "demo.trainee"].includes(acc.loginId)).map((account) => (
                  <button
                    type="button"
                    key={account.loginId}
                    tabIndex={areDevAccountsUnlocked ? 0 : -1}
                    onClick={() => handleShortcutClick(account)}
                    className={`flex min-h-14 flex-col rounded-radius-sm border p-2 text-left text-xs transition-default ${
                      selectedAccount?.loginId === account.loginId
                        ? "border-brand-gold bg-brand-gold/10 text-white"
                        : "border-[#9beaf8]/20 bg-[#07111d]/60 text-[#bff7ff] hover:border-[#9beaf8]/40 hover:text-white"
                    }`}
                  >
                    <span className="font-bold">{account.displayName}</span>
                    <span className="font-mono text-[10px] opacity-75">{account.loginId}</span>
                  </button>
                ))}
              </div>
              <div
                className={`dev-account-cover absolute inset-0 flex items-center justify-center rounded-radius-sm ${
                  areDevAccountsUnlocked ? "is-unlocking pointer-events-none" : ""
                }`}
                aria-hidden={areDevAccountsUnlocked}
              >
                <span className="dev-cover-panel dev-cover-panel-left" />
                <span className="dev-cover-panel dev-cover-panel-right" />
                <div className="dev-cover-label flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.24em] text-[#e7fbff]/80">
                  <Lock size={12} />
                  <span>Development access sealed</span>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
