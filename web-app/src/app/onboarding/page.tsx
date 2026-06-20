"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

// ── Types ────────────────────────────────────────────────────────────────────

type Step = "form" | "verifying" | "saving" | "success";

interface FormState {
  companyName: string;
  slug: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
  supabaseServiceKey: string;
}

interface VerifyResult {
  ok: boolean;
  missingTables?: string[];
  error?: string;
}

// ── Slug auto-generator ───────────────────────────────────────────────────────

function toSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 48);
}

// ── Step indicator ────────────────────────────────────────────────────────────

const STEPS = ["Configure", "Verify", "Connect"];

function StepIndicator({ current }: { current: number }) {
  return (
    <div className="flex items-center justify-center gap-0 mb-10">
      {STEPS.map((label, i) => (
        <div key={label} className="flex items-center">
          <div className="flex flex-col items-center">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                i < current
                  ? "bg-violet-500 text-white"
                  : i === current
                  ? "bg-violet-600 text-white ring-4 ring-violet-600/30"
                  : "bg-white/10 text-white/40"
              }`}
            >
              {i < current ? "✓" : i + 1}
            </div>
            <span
              className={`mt-1.5 text-[10px] font-medium tracking-wide ${
                i === current ? "text-violet-300" : "text-white/30"
              }`}
            >
              {label}
            </span>
          </div>
          {i < STEPS.length - 1 && (
            <div
              className={`w-16 h-px mx-2 mb-5 transition-all duration-500 ${
                i < current ? "bg-violet-500" : "bg-white/10"
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
}

// ── Input component ───────────────────────────────────────────────────────────

function Field({
  label,
  hint,
  id,
  type = "text",
  value,
  onChange,
  placeholder,
  required,
  prefix,
}: {
  label: string;
  hint?: string;
  id: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
  prefix?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-white/80">
        {label}
        {required && <span className="text-violet-400 ml-1">*</span>}
      </label>
      <div className="flex items-center gap-0">
        {prefix && (
          <span className="h-11 px-3 flex items-center rounded-l-lg bg-white/5 border border-r-0 border-white/10 text-sm text-white/40 select-none">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          autoComplete="off"
          className={`h-11 w-full bg-white/5 border border-white/10 text-white text-sm placeholder:text-white/25
            focus:outline-none focus:ring-2 focus:ring-violet-500/60 focus:border-violet-500/50
            transition-all duration-200 px-3
            ${prefix ? "rounded-r-lg" : "rounded-lg"}`}
        />
      </div>
      {hint && <p className="text-xs text-white/35 leading-relaxed">{hint}</p>}
    </div>
  );
}

// ── Status banner ─────────────────────────────────────────────────────────────

function StatusBanner({
  result,
}: {
  result: VerifyResult | null;
}) {
  if (!result) return null;

  if (result.ok) {
    return (
      <div className="flex items-start gap-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-sm">
        <span className="text-lg leading-none">✅</span>
        <div>
          <p className="font-semibold">Connection verified successfully</p>
          <p className="text-emerald-400/70 text-xs mt-0.5">All required tables found in your Supabase project.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm">
      <span className="text-lg leading-none">❌</span>
      <div>
        <p className="font-semibold">{result.error || "Connection failed"}</p>
        {result.missingTables && result.missingTables.length > 0 && (
          <ul className="mt-2 space-y-1">
            {result.missingTables.map((t) => (
              <li key={t} className="text-xs text-red-400/80 font-mono">
                missing: {t}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("form");
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [form, setForm] = useState<FormState>({
    companyName: "",
    slug: "",
    supabaseUrl: "",
    supabaseAnonKey: "",
    supabaseServiceKey: "",
  });
  const [verifyResult, setVerifyResult] = useState<VerifyResult | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const set = useCallback(
    (field: keyof FormState) => (value: string) => {
      setForm((f) => {
        const next = { ...f, [field]: value };
        if (field === "companyName" && !f.slug) {
          next.slug = toSlug(value);
        }
        return next;
      });
    },
    []
  );

  // ── Step 1: Verify connection ───────────────────────────────────────────────
  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setStep("verifying");
    setCurrentStepIdx(1);
    setVerifyResult(null);

    try {
      const res = await fetch("/api/onboarding/verify-connection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          supabaseUrl: form.supabaseUrl,
          supabaseAnonKey: form.supabaseAnonKey,
        }),
      });
      const data: VerifyResult = await res.json();
      setVerifyResult(data);

      if (data.ok) {
        setCurrentStepIdx(2);
        setStep("form"); // stay on form but show verified state
      } else {
        setStep("form");
      }
    } catch {
      setVerifyResult({ ok: false, error: "Network error — could not reach verification endpoint." });
      setStep("form");
    }
  }

  // ── Step 2: Save tenant ─────────────────────────────────────────────────────
  async function handleSave() {
    setStep("saving");
    setSaveError(null);

    try {
      const res = await fetch("/api/onboarding/register-tenant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName: form.companyName,
          slug: form.slug,
          supabaseUrl: form.supabaseUrl,
          supabaseAnonKey: form.supabaseAnonKey,
          supabaseServiceKey: form.supabaseServiceKey || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        setSaveError(data.error || "Failed to register tenant.");
        setStep("form");
        return;
      }

      setStep("success");
      setCurrentStepIdx(3);

      // Redirect to dashboard after short delay
      setTimeout(() => router.push("/dashboard"), 2200);
    } catch {
      setSaveError("Network error — please try again.");
      setStep("form");
    }
  }

  const isVerifying = step === "verifying";
  const isSaving = step === "saving";
  const isSuccess = step === "success";
  const canSave = verifyResult?.ok === true && !isSaving && !isSuccess;

  return (
    <main className="min-h-screen bg-[#0b0b13] flex items-center justify-center p-4">
      {/* Background glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[700px] h-[400px] rounded-full bg-violet-600/12 blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full bg-indigo-600/8 blur-[100px]" />
      </div>

      <div className="relative w-full max-w-[520px]">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
            <span className="text-white font-black text-sm tracking-tight">L</span>
          </div>
          <span className="text-white/90 font-semibold text-lg tracking-tight">Lyntra OS</span>
        </div>

        {/* Card */}
        <div className="bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl shadow-black/40">
          <StepIndicator current={Math.min(currentStepIdx, 2)} />

          {isSuccess ? (
            <div className="flex flex-col items-center py-8 text-center gap-4">
              <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-3xl animate-bounce-once">
                🎉
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">You're all set!</h2>
                <p className="text-white/50 text-sm mt-1">
                  Redirecting you to your dashboard…
                </p>
              </div>
              <div className="w-full h-1 rounded-full bg-white/5 overflow-hidden mt-2">
                <div className="h-full bg-gradient-to-r from-violet-500 to-indigo-500 animate-[grow_2.2s_ease-in-out_forwards]" />
              </div>
            </div>
          ) : (
            <>
              <div className="mb-6">
                <h1 className="text-2xl font-bold text-white">Connect your database</h1>
                <p className="text-white/45 text-sm mt-1.5 leading-relaxed">
                  Lyntra keeps your data in <span className="text-white/70">your own</span> Supabase project.
                  Enter your credentials below to get started.
                </p>
              </div>

              <form onSubmit={handleVerify} className="flex flex-col gap-5">
                {/* Company info */}
                <div className="flex flex-col gap-5">
                  <Field
                    id="companyName"
                    label="Company name"
                    required
                    value={form.companyName}
                    onChange={set("companyName")}
                    placeholder="Acme Corporation"
                  />
                  <Field
                    id="slug"
                    label="Subdomain"
                    required
                    prefix="lyntra.com/"
                    value={form.slug}
                    onChange={set("slug")}
                    placeholder="acme-corp"
                    hint="Lowercase letters, numbers and hyphens only. This becomes your URL."
                  />
                </div>

                <div className="h-px bg-white/[0.06]" />

                {/* Supabase credentials */}
                <div className="flex flex-col gap-5">
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-emerald-400" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M21.362 9.354H12V.396a.396.396 0 0 0-.716-.233L2.203 12.424l-.401.562a1.04 1.04 0 0 0 .836 1.659H12v8.959a.396.396 0 0 0 .716.233l9.081-12.261.401-.562a1.04 1.04 0 0 0-.836-1.66z" />
                    </svg>
                    <span className="text-xs font-semibold text-emerald-400 uppercase tracking-widest">Supabase Project</span>
                  </div>

                  <Field
                    id="supabaseUrl"
                    label="Project URL"
                    required
                    value={form.supabaseUrl}
                    onChange={set("supabaseUrl")}
                    placeholder="https://xxxxxxxxxxxx.supabase.co"
                    hint="Found in: Supabase Dashboard → Project Settings → API → Project URL"
                  />
                  <Field
                    id="supabaseAnonKey"
                    label="Anon (public) key"
                    required
                    type="password"
                    value={form.supabaseAnonKey}
                    onChange={set("supabaseAnonKey")}
                    placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                    hint="The publishable key — safe to use from the browser."
                  />
                  <Field
                    id="supabaseServiceKey"
                    label="Service role key"
                    type="password"
                    value={form.supabaseServiceKey}
                    onChange={set("supabaseServiceKey")}
                    placeholder="Optional — enables write operations"
                    hint="Optional but recommended. Encrypted with AES-256 before storage."
                  />
                </div>

                {/* Status */}
                {verifyResult && <StatusBanner result={verifyResult} />}
                {saveError && (
                  <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm">
                    {saveError}
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={isVerifying || isSaving || !form.supabaseUrl || !form.supabaseAnonKey}
                    className="flex-1 h-11 rounded-xl bg-white/8 border border-white/10 text-white/80 text-sm font-medium
                      hover:bg-white/12 hover:border-white/20 hover:text-white
                      disabled:opacity-40 disabled:cursor-not-allowed
                      transition-all duration-200 flex items-center justify-center gap-2"
                  >
                    {isVerifying ? (
                      <>
                        <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                        </svg>
                        Verifying…
                      </>
                    ) : (
                      <>🔍 Verify connection</>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={!canSave}
                    className="flex-1 h-11 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-semibold
                      shadow-lg shadow-violet-500/25
                      hover:from-violet-500 hover:to-indigo-500 hover:shadow-violet-500/40
                      disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none
                      transition-all duration-200 flex items-center justify-center gap-2"
                  >
                    {isSaving ? (
                      <>
                        <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                        </svg>
                        Connecting…
                      </>
                    ) : (
                      <>✨ Complete setup</>
                    )}
                  </button>
                </div>
              </form>

              <p className="mt-5 text-xs text-white/25 text-center leading-relaxed">
                Your credentials are encrypted with AES-256-GCM before storage.{" "}
                <a href="/docs/byod-security" className="text-violet-400/60 hover:text-violet-400 transition-colors">
                  Learn more →
                </a>
              </p>
            </>
          )}
        </div>

        {/* Migration hint */}
        {!isSuccess && (
          <p className="mt-4 text-center text-xs text-white/25">
            First time?{" "}
            <a
              href="/scripts/tenant-migrations/README.md"
              target="_blank"
              rel="noopener noreferrer"
              className="text-violet-400/50 hover:text-violet-400 transition-colors"
            >
              Run the database migration scripts first →
            </a>
          </p>
        )}
      </div>


    </main>
  );
}
