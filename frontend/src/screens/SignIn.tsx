// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { setSessionToken } from "@/lib/api";
import { api } from "@/api/client";

const { Button, Card, CardContent, Input, Label, Tabs } = UI;

const { Check, X, AlertCircle, CheckCircle } = Icons;

// Spine - Sign in / Create account. The only view a signed-out visitor can reach.
const PRODUCT = "Spine";
const REGISTERED_EMAILS = [
  "rina.okafor@fastmail.com",
  "theo.vandenberg@posteo.net",
  "marguerite.lau@hey.com",
];
const MIN_PASSWORD = 8;
const SPINES = [
  { h: 34, w: 7, o: 0.9 },
  { h: 44, w: 9, o: 0.55 },
  { h: 28, w: 6, o: 0.3 },
  { h: 48, w: 8, o: 0.75 },
  { h: 38, w: 11, o: 0.4 },
  { h: 44, w: 6, o: 0.2 },
];

export default function Screen() {
  const navigate = useNavigate();
  const fg = brand.primaryColor;
  const muted = brand.neutralColor;
  const bg = brand.backgroundColor;

  const [mode, setMode] = React.useState("signin");
  const [values, setValues] = React.useState({ email: "", password: "" });
  const [errors, setErrors] = React.useState({});
  const [formError, setFormError] = React.useState(null);
  const [status, setStatus] = React.useState("idle"); // idle | busy | done
  const [reveal, setReveal] = React.useState(false);
  const [notice, setNotice] = React.useState(true);
  const timers = React.useRef([]);

  React.useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const wait = (ms, fn) => timers.current.push(setTimeout(fn, ms));

  const signingIn = mode === "signin";
  const busy = status === "busy";

  function switchMode(next) {
    setMode(next);
    setErrors({});
    setFormError(null);
    setStatus("idle");
  }

  function setField(key, v) {
    setValues((p) => ({ ...p, [key]: v }));
    if (errors[key]) setErrors((p) => ({ ...p, [key]: undefined }));
    if (formError) setFormError(null);
  }

  async function submit(e) {
    e.preventDefault();
    if (status !== "idle") return;
    const email = values.email.trim();
    const pw = values.password;
    const next = {};

    if (!email) next.email = "Enter the email address for your account.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      next.email = "That is not a complete email address. Check for a typo.";
    if (!pw) next.password = "Enter your password.";
    else if (!signingIn && pw.length < MIN_PASSWORD)
      next.password = "Use at least " + MIN_PASSWORD + " characters.";

    if (!email && !pw) setFormError("Email and password are both required.");
    if (Object.keys(next).length) {
      setErrors(next);
      return;
    }

    setErrors({});
    setFormError(null);
    setStatus("busy");

    if (signingIn) {
      const { data, error } = await api.POST("/auth/signin", {
        body: { email, password: pw },
      });
      if (error) {
        setStatus("idle");
        setFormError("We could not sign you in. Check your email and password, then try again.");
        return;
      }
      setSessionToken(data.sessionToken);
      setStatus("done");
      wait(950, () => navigate("shelves"));
      return;
    }

    wait(850, () => {
      const known = REGISTERED_EMAILS.includes(email.toLowerCase());
      if (known) {
        setStatus("idle");
        setErrors({ email: "That email is already in use. Sign in instead." });
        return;
      }
      setStatus("done");
      wait(950, () => navigate("shelves"));
    });
  }

  const glass = {
    background: "rgba(255,255,255,0.72)",
    boxShadow:
      "rgba(0, 0, 0, 0.05) 0px 1px 2px 0px, rgba(255, 255, 255, 0.35) 0px 1px 0px 0px inset, rgba(109, 108, 103, 0.15) 0px -18px 28px -24px inset",
    border: "1px solid rgba(23,23,23,0.10)",
  };
  const fieldStyle = (bad) => ({
    borderRadius: brand.radius,
    background: "rgba(255,255,255,0.85)",
    border: "1px solid " + (bad ? "rgba(23,23,23,0.55)" : "rgba(23,23,23,0.14)"),
    color: fg,
    fontSize: 16,
    height: 48,
    paddingLeft: 21,
    paddingRight: 21,
    width: "100%",
  });

  return (
    <div
      className="min-h-screen w-full"
      style={{
        backgroundColor: bg,
        color: fg,
        fontFamily: brand.fontBody,
        "--spine-fg": fg,
      }}
    >
      <style>{`
        .sp-focus:focus-visible { outline: 2px solid var(--spine-fg); outline-offset: 2px; }
        .sp-rise { animation: spRise 360ms cubic-bezier(0.2,0.75,0.2,1) both; }
        @keyframes spRise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
        .sp-tick { animation: spTick 200ms cubic-bezier(0.2,0.75,0.2,1) both; }
        @keyframes spTick { from { opacity: 0; transform: scale(0.88); } to { opacity: 1; transform: none; } }
        .sp-press { transition: transform 200ms cubic-bezier(0.2,0.75,0.2,1), background-color 200ms cubic-bezier(0.2,0.75,0.2,1), opacity 200ms cubic-bezier(0.2,0.75,0.2,1); }
        .sp-press:active:not(:disabled) { transform: translateY(1px); }
        @media (prefers-reduced-motion: reduce) {
          .sp-rise, .sp-tick { animation: none !important; }
          .sp-press { transition-duration: 1ms; }
        }
      `}</style>

      {/* Top bar */}
      <header className="mx-auto flex w-full max-w-[1040px] items-center justify-between px-5 py-4">
        <div className="flex items-center gap-3">
          <svg width="22" height="18" viewBox="0 0 22 18" aria-hidden="true">
            <rect x="1" y="3" width="4" height="11" rx="1.5" fill={fg} />
            <rect x="7" y="0" width="5" height="14" rx="1.5" fill={fg} opacity="0.5" />
            <rect x="14" y="5" width="4" height="9" rx="1.5" fill={fg} opacity="0.28" />
            <rect x="0" y="15" width="22" height="1.4" rx="0.7" fill={fg} opacity="0.35" />
          </svg>
          <span style={{ fontSize: 16, fontWeight: 600, letterSpacing: "-0.01em" }}>{PRODUCT}</span>
        </div>
        <Button
          type="button"
          onClick={() => switchMode(signingIn ? "signup" : "signin")}
          className="sp-focus sp-press"
          style={{
            background: "transparent",
            color: fg,
            border: "1px solid rgba(23,23,23,0.14)",
            borderRadius: brand.radius,
            fontSize: 15,
            height: 44,
            padding: "0 21px",
          }}
        >
          {signingIn ? "Create an account" : "I already have an account"}
        </Button>
      </header>

      <main className="mx-auto w-full max-w-[460px] px-5 pb-12" style={{ paddingTop: 36 }}>
        {/* Signature motif: a shelf of spines */}
        <div
          className="flex items-end justify-center gap-[7px]"
          aria-hidden="true"
          style={{ height: 52 }}
        >
          {SPINES.map((s, i) => (
            <span
              key={i}
              className="sp-rise"
              style={{
                display: "block",
                width: s.w,
                height: s.h,
                background: fg,
                opacity: s.o,
                borderRadius: 4,
                animationDelay: i * 45 + "ms",
              }}
            />
          ))}
        </div>
        <div
          style={{ height: 1, background: "rgba(23,23,23,0.22)", marginTop: 7, marginBottom: 21 }}
        />

        <h1
          className="text-center"
          style={{
            fontFamily: brand.fontHeading,
            fontSize: 30,
            fontWeight: 600,
            letterSpacing: "-0.02em",
            lineHeight: 1.2,
          }}
        >
          {signingIn ? "Sign in to your shelves" : "Start your first shelf"}
        </h1>
        <p
          className="mx-auto mt-3 max-w-[38ch] text-center"
          style={{ fontSize: 15, color: muted, lineHeight: 1.55 }}
        >
          {signingIn
            ? "Your shelves and books are yours alone. Nobody else can open them."
            : "An email and a password is all it takes. No verification link to wait for."}
        </p>

        {notice && signingIn && (
          <div
            className="sp-rise mt-5 flex items-start gap-3"
            style={{ ...glass, borderRadius: 24, padding: 16 }}
          >
            <AlertCircle
              size={18}
              style={{ color: fg, flexShrink: 0, marginTop: 1 }}
              aria-hidden="true"
            />
            <p style={{ fontSize: 15, lineHeight: 1.5, color: fg }}>
              That page is behind sign-in. Sign in and we will take you to your shelves.
            </p>
            <button
              type="button"
              onClick={() => setNotice(false)}
              aria-label="Dismiss the sign-in required message"
              className="sp-focus sp-press ml-auto flex h-11 w-11 shrink-0 items-center justify-center"
              style={{ borderRadius: brand.radius, color: muted }}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        )}

        <Card className="mt-5" style={{ ...glass, borderRadius: 50 }}>
          <CardContent style={{ padding: 36 }}>
            <Tabs
              tabs={[
                { key: "signin", label: "Sign in" },
                { key: "signup", label: "Create account" },
              ]}
              active={mode}
              onChange={switchMode}
              className="mb-6"
            />

            {status === "done" ? (
              <div className="sp-tick py-6 text-center">
                <CheckCircle size={28} style={{ color: fg, margin: "0 auto" }} aria-hidden="true" />
                <p className="mt-4" style={{ fontSize: 16, fontWeight: 600 }} role="status">
                  {signingIn ? "Signed in." : "Account created."}
                </p>
                <p className="mt-2" style={{ fontSize: 15, color: muted }}>
                  Opening your shelves.
                </p>
              </div>
            ) : (
              <form onSubmit={submit} noValidate>
                {formError && (
                  <div
                    className="sp-rise mb-5 flex items-start gap-3"
                    role="alert"
                    style={{
                      borderRadius: 24,
                      padding: 16,
                      background: "rgba(23,23,23,0.055)",
                      border: "1px solid rgba(23,23,23,0.18)",
                    }}
                  >
                    <AlertCircle
                      size={18}
                      style={{ color: fg, flexShrink: 0, marginTop: 1 }}
                      aria-hidden="true"
                    />
                    <p style={{ fontSize: 15, lineHeight: 1.5 }}>{formError}</p>
                  </div>
                )}

                <div className="mb-5">
                  <Label htmlFor="email" style={{ fontSize: 15, fontWeight: 500, color: fg }}>
                    Email address
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={values.email}
                    onChange={(e) => setField("email", e.target.value)}
                    disabled={busy}
                    aria-invalid={errors.email ? "true" : undefined}
                    aria-describedby={errors.email ? "email-error" : undefined}
                    className="sp-focus mt-2"
                    style={fieldStyle(!!errors.email)}
                  />
                  {errors.email && (
                    <p
                      id="email-error"
                      role="alert"
                      className="mt-2 flex items-start gap-2"
                      style={{ fontSize: 15, color: fg }}
                    >
                      <AlertCircle
                        size={15}
                        style={{ flexShrink: 0, marginTop: 2 }}
                        aria-hidden="true"
                      />
                      <span>{errors.email}</span>
                    </p>
                  )}
                </div>

                <div className="mb-3">
                  <div className="flex items-baseline justify-between gap-3">
                    <Label htmlFor="password" style={{ fontSize: 15, fontWeight: 500, color: fg }}>
                      Password
                    </Label>
                    <button
                      type="button"
                      onClick={() => setReveal((r) => !r)}
                      aria-pressed={reveal}
                      className="sp-focus sp-press"
                      style={{
                        fontSize: 15,
                        color: muted,
                        borderRadius: brand.radius,
                        padding: "4px 8px",
                      }}
                    >
                      {reveal ? "Hide" : "Show"}
                    </button>
                  </div>
                  {!signingIn && (
                    <p className="mt-1" style={{ fontSize: 15, color: muted }}>
                      At least {MIN_PASSWORD} characters.
                    </p>
                  )}
                  <Input
                    id="password"
                    type={reveal ? "text" : "password"}
                    autoComplete={signingIn ? "current-password" : "new-password"}
                    value={values.password}
                    onChange={(e) => setField("password", e.target.value)}
                    disabled={busy}
                    aria-invalid={errors.password ? "true" : undefined}
                    aria-describedby={errors.password ? "password-error" : undefined}
                    className="sp-focus mt-2"
                    style={fieldStyle(!!errors.password)}
                  />
                  {errors.password && (
                    <p
                      id="password-error"
                      role="alert"
                      className="mt-2 flex items-start gap-2"
                      style={{ fontSize: 15, color: fg }}
                    >
                      <AlertCircle
                        size={15}
                        style={{ flexShrink: 0, marginTop: 2 }}
                        aria-hidden="true"
                      />
                      <span>{errors.password}</span>
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={busy}
                  className="sp-focus sp-press mt-5 w-full"
                  style={{
                    backgroundColor: fg,
                    color: bg,
                    borderRadius: brand.radius,
                    height: 52,
                    fontSize: 16,
                    fontWeight: 600,
                    opacity: busy ? 0.65 : 1,
                    cursor: busy ? "progress" : "pointer",
                  }}
                >
                  {busy
                    ? signingIn
                      ? "Checking your details."
                      : "Creating your account."
                    : signingIn
                      ? "Sign in"
                      : "Create account"}
                </Button>

                <p
                  className="mt-4 text-center"
                  style={{ fontSize: 15, color: muted, lineHeight: 1.5 }}
                >
                  {signingIn ? (
                    <>
                      New to {PRODUCT}?{" "}
                      <button
                        type="button"
                        onClick={() => switchMode("signup")}
                        className="sp-focus"
                        style={{
                          color: fg,
                          fontWeight: 600,
                          textDecoration: "underline",
                          textUnderlineOffset: 3,
                          borderRadius: 8,
                        }}
                      >
                        Create an account
                      </button>
                    </>
                  ) : (
                    <>
                      Already keeping shelves here?{" "}
                      <button
                        type="button"
                        onClick={() => switchMode("signin")}
                        className="sp-focus"
                        style={{
                          color: fg,
                          fontWeight: 600,
                          textDecoration: "underline",
                          textUnderlineOffset: 3,
                          borderRadius: 8,
                        }}
                      >
                        Sign in
                      </button>
                    </>
                  )}
                </p>
              </form>
            )}
          </CardContent>
        </Card>

        <p
          className="mx-auto mt-5 max-w-[40ch] text-center"
          style={{ fontSize: 15, color: muted, lineHeight: 1.55 }}
        >
          {PRODUCT} sends no email, so there are no reset links. Keep your password somewhere safe.
        </p>
      </main>

      <footer className="mx-auto w-full max-w-[1040px] px-5 pb-9">
        <div style={{ height: 1, background: "rgba(23,23,23,0.12)" }} />
        <div
          className="flex flex-col items-center justify-between gap-3 pt-4 sm:flex-row"
          style={{ fontSize: 15, color: muted }}
        >
          <p>Free to use. No plans, no billing details, ever.</p>
          <p style={{ fontVariantNumeric: "tabular-nums" }}>Shelves hold up to 50 books each.</p>
        </div>
      </footer>
    </div>
  );
}
