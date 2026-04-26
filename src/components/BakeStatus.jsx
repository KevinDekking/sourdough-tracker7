import { useState, useEffect } from "react";
import { getBakeReadiness, formatAbsoluteTime, formatRelativeTime } from "../data/bakeReadiness.js";

function TimeRow({ label, date, targetMinutes, feedTimestamp, highlight }) {
  const relMin = feedTimestamp && targetMinutes != null
    ? targetMinutes - (Date.now() - new Date(feedTimestamp).getTime()) / 60000
    : null;
  return (
    <div style={{
      display: "flex", justifyContent: "space-between", alignItems: "center",
      padding: "7px 0",
      borderBottom: "0.5px solid rgba(90,50,20,0.07)",
      opacity: highlight ? 1 : 0.78,
    }}>
      <span style={{ fontSize: "13px", color: "var(--c-ink3)", fontWeight: highlight ? 500 : 400 }}>
        {label}
      </span>
      <div style={{ textAlign: "right", display: "flex", alignItems: "center", gap: "10px" }}>
        <span style={{ fontSize: "13px", fontWeight: highlight ? 700 : 500, color: highlight ? "var(--c-ink)" : "var(--c-ink2)", fontFamily: "var(--font-serif)" }}>
          {formatAbsoluteTime(date)}
        </span>
        {relMin != null && (
          <span style={{ fontSize: "11px", color: "var(--c-ink3)", minWidth: "90px", textAlign: "right" }}>
            {formatRelativeTime(relMin)}
          </span>
        )}
      </div>
    </div>
  );
}

function BakeWindowBar({ relToPeak }) {
  const TOTAL  = 360;
  const OFFSET = 120;
  const pos    = Math.max(0, Math.min(100, ((relToPeak + OFFSET) / TOTAL) * 100));
  const inRange = relToPeak >= -120 && relToPeak <= 240;

  return (
    <div style={{ marginTop: "14px", marginBottom: "4px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "10px", color: "rgba(90,50,20,0.55)", marginBottom: "5px", letterSpacing: "0.03em", textTransform: "uppercase" }}>
        <span>−2 hours</span>
        <span style={{ fontWeight: 600 }}>Peak</span>
        <span>+4 hours</span>
      </div>
      <div style={{ position: "relative", height: "12px", borderRadius: "6px", background: "rgba(90,50,20,0.10)", overflow: "visible" }}>
        <div style={{ position: "absolute", inset: 0, display: "flex", borderRadius: "6px", overflow: "hidden" }}>
          <div style={{ width: "33.3%", background: "rgba(160,120,60,0.20)" }} />
          <div style={{ width: "16.7%", background: "rgba(193,127,36,0.38)" }} />
          <div style={{ width: "16.7%", background: "rgba(193,127,36,0.65)" }} />
          <div style={{ width: "16.7%", background: "rgba(193,127,36,0.45)" }} />
          <div style={{ width: "16.7%", background: "rgba(160,120,60,0.22)" }} />
        </div>
        {/* Peak line */}
        <div style={{ position: "absolute", left: "33.3%", top: "-3px", width: "2px", height: "18px", background: "rgba(193,127,36,0.85)", borderRadius: "1px" }} />
        {/* Current dot */}
        {inRange && (
          <div style={{
            position: "absolute", left: `${pos}%`, top: "50%",
            transform: "translate(-50%, -50%)",
            width: "16px", height: "16px", borderRadius: "50%",
            background: "var(--c-gold)", border: "2.5px solid white",
            boxShadow: "0 1px 6px rgba(193,127,36,0.50)", zIndex: 2,
            transition: "left 2s ease",
          }} />
        )}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "10px", color: "rgba(90,50,20,0.45)", marginTop: "4px" }}>
        <span>Early window</span>
        <span>Ideal</span>
        <span>Late window</span>
      </div>
    </div>
  );
}

export default function BakeStatus({ feedTimestamp, prediction }) {
  const [, setTick]    = useState(0);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 30000);
    return () => clearInterval(id);
  }, []);

  if (!prediction || !feedTimestamp) return null;

  const r = getBakeReadiness(feedTimestamp, prediction);
  const { zone, config, relToPeak, isInWindow, isIdeal, times, elapsedMin, peakMinutes } = r;

  const minToWindowOpen = (peakMinutes - 120) - elapsedMin;
  const isPulsing       = config.pulse;

  const relLabel = relToPeak < 0
    ? `${Math.abs(Math.round(relToPeak))} minutes before peak`
    : relToPeak === 0 ? "At peak"
    : `${Math.round(relToPeak)} minutes after peak`;

  return (
    <div style={{
      borderRadius: "var(--r-lg)",
      overflow: "hidden",
      marginBottom: "1rem",
      background: isPulsing ? "var(--c-gold)" : config.bg,
      border: isIdeal
        ? `2px solid ${config.color}`
        : `1px solid rgba(90,50,20,0.12)`,
      boxShadow: isIdeal ? `0 4px 24px ${config.color}30` : "var(--shadow-sm)",
      animation: isPulsing ? "bakeGlow 1.8s ease-in-out infinite" : "none",
    }}>

      {/* Header row */}
      <div
        onClick={() => setExpanded(e => !e)}
        style={{ padding: "16px 18px", cursor: "pointer" }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <span style={{ fontSize: "24px", lineHeight: 1 }}>{config.emoji}</span>
            <div>
              <div style={{
                fontFamily: "var(--font-serif)",
                fontSize: "17px",
                fontWeight: 600,
                color: isPulsing ? "#fff" : config.color,
                lineHeight: 1.2,
              }}>
                {config.label}
              </div>
              <div style={{ fontSize: "12px", marginTop: "2px", color: isPulsing ? "rgba(255,255,255,0.82)" : "var(--c-ink3)" }}>
                {isInWindow ? relLabel : minToWindowOpen > 0 ? formatRelativeTime(minToWindowOpen) + " until bake window" : "Outside bake window"}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            {isPulsing && (
              <div style={{
                background: "rgba(255,255,255,0.22)", color: "#fff",
                fontSize: "11px", fontWeight: 700, padding: "4px 11px",
                borderRadius: "20px", border: "1px solid rgba(255,255,255,0.38)",
                letterSpacing: "0.06em", textTransform: "uppercase",
                animation: "breathe 1.4s ease-in-out infinite",
              }}>
                Bake Now
              </div>
            )}
            <span style={{ fontSize: "12px", color: isPulsing ? "rgba(255,255,255,0.65)" : "var(--c-ink3)" }}>
              {expanded ? "▲" : "▼"}
            </span>
          </div>
        </div>

        <BakeWindowBar relToPeak={relToPeak} />
      </div>

      {/* Expanded */}
      {expanded && (
        <div style={{
          padding: "0 18px 18px",
          borderTop: `0.5px solid ${isPulsing ? "rgba(255,255,255,0.20)" : "rgba(90,50,20,0.08)"}`,
          background: isPulsing ? "rgba(255,255,255,0.08)" : "transparent",
          animation: "fadeSlideIn 0.22s ease",
        }}>
          {/* Bread result card */}
          <div style={{
            background: isPulsing ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.6)",
            borderRadius: "var(--r-md)", padding: "12px 14px",
            marginTop: "14px", marginBottom: "14px",
            backdropFilter: "blur(4px)",
          }}>
            <div style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.07em", textTransform: "uppercase", color: isPulsing ? "rgba(255,255,255,0.75)" : "var(--c-ink3)", marginBottom: "5px" }}>
              Bread result
            </div>
            <div style={{ fontSize: "13px", color: isPulsing ? "#fff" : "var(--c-ink)", lineHeight: 1.55 }}>
              {config.breadResult}
            </div>
          </div>

          {/* Explanation */}
          <div style={{ fontSize: "13px", color: isPulsing ? "rgba(255,255,255,0.85)" : "var(--c-ink2)", marginBottom: "16px", lineHeight: 1.55, fontStyle: "italic" }}>
            {config.explanation}
          </div>

          {/* Times */}
          <div style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.07em", textTransform: "uppercase", color: isPulsing ? "rgba(255,255,255,0.7)" : "var(--c-ink3)", marginBottom: "8px" }}>
            Key times
          </div>

          {[
            { label: "Active rise starts",  date: times.rise,        min: prediction.riseMinutes - elapsedMin },
            { label: "Bake window opens",   date: times.windowOpen,  min: (peakMinutes - 120) - elapsedMin },
            { label: "Ideal window opens",  date: times.idealOpen,   min: (peakMinutes - 60)  - elapsedMin },
            { label: "Peak",                date: times.peak,        min: peakMinutes - elapsedMin, hi: true },
            { label: "Ideal window closes", date: times.idealClose,  min: (peakMinutes + 60)  - elapsedMin },
            { label: "Bake window closes",  date: times.windowClose, min: (peakMinutes + 240) - elapsedMin },
            { label: "Feed again",          date: times.feedAgain,   min: prediction.feedMinutes - elapsedMin },
          ].map(({ label, date, min, hi }) => (
            <div key={label} style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              padding: "6px 0",
              borderBottom: `0.5px solid ${isPulsing ? "rgba(255,255,255,0.12)" : "rgba(90,50,20,0.07)"}`,
              opacity: hi ? 1 : 0.8,
            }}>
              <span style={{ fontSize: "13px", color: isPulsing ? (hi ? "#fff" : "rgba(255,255,255,0.8)") : hi ? "var(--c-ink)" : "var(--c-ink3)", fontWeight: hi ? 600 : 400 }}>
                {label}
              </span>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <span style={{ fontFamily: "var(--font-serif)", fontSize: "14px", fontWeight: hi ? 700 : 500, color: isPulsing ? "#fff" : "var(--c-ink)" }}>
                  {formatAbsoluteTime(date)}
                </span>
                <span style={{ fontSize: "11px", color: isPulsing ? "rgba(255,255,255,0.65)" : "var(--c-ink3)", minWidth: "100px", textAlign: "right" }}>
                  {formatRelativeTime(min)}
                </span>
              </div>
            </div>
          ))}

          {/* Advice */}
          <div style={{
            marginTop: "14px",
            background: isPulsing ? "rgba(255,255,255,0.15)" : `${config.color}14`,
            border: `0.5px solid ${isPulsing ? "rgba(255,255,255,0.25)" : config.color + "35"}`,
            borderRadius: "var(--r-md)", padding: "11px 14px",
            fontSize: "13px", fontWeight: 500,
            color: isPulsing ? "#fff" : config.color,
            lineHeight: 1.5,
          }}>
            💡 {config.advice}
          </div>
        </div>
      )}
    </div>
  );
}
