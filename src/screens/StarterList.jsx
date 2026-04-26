import { useState }    from "react";
import { useStarters } from "../context/StarterContext.jsx";
import { BreadLoaf, Banneton, DutchOven, BreadLame, ScaleIcon } from "../components/BakeryIllustrations.jsx";

const personalities = ["fast", "normal", "slow"];
const PERSONALITY_DESC = {
  fast:   "Peaks quickly — high activity, shorter cycles",
  normal: "Balanced rise and fall — the classic sourdough rhythm",
  slow:   "Long, slow fermentation — complex flavour, more sour",
};
const PERSONALITY_EMOJI = { fast: "⚡", normal: "🌾", slow: "🌙" };

function NewStarterForm({ onSave, onCancel }) {
  const [name, setName]               = useState("");
  const [personality, setPersonality] = useState("normal");
  const [error, setError]             = useState(null);

  function handleSubmit() {
    if (!name.trim()) { setError("Give your starter a name"); return; }
    onSave({ name: name.trim(), personality });
  }

  return (
    <div style={{ animation: "fadeSlideIn 0.22s ease" }}>
      <div style={{ background: "var(--c-surface)", border: "1px solid var(--c-border2)", borderRadius: "var(--r-lg)", padding: "1.5rem", marginBottom: "1rem", boxShadow: "var(--shadow-md)" }}>
        <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "20px", fontWeight: 600, marginBottom: "1.25rem", color: "var(--c-ink)" }}>
          Name your starter
        </h2>

        <div style={{ marginBottom: "1.1rem" }}>
          <label style={{ display: "block", fontSize: "12px", fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase", color: "var(--c-ink3)", marginBottom: "6px" }}>
            Name
          </label>
          <input
            type="text" autoFocus
            placeholder="e.g. Rye Rita, Old Faithful, The Beast…"
            value={name}
            onChange={e => { setName(e.target.value); setError(null); }}
          />
          {error && <div style={{ fontSize: "12px", color: "var(--c-danger)", marginTop: "4px" }}>{error}</div>}
        </div>

        <div style={{ marginBottom: "1.25rem" }}>
          <label style={{ display: "block", fontSize: "12px", fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase", color: "var(--c-ink3)", marginBottom: "8px" }}>
            Personality
          </label>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {personalities.map(p => (
              <label key={p} onClick={() => setPersonality(p)} style={{
                display: "flex", alignItems: "flex-start", gap: "12px",
                padding: "12px 14px", borderRadius: "var(--r-md)", cursor: "pointer",
                border:      personality === p ? "2px solid var(--c-gold)" : "1px solid var(--c-border2)",
                background:  personality === p ? "var(--c-gold-light)"     : "var(--c-surface2)",
                transition:  "all 0.15s ease",
              }}>
                <input type="radio" name="personality" value={p} checked={personality === p} onChange={() => setPersonality(p)} style={{ marginTop: "2px", accentColor: "var(--c-gold)" }} />
                <div>
                  <div style={{ fontSize: "14px", fontWeight: 600, color: "var(--c-ink)", marginBottom: "1px" }}>
                    {PERSONALITY_EMOJI[p]} {p.charAt(0).toUpperCase() + p.slice(1)}
                  </div>
                  <div style={{ fontSize: "12px", color: "var(--c-ink3)", lineHeight: 1.4 }}>{PERSONALITY_DESC[p]}</div>
                </div>
              </label>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", gap: "8px" }}>
          <button onClick={handleSubmit} style={{ flex: 1, padding: "12px", fontSize: "15px", fontWeight: 600, background: "linear-gradient(135deg, var(--c-gold), var(--c-amber))", color: "#fff", border: "none", borderRadius: "var(--r-md)", boxShadow: "0 2px 12px rgba(193,127,36,0.30)" }}>
            Create starter
          </button>
          <button onClick={onCancel} style={{ padding: "12px 18px", fontSize: "13px", color: "var(--c-ink3)" }}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

function StarterCard({ starter, isActive, onSelect, onDelete }) {
  const [confirmDel, setConfirmDel] = useState(false);
  const feedCount = starter.feeds?.length ?? 0;
  const lastFed   = starter.feeds?.length
    ? new Date(starter.feeds.reduce((l, f) => new Date(f.timestamp) > new Date(l.timestamp) ? f : l, starter.feeds[0]).timestamp)
    : null;

  return (
    <div style={{
      background:   "var(--c-surface)",
      border:       isActive ? "2px solid var(--c-gold)" : "1px solid var(--c-border2)",
      borderRadius: "var(--r-lg)",
      padding:      "1rem 1.25rem",
      boxShadow:    isActive ? "0 4px 20px rgba(193,127,36,0.15)" : "var(--shadow-sm)",
      transition:   "all 0.18s ease",
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "3px" }}>
            <span style={{ fontFamily: "var(--font-serif)", fontSize: "17px", fontWeight: 600, color: "var(--c-ink)" }}>
              {starter.name}
            </span>
            {isActive && (
              <span style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--c-gold-dark)", background: "var(--c-gold-light)", padding: "2px 8px", borderRadius: "20px", border: "1px solid rgba(193,127,36,0.25)" }}>
                Active
              </span>
            )}
          </div>
          <div style={{ fontSize: "12px", color: "var(--c-ink3)" }}>
            {PERSONALITY_EMOJI[starter.personality]} {starter.personality} · {feedCount} feed{feedCount !== 1 ? "s" : ""}
            {lastFed && <span> · Last fed {lastFed.toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>}
          </div>
        </div>
        <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
          <button style={{ fontSize: "13px", padding: "6px 14px", fontWeight: 500 }} onClick={() => onSelect(starter.id)}>
            {isActive ? "Open" : "Select"}
          </button>
          <button onClick={() => setConfirmDel(true)} style={{ fontSize: "13px", padding: "6px 10px", color: "var(--c-danger)", background: "transparent", border: "none", boxShadow: "none" }}>
            ✕
          </button>
        </div>
      </div>

      {confirmDel && (
        <div style={{ marginTop: "10px", paddingTop: "10px", borderTop: "0.5px solid var(--c-border)", fontSize: "13px", animation: "fadeSlideIn 0.18s ease" }}>
          <span style={{ color: "var(--c-ink2)", marginRight: "12px" }}>Delete {starter.name}? Cannot be undone.</span>
          <button onClick={() => onDelete(starter.id)} style={{ fontSize: "13px", color: "var(--c-danger)", marginRight: "8px", background: "transparent", border: "none", boxShadow: "none", padding: "2px 0" }}>Yes, delete</button>
          <button onClick={() => setConfirmDel(false)} style={{ fontSize: "13px", background: "transparent", border: "none", boxShadow: "none", padding: "2px 0" }}>Cancel</button>
        </div>
      )}
    </div>
  );
}

// Empty onboarding state
function Onboarding({ onNew }) {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", padding: "0" }}>
      {/* Hero */}
      <div style={{
        background: "linear-gradient(160deg, #1e1007 0%, #3a1e08 50%, #5c3010 100%)",
        padding: "3rem 2rem 2.5rem",
        position: "relative",
        overflow: "hidden",
      }}>
        {/* Subtle grain */}
        <div style={{ position: "absolute", inset: 0, backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)' opacity='0.06'/%3E%3C/svg%3E\")", opacity: 0.5, pointerEvents: "none" }} />

        {/* Floating illustrations */}
        <div style={{ position: "absolute", top: "20px", right: "20px", animation: "floatUp 4s ease-in-out infinite", opacity: 0.35 }}>
          <BreadLoaf size={70} />
        </div>
        <div style={{ position: "absolute", bottom: "10px", right: "60px", animation: "floatUp 5s ease-in-out infinite 1.5s", opacity: 0.25 }}>
          <Banneton size={50} />
        </div>

        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ fontSize: "11px", fontWeight: 600, letterSpacing: "0.15em", textTransform: "uppercase", color: "rgba(193,127,36,0.8)", marginBottom: "10px" }}>
            Sourdough starter tracker
          </div>
          <h1 style={{ fontFamily: "var(--font-serif)", fontSize: "38px", fontWeight: 700, color: "#fff", lineHeight: 1.1, marginBottom: "10px", letterSpacing: "-0.01em" }}>
            The Dough<br />Watch
          </h1>
          <p style={{ fontFamily: "var(--font-serif)", fontSize: "16px", fontStyle: "italic", color: "rgba(245,230,200,0.75)", lineHeight: 1.5 }}>
            Your starter, perfected.
          </p>
        </div>
      </div>

      {/* Tools strip */}
      <div style={{ background: "var(--c-bg2)", borderBottom: "1px solid var(--c-border)", padding: "1.25rem 2rem", display: "flex", gap: "1.5rem", alignItems: "center", justifyContent: "center" }}>
        <BreadLame size={44} style={{ opacity: 0.7 }} />
        <DutchOven size={44} style={{ opacity: 0.7 }} />
        <ScaleIcon size={44} style={{ opacity: 0.7 }} />
        <Banneton  size={44} style={{ opacity: 0.7 }} />
      </div>

      {/* Body */}
      <div style={{ flex: 1, padding: "2rem 1.5rem" }}>
        <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "24px", fontWeight: 600, marginBottom: "0.75rem", color: "var(--c-ink)" }}>
          Know exactly when to bake.
        </h2>
        <p style={{ fontSize: "15px", color: "var(--c-ink2)", lineHeight: 1.65, marginBottom: "1.5rem" }}>
          The Dough Watch tracks your sourdough starter and tells you precisely when it's at peak activity — so you always bake with a starter that's ready.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "2rem" }}>
          {[
            { emoji: "⏱️", text: "Live predictions — rise time, peak time, feed time" },
            { emoji: "🔥", text: "Bake window alerts — know the perfect moment" },
            { emoji: "🧠", text: "Learning model — predictions improve with every bake" },
            { emoji: "📓", text: "Feed & observation log — full history per starter" },
          ].map(({ emoji, text }) => (
            <div key={text} style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
              <span style={{ fontSize: "18px", marginTop: "1px" }}>{emoji}</span>
              <span style={{ fontSize: "14px", color: "var(--c-ink2)", lineHeight: 1.5 }}>{text}</span>
            </div>
          ))}
        </div>

        <button
          onClick={onNew}
          style={{
            width: "100%", padding: "16px", fontSize: "16px", fontWeight: 700,
            background: "linear-gradient(135deg, #c17f24 0%, #d4901a 100%)",
            color: "#fff", border: "none", borderRadius: "var(--r-lg)",
            boxShadow: "0 4px 20px rgba(193,127,36,0.38)",
            letterSpacing: "0.02em",
            fontFamily: "var(--font-sans)",
            cursor: "pointer",
            transition: "all 0.18s ease",
          }}
          onMouseEnter={e => e.target.style.transform = "translateY(-2px)"}
          onMouseLeave={e => e.target.style.transform = "translateY(0)"}
        >
          Start with my first starter →
        </button>
        <p style={{ textAlign: "center", fontSize: "12px", color: "var(--c-ink3)", marginTop: "10px" }}>
          Free · Works offline · Your data stays on your device
        </p>
      </div>
    </div>
  );
}

export default function StarterList({ navigate }) {
  const { starters, activeStarterId, addStarter, removeStarter, setActiveStarter } = useStarters();
  const [showForm, setShowForm]   = useState(false);
  const starterList = Object.values(starters).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

  function handleSave({ name, personality }) {
    const starter = addStarter({ name, personality });
    setShowForm(false);
    setActiveStarter(starter.id);
    navigate("dashboard", { starterId: starter.id });
  }

  function handleSelect(id) {
    setActiveStarter(id);
    navigate("dashboard", { starterId: id });
  }

  // No starters yet — show onboarding
  if (starterList.length === 0 && !showForm) {
    return <Onboarding onNew={() => setShowForm(true)} />;
  }

  if (showForm && starterList.length === 0) {
    return (
      <div style={{ padding: "1.5rem" }}>
        <NewStarterForm onSave={handleSave} onCancel={() => setShowForm(false)} />
      </div>
    );
  }

  return (
    <div style={{ padding: "1.5rem", maxWidth: "480px", margin: "0 auto" }}>
      {/* Header */}
      <div style={{ marginBottom: "1.75rem" }}>
        <div style={{ fontSize: "11px", fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--c-gold)", marginBottom: "4px" }}>
          The Dough Watch
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <h1 style={{ fontFamily: "var(--font-serif)", fontSize: "26px", fontWeight: 700, color: "var(--c-ink)", margin: 0 }}>
            My starters
          </h1>
          {!showForm && (
            <button onClick={() => setShowForm(true)} style={{ fontSize: "13px", padding: "7px 14px", fontWeight: 500 }}>
              + New starter
            </button>
          )}
        </div>
      </div>

      {showForm && (
        <NewStarterForm onSave={handleSave} onCancel={() => setShowForm(false)} />
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {starterList.map(starter => (
          <StarterCard
            key={starter.id}
            starter={starter}
            isActive={starter.id === activeStarterId}
            onSelect={handleSelect}
            onDelete={id => removeStarter(id)}
          />
        ))}
      </div>

      {/* Tool illustrations at bottom */}
      <div style={{ marginTop: "2.5rem", display: "flex", gap: "1rem", justifyContent: "center", opacity: 0.3 }}>
        <BreadLoaf size={48} />
        <DutchOven size={48} />
        <Banneton  size={48} />
      </div>
    </div>
  );
}
