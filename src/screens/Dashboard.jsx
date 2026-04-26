import { useState, useEffect }                          from "react";
import { useStarters }                                  from "../context/StarterContext.jsx";
import { getPhase, getProgress, getPrediction }         from "../data/predictions.js";
import { getBakeReadiness, formatAbsoluteTime, formatRelativeTime } from "../data/bakeReadiness.js";
import JarAnimation                                     from "../components/JarAnimation.jsx";
import BakeStatus                                       from "../components/BakeStatus.jsx";
import { BreadLoaf }                                    from "../components/BakeryIllustrations.jsx";

const PHASE_LABEL = { rising: "Rising", peak: "At peak", declining: "Declining", hungry: "Hungry" };
const PHASE_COLOR = {
  rising:    "var(--c-info)",
  peak:      "var(--c-success)",
  declining: "var(--c-gold)",
  hungry:    "var(--c-danger)",
};
const PHASE_BG = {
  rising:    "rgba(26,95,165,0.08)",
  peak:      "rgba(74,124,31,0.10)",
  declining: "rgba(193,127,36,0.10)",
  hungry:    "rgba(150,32,32,0.08)",
};
const CONFIDENCE_LABEL = { low: "Low confidence", medium: "Medium confidence", high: "High confidence" };
const PERSONALITY_EMOJI = { fast: "⚡", normal: "🌾", slow: "🌙" };

function formatCountdown(minutes) {
  if (minutes == null || isNaN(minutes) || minutes < 0) return "—";
  if (minutes < 60) return minutes === 1 ? "1 minute" : `${Math.round(minutes)} minutes`;
  const h = Math.floor(minutes / 60), m = Math.round(minutes % 60);
  const hs = h === 1 ? "1 hour" : `${h} hours`;
  return m === 0 ? hs : `${hs} ${m}m`;
}

function formatTimestamp(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: true });
}

function getElapsedMinutes(ts) { return (Date.now() - new Date(ts).getTime()) / 60000; }
function getRemaining(ts, target) { return Math.max(0, target - getElapsedMinutes(ts)); }

function TimerCard({ label, remaining, absTime, done, accent }) {
  return (
    <div style={{
      background:   accent ? "linear-gradient(135deg, #fdf3e0, #faebd0)" : "var(--c-surface)",
      border:       accent ? "1.5px solid rgba(193,127,36,0.35)" : "1px solid var(--c-border)",
      borderRadius: "var(--r-md)", padding: "12px 10px", textAlign: "center",
      boxShadow:    accent ? "0 2px 12px rgba(193,127,36,0.12)" : "var(--shadow-sm)",
    }}>
      <div style={{ fontSize: "11px", color: "var(--c-ink3)", marginBottom: "4px", fontWeight: 500, letterSpacing: "0.03em", textTransform: "uppercase" }}>
        {label}
      </div>
      <div style={{ fontFamily: "var(--font-serif)", fontSize: "16px", fontWeight: 600, color: done ? "var(--c-ink3)" : accent ? "var(--c-gold-dark)" : "var(--c-ink)", marginBottom: "3px" }}>
        {done ? "done" : formatCountdown(remaining)}
      </div>
      {!done && absTime && (
        <div style={{ fontSize: "11px", color: "var(--c-ink3)" }}>
          {formatAbsoluteTime(absTime)}
        </div>
      )}
    </div>
  );
}

export default function Dashboard({ starterId, navigate }) {
  const { starters, setActiveStarter } = useStarters();
  const [, setTick] = useState(0);
  const [showSwitcher, setShowSwitcher] = useState(false);

  const starter = starters[starterId] ?? null;

  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 60000);
    return () => clearInterval(id);
  }, []);

  if (!starter) {
    return (
      <div style={{ padding: "2rem", textAlign: "center" }}>
        <p style={{ color: "var(--c-ink3)", marginBottom: "1rem" }}>No starter selected.</p>
        <button onClick={() => navigate("starterList")}>Go to starters</button>
      </div>
    );
  }

  const latestFeed = starter.feeds?.length
    ? starter.feeds.reduce((l, f) => new Date(f.timestamp) > new Date(l.timestamp) ? f : l, starter.feeds[0])
    : null;

  const prediction = latestFeed ? getPrediction({
    starterG: latestFeed.starterG, flourG: latestFeed.flourG, waterG: latestFeed.waterG,
    flourType: latestFeed.flourType, temperature: latestFeed.temperature,
    personality: starter.personality, model: starter.model,
  }) : null;

  const phase    = latestFeed ? getPhase(latestFeed.timestamp, prediction)    : "hungry";
  const progress = latestFeed ? getProgress(latestFeed.timestamp, prediction) : 0;

  const feedTime = latestFeed ? new Date(latestFeed.timestamp).getTime() : null;
  const elapsed  = latestFeed ? getElapsedMinutes(latestFeed.timestamp) : null;

  const riseRem  = prediction && latestFeed ? getRemaining(latestFeed.timestamp, prediction.riseMinutes) : null;
  const peakRem  = prediction && latestFeed ? getRemaining(latestFeed.timestamp, prediction.peakMinutes) : null;
  const feedRem  = prediction && latestFeed ? getRemaining(latestFeed.timestamp, prediction.feedMinutes) : null;

  const riseAbs  = feedTime && prediction ? new Date(feedTime + prediction.riseMinutes * 60000) : null;
  const peakAbs  = feedTime && prediction ? new Date(feedTime + prediction.peakMinutes * 60000) : null;
  const feedAbs  = feedTime && prediction ? new Date(feedTime + prediction.feedMinutes * 60000) : null;

  const pastRise = elapsed != null && prediction && elapsed >= prediction.riseMinutes;
  const pastPeak = elapsed != null && prediction && elapsed >= prediction.peakMinutes;
  const pastFeed = elapsed != null && prediction && elapsed >= prediction.feedMinutes;

  const otherStarters = Object.values(starters).filter(s => s.id !== starterId);

  function handleSwitch(id) {
    setActiveStarter(id);
    setShowSwitcher(false);
    navigate("dashboard", { starterId: id });
  }

  return (
    <div style={{ maxWidth: "480px", margin: "0 auto", paddingBottom: "2rem" }}>

      {/* Top bar */}
      <div style={{
        background: "linear-gradient(160deg, #1e1007 0%, #3a2010 100%)",
        padding: "1.25rem 1.5rem 1.5rem",
        position: "relative", overflow: "hidden",
      }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)' opacity='0.05'/%3E%3C/svg%3E\")", pointerEvents: "none", opacity: 0.6 }} />

        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "4px" }}>
            <div>
              <div style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(193,127,36,0.75)", marginBottom: "3px" }}>
                The Dough Watch
              </div>
              <h1 style={{ fontFamily: "var(--font-serif)", fontSize: "26px", fontWeight: 700, color: "#fff", margin: 0, lineHeight: 1.1 }}>
                {starter.name}
              </h1>
              <div style={{ fontSize: "12px", color: "rgba(245,220,180,0.60)", marginTop: "3px" }}>
                {PERSONALITY_EMOJI[starter.personality]} {starter.personality} starter
                {starter.model.observationCount > 0 && (
                  <span style={{ marginLeft: "8px", color: "rgba(193,127,36,0.7)" }}>
                    · {starter.model.observationCount} correction{starter.model.observationCount !== 1 ? "s" : ""} learned
                  </span>
                )}
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "6px", alignItems: "flex-end" }}>
              <button onClick={() => setShowSwitcher(s => !s)} style={{ fontSize: "12px", padding: "5px 10px", background: "rgba(255,255,255,0.10)", border: "1px solid rgba(255,255,255,0.18)", color: "rgba(255,255,255,0.8)", borderRadius: "var(--r-sm)" }}>
                {showSwitcher ? "✕ Close" : "⇄ Switch"}
              </button>
            </div>
          </div>

          {/* Switcher dropdown */}
          {showSwitcher && (
            <div style={{ marginTop: "10px", animation: "fadeSlideIn 0.18s ease" }}>
              {otherStarters.length === 0 ? (
                <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.5)", marginBottom: "6px" }}>No other starters</div>
              ) : (
                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "6px" }}>
                  {otherStarters.map(s => (
                    <button key={s.id} onClick={() => handleSwitch(s.id)} style={{ fontSize: "12px", padding: "5px 11px", background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.20)", color: "rgba(255,255,255,0.85)", borderRadius: "20px" }}>
                      {s.name}
                    </button>
                  ))}
                </div>
              )}
              <button onClick={() => navigate("starterList")} style={{ fontSize: "12px", padding: "5px 11px", background: "transparent", border: "1px solid rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.55)", borderRadius: "20px" }}>
                + New starter
              </button>
            </div>
          )}
        </div>
      </div>

      <div style={{ padding: "1.25rem 1.5rem 0" }}>

        {/* Jar + phase */}
        <div style={{
          background: "var(--c-surface)", border: "1px solid var(--c-border)",
          borderRadius: "var(--r-lg)", padding: "1.25rem",
          marginBottom: "1rem", boxShadow: "var(--shadow-sm)",
          display: "flex", alignItems: "center", gap: "1.25rem",
        }}>
          <JarAnimation phase={phase} progress={progress} />

          <div style={{ flex: 1 }}>
            <div style={{
              display: "inline-block", padding: "4px 12px", borderRadius: "20px",
              background: PHASE_BG[phase], marginBottom: "8px",
            }}>
              <span style={{ fontFamily: "var(--font-serif)", fontSize: "20px", fontWeight: 600, color: PHASE_COLOR[phase] }}>
                {PHASE_LABEL[phase]}
              </span>
            </div>

            <div style={{ fontSize: "12px", color: "var(--c-ink3)", marginBottom: "10px" }}>
              {progress}% of peak
            </div>

            {/* Progress bar */}
            <div style={{ height: "6px", borderRadius: "3px", background: "var(--c-bg2)", overflow: "hidden", marginBottom: "10px" }}>
              <div style={{
                height: "100%", width: `${progress}%`,
                background: `linear-gradient(90deg, ${PHASE_COLOR[phase]}, ${PHASE_COLOR[phase]}cc)`,
                borderRadius: "3px", transition: "width 1.4s cubic-bezier(0.4,0,0.2,1)",
              }} />
            </div>

            {prediction && (
              <div style={{ fontSize: "11px", color: "var(--c-ink3)", lineHeight: 1.4 }}>
                {CONFIDENCE_LABEL[prediction.confidence]}
              </div>
            )}
          </div>
        </div>

        {/* Bake status */}
        {latestFeed && prediction && (
          <BakeStatus feedTimestamp={latestFeed.timestamp} prediction={prediction} />
        )}

        {/* Timers */}
        {prediction ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))", gap: "8px", marginBottom: "1rem" }}>
            <TimerCard label="Active rise" remaining={riseRem} absTime={riseAbs} done={pastRise} accent={false} />
            <TimerCard label="Peak"        remaining={peakRem} absTime={peakAbs} done={pastPeak} accent={!pastPeak} />
            <TimerCard label="Next feed"   remaining={feedRem} absTime={feedAbs} done={pastFeed} accent={false} />
          </div>
        ) : (
          <div style={{ background: "var(--c-surface)", border: "1px solid var(--c-border)", borderRadius: "var(--r-md)", padding: "1.25rem", marginBottom: "1rem", textAlign: "center" }}>
            <div style={{ fontSize: "32px", marginBottom: "8px" }}>🌾</div>
            <div style={{ fontFamily: "var(--font-serif)", fontSize: "16px", color: "var(--c-ink)", marginBottom: "4px" }}>Ready when you are</div>
            <div style={{ fontSize: "13px", color: "var(--c-ink3)" }}>Log your first feed to see predictions and bake timing.</div>
          </div>
        )}

        {/* Last feed strip */}
        {latestFeed && (
          <div style={{ background: "var(--c-surface2)", border: "1px solid var(--c-border)", borderRadius: "var(--r-md)", padding: "10px 14px", marginBottom: "1rem", fontSize: "12px", color: "var(--c-ink3)", display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
            <span>Last fed: <strong style={{ color: "var(--c-ink2)" }}>{formatTimestamp(latestFeed.timestamp)}</strong></span>
            <span>·</span>
            <span>{latestFeed.starterG}g starter · {latestFeed.flourG}g flour · {latestFeed.waterG}g water</span>
            <span>·</span>
            <span>{latestFeed.temperature}°C · {latestFeed.flourType.replace("_"," ")}</span>
            {latestFeed.observation && <span style={{ color: "var(--c-success)", fontWeight: 500 }}>✓ Observed</span>}
          </div>
        )}

        {/* Actions */}
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <button onClick={() => navigate("newFeed", { starterId })} style={{ width: "100%", padding: "14px", fontSize: "15px", fontWeight: 600, background: "linear-gradient(135deg, var(--c-gold), var(--c-amber))", color: "#fff", border: "none", borderRadius: "var(--r-md)", boxShadow: "0 2px 14px rgba(193,127,36,0.28)", cursor: "pointer" }}>
            Log feed
          </button>
          <button disabled={!latestFeed} onClick={() => latestFeed && navigate("newObservation", { starterId, feedId: latestFeed.id })}
            style={{ width: "100%", padding: "12px", fontSize: "14px" }}>
            Log observation
          </button>
          <button onClick={() => navigate("history", { starterId })} style={{ width: "100%", padding: "10px", fontSize: "13px", color: "var(--c-ink3)", background: "transparent", border: "none", boxShadow: "none" }}>
            View history →
          </button>
        </div>
      </div>
    </div>
  );
}
