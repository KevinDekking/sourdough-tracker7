import { useState }    from "react";
import { useStarters } from "../context/StarterContext.jsx";
import { formatAbsoluteTime } from "../data/bakeReadiness.js";

const FLOUR_LABEL = { ap:"All-purpose", bread:"Bread flour", whole_wheat:"Whole wheat", rye:"Rye", spelt:"Spelt" };

function formatTS(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString(undefined, { year:"numeric", month:"short", day:"numeric", hour:"2-digit", minute:"2-digit", hour12:true });
}
function fmtMin(m) {
  if (m == null) return "—";
  const h = Math.floor(m/60), min = m%60;
  return h === 0 ? `${min}m` : min === 0 ? `${h}h` : `${h}h ${min}m`;
}

function FeedCard({ feed, onEditFeed, onEditObs, onLogObs }) {
  const [open, setOpen] = useState(false);
  const obs  = feed.observation ?? null;
  const hyd  = feed.flourG > 0 ? Math.round((feed.waterG   / feed.flourG) * 100) : null;
  const inoc = feed.flourG > 0 ? Math.round((feed.starterG / feed.flourG) * 100) : null;

  return (
    <div style={{ background: "var(--c-surface)", border: "1px solid var(--c-border)", borderRadius: "var(--r-lg)", overflow: "hidden", marginBottom: "8px", boxShadow: "var(--shadow-sm)" }}>
      <div onClick={() => setOpen(o => !o)} style={{ padding: "13px 16px", cursor: "pointer", display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "1rem" }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "var(--font-serif)", fontSize: "14px", fontWeight: 600, marginBottom: "3px", color: "var(--c-ink)" }}>
            {formatTS(feed.timestamp)}
          </div>
          <div style={{ fontSize: "12px", color: "var(--c-ink3)", lineHeight: 1.4 }}>
            {feed.starterG}g starter · {feed.flourG}g {FLOUR_LABEL[feed.flourType] ?? feed.flourType} · {feed.waterG}g water
            {hyd  !== null && ` · ${hyd}% hyd`}
            {inoc !== null && ` · ${inoc}% inoc`}
            {" · "}{feed.temperature}°C
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "7px", flexShrink: 0 }}>
          {obs && <span style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase", color: "var(--c-success)", background: "rgba(74,124,31,0.10)", padding: "2px 8px", borderRadius: "20px" }}>observed</span>}
          <span style={{ fontSize: "12px", color: "var(--c-ink3)" }}>{open ? "▲" : "▼"}</span>
        </div>
      </div>

      {open && (
        <div style={{ borderTop: "0.5px solid var(--c-border)", padding: "13px 16px", animation: "fadeSlideIn 0.18s ease" }}>
          {feed.prediction && (
            <div style={{ marginBottom: "12px", background: "var(--c-surface2)", borderRadius: "var(--r-sm)", padding: "10px 12px" }}>
              <div style={{ fontSize: "11px", fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase", color: "var(--c-ink3)", marginBottom: "6px" }}>Prediction at feed time</div>
              <div style={{ display: "flex", gap: "1rem", fontSize: "12px", color: "var(--c-ink2)", flexWrap: "wrap" }}>
                <span>Rise: {fmtMin(feed.prediction.riseMinutes)}</span>
                <span>Peak: {fmtMin(feed.prediction.peakMinutes)}</span>
                <span>Next feed: {fmtMin(feed.prediction.feedMinutes)}</span>
                <span style={{ textTransform: "capitalize" }}>Confidence: {feed.prediction.confidence}</span>
              </div>
            </div>
          )}

          {obs ? (
            <div style={{ marginBottom: "12px" }}>
              <div style={{ fontSize: "11px", fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase", color: "var(--c-ink3)", marginBottom: "6px" }}>
                Observation · {formatTS(obs.timestamp)}
              </div>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", fontSize: "12px", color: "var(--c-ink2)", marginBottom: "6px" }}>
                {obs.risePercent > 0 && <span>Rise: {obs.risePercent}%</span>}
                <span>Smell: {obs.smell}</span>
                <span>Texture: {obs.texture}</span>
                <span>Bubbles: {obs.bubbles}</span>
                {obs.actualPeakMinutes != null && (
                  <span style={{ color: "var(--c-success)", fontWeight: 500 }}>
                    Actual peak: {fmtMin(obs.actualPeakMinutes)}
                    {feed.prediction && <span style={{ color: "var(--c-ink3)", fontWeight: 400 }}> (predicted: {fmtMin(feed.prediction.peakMinutes)})</span>}
                  </span>
                )}
              </div>
              {obs.notes && <div style={{ fontSize: "12px", color: "var(--c-ink3)", fontStyle: "italic" }}>"{obs.notes}"</div>}
            </div>
          ) : (
            <div style={{ fontSize: "12px", color: "var(--c-ink3)", marginBottom: "12px" }}>No observation logged.</div>
          )}

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <button style={{ fontSize: "12px", padding: "5px 12px" }} onClick={() => onEditFeed(feed.id)}>Edit feed</button>
            {obs
              ? <button style={{ fontSize: "12px", padding: "5px 12px" }} onClick={() => onEditObs(feed.id)}>Edit observation</button>
              : <button style={{ fontSize: "12px", padding: "5px 12px" }} onClick={() => onLogObs(feed.id)}>Log observation</button>
            }
          </div>
        </div>
      )}
    </div>
  );
}

export default function History({ starterId, navigate }) {
  const { starters } = useStarters();
  const [filter, setFilter] = useState("all");
  const starter = starters[starterId] ?? null;

  if (!starter) return (
    <div style={{ padding: "2rem", textAlign: "center", color: "var(--c-ink3)" }}>
      Starter not found.
      <br /><button style={{ marginTop: "1rem" }} onClick={() => navigate("starterList")}>Go to starters</button>
    </div>
  );

  const sorted   = [...(starter.feeds ?? [])].sort((a,b) => new Date(b.timestamp) - new Date(a.timestamp));
  const filtered = filter === "unobserved" ? sorted.filter(f => !f.observation) : sorted;
  const obsCount = sorted.filter(f =>  f.observation).length;
  const unobsCount = sorted.filter(f => !f.observation).length;

  return (
    <div style={{ padding: "1.5rem", maxWidth: "480px", margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.5rem" }}>
        <button style={{ fontSize: "13px" }} onClick={() => navigate("dashboard", { starterId })}>← Back</button>
        <div>
          <h1 style={{ fontFamily: "var(--font-serif)", fontSize: "22px", fontWeight: 600, margin: 0 }}>History</h1>
          <div style={{ fontSize: "12px", color: "var(--c-ink3)", marginTop: "1px" }}>{starter.name}</div>
        </div>
      </div>

      <div style={{ background: "var(--c-surface2)", borderRadius: "var(--r-md)", padding: "10px 14px", marginBottom: "1rem", fontSize: "13px", color: "var(--c-ink2)", display: "flex", gap: "1rem", flexWrap: "wrap" }}>
        <span>{sorted.length} feed{sorted.length !== 1 ? "s" : ""}</span>
        <span>·</span>
        <span>{obsCount} observed</span>
        <span>·</span>
        <span>{starter.model.observationCount ?? 0} corrections learned</span>
      </div>

      {sorted.length > 0 && (
        <div style={{ display: "flex", gap: "6px", marginBottom: "1rem" }}>
          {[{ key:"all", label:`All (${sorted.length})` }, { key:"unobserved", label:`Unobserved (${unobsCount})` }].map(({ key, label }) => (
            <button key={key} onClick={() => setFilter(key)} style={{
              fontSize: "12px", padding: "4px 12px", borderRadius: "20px",
              border:     filter === key ? "2px solid var(--c-gold)"      : "1px solid var(--c-border2)",
              background: filter === key ? "var(--c-gold-light)"          : "var(--c-surface)",
              color:      filter === key ? "var(--c-gold-dark)"           : "var(--c-ink3)",
              fontWeight: filter === key ? 600 : 400,
            }}>{label}</button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "3rem 1rem", fontSize: "14px", color: "var(--c-ink3)" }}>
          {sorted.length === 0 ? "No feeds logged yet." : "No feeds match this filter."}
        </div>
      ) : filtered.map(feed => (
        <FeedCard
          key={feed.id} feed={feed}
          onEditFeed={fid => navigate("editFeed",        { starterId, feedId: fid })}
          onEditObs={fid  => navigate("editObservation", { starterId, feedId: fid, obsId: "current" })}
          onLogObs={fid   => navigate("newObservation",  { starterId, feedId: fid })}
        />
      ))}
    </div>
  );
}
