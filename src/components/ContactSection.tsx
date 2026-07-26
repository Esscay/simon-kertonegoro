"use client";

import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Turnstile, { type TurnstileHandle } from "@/components/Turnstile";
import {
  TURNSTILE_SITE_KEY,
  humanCheck,
  submitLead,
  type LeadFields,
  type ContactDetails,
} from "@/lib/trustpager";

/**
 * Contact block: a lead form (wired into the TrustPager Job Opportunities
 * pipeline) and a bot-gated "View Contact Details" reveal. One Turnstile
 * solve is exchanged server-side for a short-lived trust token that
 * authorises both.
 * Email + phone live in server-only env vars and arrive via humanCheck()
 * only after a verified pass, so they never sit in the client bundle.
 */

// Public profile links (also shown in the site footer); base64 only to keep
// them out of casual page-source scraping. Email + phone are NOT here - they
// come from the server via humanCheck() after a verified Turnstile pass, so
// they never appear in the client bundle.
const DETAILS = {
  linkedin: "aHR0cHM6Ly93d3cubGlua2VkaW4uY29tL2luL2Vzc2NheS8=",
  github: "aHR0cHM6Ly9naXRodWIuY29tL0Vzc2NheQ==",
};
const decode = (v: string) => atob(v);

export default function ContactSection() {
  const turnstileRef = useRef<TurnstileHandle>(null);
  const [trustToken, setTrustToken] = useState<string | null>(null);
  const [contact, setContact] = useState<ContactDetails | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** which detail row was just copied (shows the "Copied" state) */
  const [copied, setCopied] = useState<string | null>(null);
  const [fields, setFields] = useState<LeadFields>({
    fullName: "",
    email: "",
    phone: "",
    company: "",
    message: "",
  });

  const onToken = async (token: string) => {
    setVerifying(true);
    const result = await humanCheck(token);
    setTrustToken(result?.trustToken ?? null);
    setContact(result?.contact ?? null);
    setVerifying(false);
  };

  const set =
    (key: keyof LeadFields) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setFields((f) => ({ ...f, [key]: e.target.value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trustToken) {
      setError("Please complete the verification below first.");
      return;
    }
    setError(null);
    setSubmitting(true);
    const result = await submitLead(fields, trustToken);
    setSubmitting(false);
    if (result.ok) {
      setSubmitted(true);
    } else {
      setError(result.error ?? "Something went wrong. Please try again.");
      turnstileRef.current?.reset();
      setTrustToken(null);
      setContact(null);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-foreground placeholder:text-muted/70 outline-none transition-colors focus:border-accent-1/60";

  /** Copy a detail to the clipboard and flash the row's "Copied" state.
   *  This is the primary click action because mailto:/tel: silently do
   *  nothing on desktops with no mail client or dialer registered. */
  const copy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Fallback for older/insecure contexts
      const ta = document.createElement("textarea");
      ta.value = value;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(key);
    window.setTimeout(
      () => setCopied((c) => (c === key ? null : c)),
      2000
    );
  };

  /** One detail row: the whole row copies; the ↗ opens the native handler. */
  const DetailRow = ({
    id,
    label,
    display,
    copyValue,
    href,
    hrefTitle,
  }: {
    id: string;
    label: string;
    display: string;
    copyValue: string;
    href: string;
    hrefTitle: string;
  }) => (
    <div className="flex items-stretch gap-2">
      <button
        type="button"
        onClick={() => copy(id, copyValue)}
        className="min-w-0 flex-1 cursor-pointer rounded-xl border border-white/10 bg-white/[0.04] px-5 py-4 text-left transition-colors hover:border-accent-1/50"
      >
        <span className="flex items-baseline justify-between gap-3">
          <span className="text-xs uppercase tracking-widest text-muted">
            {label}
          </span>
          <span className="shrink-0 text-[11px] text-muted">
            {copied === id ? "Copied ✓" : "Copy"}
          </span>
        </span>
        <span className="mt-1 block truncate font-medium text-accent-1">
          {display}
        </span>
      </button>
      <a
        href={href}
        title={hrefTitle}
        aria-label={hrefTitle}
        className="flex w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-accent-2 transition-colors hover:border-accent-2/50 hover:text-white"
      >
        ↗
      </a>
    </div>
  );

  return (
    <section id="contact" className="relative pb-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="conic-border shadow-[0_30px_90px_-25px_rgba(0,0,0,0.85)]">
          <div className="rounded-[calc(1.5rem-1px)] bg-surface/95 px-6 py-14 backdrop-blur-xl sm:px-12 sm:py-16">
            {/* Heading */}
            <header className="flex items-center justify-center gap-4 sm:gap-8">
              <span
                aria-hidden
                className="hidden sm:block h-px flex-1 max-w-40 bg-gradient-to-r from-transparent to-accent-1/60"
              />
              <span
                aria-hidden
                className="hidden sm:block h-1.5 w-1.5 shrink-0 rotate-45 bg-accent-1/80 shadow-[0_0_8px_var(--glow-1)]"
              />
              <h2 className="pb-2 -mb-2 text-center text-balance font-display text-3xl sm:text-4xl font-bold tracking-tight bg-gradient-to-r from-accent-1 via-cream to-accent-2 bg-clip-text text-transparent drop-shadow-[0_0_24px_var(--glow-2-soft)]">
                Get in Touch
              </h2>
              <span
                aria-hidden
                className="hidden sm:block h-1.5 w-1.5 shrink-0 rotate-45 bg-accent-2/80 shadow-[0_0_8px_var(--glow-2)]"
              />
              <span
                aria-hidden
                className="hidden sm:block h-px flex-1 max-w-40 bg-gradient-to-l from-transparent to-accent-2/60"
              />
            </header>
            <p className="mt-3 text-center text-xs tracking-[0.35em] uppercase text-muted">
              Book a call about a role or a project
            </p>

            <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_320px]">
              {/* Lead form */}
              {submitted ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] p-12 text-center">
                  <p className="font-display text-2xl font-bold text-white">
                    Thanks, I&apos;ve got it.
                  </p>
                  <p className="mt-3 max-w-md text-sm text-foreground/75">
                    Your message just landed in my pipeline and my inbox.
                    I&apos;ll get back to you within a day.
                  </p>
                </div>
              ) : (
                <form onSubmit={onSubmit} className="min-w-0 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <input
                      required
                      placeholder="Your name *"
                      value={fields.fullName}
                      onChange={set("fullName")}
                      className={inputClass}
                    />
                    <input
                      required
                      type="email"
                      placeholder="Email *"
                      value={fields.email}
                      onChange={set("email")}
                      className={inputClass}
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <input
                      placeholder="Phone"
                      value={fields.phone}
                      onChange={set("phone")}
                      className={inputClass}
                    />
                    <input
                      placeholder="Company"
                      value={fields.company}
                      onChange={set("company")}
                      className={inputClass}
                    />
                  </div>
                  <textarea
                    required
                    rows={5}
                    placeholder="Tell me about the role or project *"
                    value={fields.message}
                    onChange={set("message")}
                    className={inputClass}
                  />
                  {error && (
                    <p className="text-sm text-red-400" role="alert">
                      {error}
                    </p>
                  )}
                  <div className="flex flex-col items-center gap-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                    <button
                      type="submit"
                      disabled={submitting || verifying || !trustToken}
                      className="w-full cursor-pointer rounded-full bg-gradient-to-r from-accent-1 to-accent-2 px-7 py-3 text-sm font-semibold text-deep transition-transform duration-200 hover:scale-[1.03] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                    >
                      {submitting ? "Sending..." : "Send message"}
                    </button>
                    <div className="cf-turnstile-wrap">
                      <Turnstile
                        ref={turnstileRef}
                        siteKey={TURNSTILE_SITE_KEY}
                        onToken={onToken}
                        onExpire={() => {
                          setTrustToken(null);
                          setContact(null);
                        }}
                      />
                    </div>
                  </div>
                </form>
              )}

              {/* Contact details reveal */}
              <aside
                role="button"
                tabIndex={trustToken ? 0 : -1}
                aria-disabled={!trustToken}
                aria-label="View contact details"
                onClick={() => trustToken && setModalOpen(true)}
                onKeyDown={(e) => {
                  if (trustToken && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    setModalOpen(true);
                  }
                }}
                className={`flex min-w-0 flex-col justify-center rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center transition-colors ${
                  trustToken
                    ? "cursor-pointer hover:border-accent-1/40 hover:bg-white/[0.05]"
                    : "cursor-not-allowed"
                }`}
              >
                <p className="font-display text-xl font-semibold text-white">
                  Prefer direct?
                </p>
                <p className="mt-2 text-sm text-muted">
                  Email, phone, LinkedIn and GitHub, behind a quick human
                  check.
                </p>
                <span
                  className={`mt-6 block w-full rounded-full border px-6 py-3 text-center text-sm font-medium transition-colors ${
                    trustToken
                      ? "border-white/15 text-accent-1"
                      : "border-white/10 text-muted"
                  }`}
                >
                  {verifying
                    ? "Verifying..."
                    : trustToken
                      ? "View Contact Details"
                      : "Complete the check first"}
                </span>
              </aside>
            </div>
          </div>
        </div>
      </div>

      {/* Contact details modal */}
      <AnimatePresence>
        {modalOpen && trustToken && (
          <div className="fixed inset-0 z-50" data-lenis-prevent>
            <motion.button
              type="button"
              aria-label="Close"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
              className="absolute inset-0 w-full cursor-pointer bg-deep/70 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              transition={{ type: "spring", stiffness: 300, damping: 26 }}
              className="absolute left-1/2 top-1/2 w-[90%] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-white/10 bg-surface p-8 shadow-[0_0_80px_var(--shadow-deep)]"
              role="dialog"
              aria-label="Contact details"
            >
              <h3 className="font-display text-2xl font-bold text-white">
                Contact details
              </h3>
              <div className="mt-6 space-y-4 text-sm">
                {contact?.email && (
                  <DetailRow
                    id="email"
                    label="Email"
                    display={contact.email}
                    copyValue={contact.email}
                    href={`mailto:${contact.email}`}
                    hrefTitle="Open in your mail app"
                  />
                )}
                {contact?.phone && (
                  <DetailRow
                    id="phone"
                    label="Phone"
                    display={contact.phoneDisplay || contact.phone}
                    copyValue={contact.phoneDisplay || contact.phone}
                    href={`tel:${contact.phone}`}
                    hrefTitle="Call this number"
                  />
                )}
                <div className="grid grid-cols-2 gap-4">
                  <a
                    href={decode(DETAILS.linkedin)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl border border-white/10 bg-white/[0.04] px-5 py-4 text-center font-medium text-accent-2 transition-colors hover:border-accent-2/50 hover:text-white"
                  >
                    LinkedIn ↗
                  </a>
                  <a
                    href={decode(DETAILS.github)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl border border-white/10 bg-white/[0.04] px-5 py-4 text-center font-medium text-accent-2 transition-colors hover:border-accent-2/50 hover:text-white"
                  >
                    GitHub ↗
                  </a>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close"
                className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 text-white/70 transition-colors hover:border-white/40 hover:text-white"
              >
                ✕
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
