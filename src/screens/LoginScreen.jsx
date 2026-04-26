/**
 * LoginScreen.jsx
 *
 * Magic link login screen.
 * Sends OTP/magic link email via Supabase REST API.
 * No redirect needed — token comes back via URL hash.
 */

import { useState } from "react";
import { BreadLoaf, Banneton } from "../components/BakeryIllustrations.jsx";

const SUPABASE_URL  = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON = import.meta.env.VITE_SUPABASE_ANON_KEY;

async function sendMagicLink(email) {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/otp`, {
    method: "POST",
    headers: {
      "apikey":       SUPABASE_ANON,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      create_user: true,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.msg ?? err.message ?? "Failed to send login email");
  }
}

export default function LoginScreen() {
  const [email,   setEmail]   = useState("");
  const [state,   setState]   = useState("idle"); // idle | loading | sent | error
  const [errMsg,  setErrMsg]  = useState("");

  async function handleSubmit() {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !trimmed.includes("@")) {
      setErrMsg("Enter a valid email address");
      setState("error");
      return;
    }

    setState("loading");
    setErrMsg("");

    try {
      await sendMagicLink(trimmed);
      setState("sent");
    } catch (err) {
      setErrMsg(err.message);
      setState("error");
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") handleSubmit();
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>

      {/* Hero */}
      <div style={{
        background:  "linear-gradient(160deg, #1e1007 0%, #3a2010 55%, #5c3010 100%)",
        padding:     "3.5rem 2rem 3rem",
        position:    "relative",
        overflow:    "hidden",
        flexShrink:  0,
      }}>
        {/* Grain overlay */}
        <div style={{ position: "absolute", inset: 0, backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)' opacity='0.055'/%3E%3C/svg%3E\")", pointerEvents: "none", opacity: 0.6 }} />

        {/* Floating illustration */}
        <div style={{ position: "absolute", top: "24px", right: "24px", animation: "floatUp 5s ease-in-out infinite", opacity: 0.30 }}>
          <BreadLoaf size={72} />
        </div>
        <div style={{ position: "absolute", bottom: "16px", right: "70px", animation: "floatUp 6s ease-in-out infinite 2s", opacity: 0.20 }}>
          <Banneton size={48} />
        </div>

        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ fontSize: "11px", fontWeight: 600, letterSpacing: "0.16em", textTransform: "uppercase", color: "rgba(193,127,36,0.8)", marginBottom: "10px" }}>
            Sourdough starter tracker
          </div>
          <h1 style={{ fontFamily: "var(--font-serif)", fontSize: "40px", fontWeight: 700, color: "#fff", lineHeight: 1.05, marginBottom: "10px", letterSpacing: "-0.01em" }}>
            The Dough<br />Watch
          </h1>
          <p style={{ fontFamily: "var(--font-serif)", fontSize: "16px", fontStyle: "italic", color: "rgba(245,225,195,0.70)", lineHeight: 1.5 }}>
            Your starter, perfected.
          </p>
        </div>
      </div>

      {/* Login card */}
      <div style={{ flex: 1, padding: "2rem 1.5rem", display: "flex", flexDirection: "column", justifyContent: "center" }}>

        {state !== "sent" ? (
          <>
            <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "22px", fontWeight: 600, marginBottom: "6px", color: "var(--c-ink)" }}>
              Sign in
            </h2>
            <p style={{ fontSize: "14px", color: "var(--c-ink3)", marginBottom: "1.75rem", lineHeight: 1.5 }}>
              Enter your email and we'll send you a magic link — no password needed.
            </p>

            <div style={{ marginBottom: "12px" }}>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase", color: "var(--c-ink3)", marginBottom: "6px" }}>
                Email address
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => { setEmail(e.target.value); if (state === "error") setState("idle"); }}
                onKeyDown={handleKeyDown}
                autoFocus
                autoComplete="email"
                style={{ width: "100%", fontSize: "16px" }}
              />
              {state === "error" && (
                <div style={{ fontSize: "12px", color: "var(--c-danger)", marginTop: "5px" }}>
                  {errMsg}
                </div>
              )}
            </div>

            <button
              onClick={handleSubmit}
              disabled={state === "loading"}
              style={{
                width: "100%", padding: "14px", fontSize: "15px", fontWeight: 700,
                background: state === "loading"
                  ? "rgba(193,127,36,0.55)"
                  : "linear-gradient(135deg, var(--c-gold), var(--c-amber))",
                color: "#fff", border: "none", borderRadius: "var(--r-md)",
                boxShadow: "0 2px 14px rgba(193,127,36,0.28)",
                cursor: state === "loading" ? "not-allowed" : "pointer",
                transition: "all 0.18s ease",
              }}
            >
              {state === "loading" ? "Sending…" : "Send magic link →"}
            </button>

            <p style={{ fontSize: "12px", color: "var(--c-ink3)", textAlign: "center", marginTop: "1rem", lineHeight: 1.5 }}>
              New here? Just enter your email — an account is created automatically.
            </p>
          </>
        ) : (
          /* Sent state */
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: "48px", marginBottom: "16px" }}>📬</div>
            <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "22px", fontWeight: 600, marginBottom: "8px", color: "var(--c-ink)" }}>
              Check your email
            </h2>
            <p style={{ fontSize: "14px", color: "var(--c-ink2)", lineHeight: 1.65, marginBottom: "1.5rem" }}>
              We sent a magic link to <strong>{email}</strong>.<br />
              Click it to sign in — the link expires in 1 hour.
            </p>
            <p style={{ fontSize: "12px", color: "var(--c-ink3)", lineHeight: 1.5, marginBottom: "1.5rem" }}>
              Didn't receive it? Check your spam folder, or try again.
            </p>
            <button
              onClick={() => { setState("idle"); setEmail(""); }}
              style={{ fontSize: "13px", color: "var(--c-ink3)" }}
            >
              Try a different email
            </button>
          </div>
        )}

        {/* Feature hints */}
        <div style={{ marginTop: "2.5rem", paddingTop: "1.5rem", borderTop: "0.5px solid var(--c-border)" }}>
          {[
            { e: "⏱️", t: "Predict peak time per starter" },
            { e: "🔥", t: "Bake window alerts" },
            { e: "📱", t: "Same data on all your devices" },
          ].map(({ e, t }) => (
            <div key={t} style={{ display: "flex", gap: "10px", alignItems: "center", marginBottom: "10px" }}>
              <span style={{ fontSize: "16px" }}>{e}</span>
              <span style={{ fontSize: "13px", color: "var(--c-ink3)" }}>{t}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
