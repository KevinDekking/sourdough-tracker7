import { useState, useEffect, useRef } from "react";
import { useStarters }                 from "../context/StarterContext.jsx";

const SMELL_OPTIONS   = ["neutral", "yeasty", "acidic", "alcoholic", "funky"];
const TEXTURE_OPTIONS = ["smooth", "bubbly", "stringy", "dense"];
const BUBBLE_LEVELS   = ["none", "few", "moderate", "vigorous"];
const BUBBLE_COUNTS   = { none: 0, few: 3, moderate: 8, vigorous: 16 };
const BUBBLE_LABELS   = {
  none:     "No bubbles visible",
  few:      "A few small bubbles",
  moderate: "Active and bubbly",
  vigorous: "Very active — lots of bubbles",
};

function toDateTimeLocal(iso) {
  const d = new Date(iso), p = n => String(n).padStart(2,"0");
  return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}
function fromDateTimeLocal(v) {
  const [dp, tp] = v.split("T");
  const [Y,M,D]  = dp.split("-").map(Number);
  const [h,m]    = tp.split(":").map(Number);
  return new Date(Y, M-1, D, h, m).toISOString();
}

function Field({ label, hint, error, children }) {
  return (
    <div style={{ marginBottom: "1.1rem" }}>
      <label style={{ display: "block", fontSize: "12px", fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase", color: "var(--c-ink3)", marginBottom: "6px" }}>
        {label}{hint && <span style={{ fontWeight: 400, textTransform: "none", letterSpacing: 0, marginLeft: "6px", opacity: 0.75 }}>{hint}</span>}
      </label>
      {children}
      {error && <div style={{ fontSize: "12px", color: "var(--c-danger)", marginTop: "4px" }}>{error}</div>}
    </div>
  );
}

function OptionPicker({ options, value, onChange, labelMap }) {
  return (
    <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
      {options.map(opt => (
        <button key={opt} onClick={() => onChange(opt)} style={{
          padding: "6px 13px", fontSize: "13px", borderRadius: "20px",
          border:      value === opt ? `2px solid var(--c-gold)` : "1px solid var(--c-border2)",
          background:  value === opt ? "var(--c-gold-light)"     : "var(--c-surface)",
          color:       value === opt ? "var(--c-gold-dark)"      : "var(--c-ink2)",
          fontWeight:  value === opt ? 600 : 400,
          transition:  "all 0.15s ease",
        }}>
          {labelMap ? labelMap[opt] || opt : opt}
        </button>
      ))}
    </div>
  );
}

// Interactive bubble canvas
function BubbleCanvas({ value, onChange }) {
  const canvasRef = useRef(null);
  const stateRef  = useRef({ bubbles: [], frameId: null, tick: 0 });
  const valueRef  = useRef(value);
  valueRef.current = value;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    const state = stateRef.current;
    const targetCount = BUBBLE_COUNTS[value];

    // Init bubbles
    if (state.bubbles.length === 0) {
      for (let i = 0; i < 20; i++) {
        state.bubbles.push(newBubble(W, H));
      }
    }

    function newBubble(w, h) {
      return {
        x: 20 + Math.random() * (w - 40),
        y: h + Math.random() * 20,
        r: 4 + Math.random() * 12,
        speedY: 0.4 + Math.random() * 0.8,
        wobble: Math.random() * Math.PI * 2,
        wobbleAmp: 0.3 + Math.random() * 0.6,
        opacity: 0,
        targetOp: 0.5 + Math.random() * 0.4,
        active: false,
        clicked: false,
        clickPulse: 0,
      };
    }

    function tick() {
      state.tick++;
      ctx.clearRect(0, 0, W, H);

      // Background
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#f0faf6");
      bg.addColorStop(1, "#d8ede6");
      ctx.fillStyle = bg;
      ctx.roundRect(0, 0, W, H, 12);
      ctx.fill();

      // Label
      ctx.font = "500 12px 'DM Sans', sans-serif";
      ctx.fillStyle = "rgba(90,50,20,0.5)";
      ctx.textAlign = "center";
      ctx.fillText("Tap the bubbles — tap more for higher activity", W / 2, H - 10);

      const count = BUBBLE_COUNTS[valueRef.current];

      state.bubbles.forEach((b, i) => {
        b.active = i < count;
        b.wobble += 0.02;

        if (b.active) {
          b.y -= b.speedY;
          b.x += Math.sin(b.wobble) * b.wobbleAmp;
          b.opacity = Math.min(b.targetOp, b.opacity + 0.02);
          if (b.y + b.r < 0) {
            b.y = H + b.r;
            b.x = 20 + Math.random() * (W - 40);
            b.opacity = 0;
          }
        } else {
          b.opacity = Math.max(0, b.opacity - 0.04);
        }

        if (b.opacity < 0.02) return;

        if (b.clickPulse > 0) {
          b.clickPulse -= 0.06;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r + b.clickPulse * 12, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(193,127,36,${b.clickPulse * 0.5})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        // Bubble
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(130, 200, 175, ${b.opacity * 0.55})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(80, 170, 140, ${b.opacity * 0.75})`;
        ctx.lineWidth = 1;
        ctx.stroke();

        // Highlight
        ctx.beginPath();
        ctx.arc(b.x - b.r * 0.28, b.y - b.r * 0.28, b.r * 0.35, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${b.opacity * 0.65})`;
        ctx.fill();
      });

      state.frameId = requestAnimationFrame(tick);
    }

    state.frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(state.frameId);
  }, []);

  // Update value ref when prop changes (no restart)
  useEffect(() => { valueRef.current = value; }, [value]);

  function handleClick(e) {
    const canvas = canvasRef.current;
    const rect   = canvas.getBoundingClientRect();
    const cx     = (e.clientX - rect.left) * (canvas.width  / rect.width);
    const cy     = (e.clientY - rect.top)  * (canvas.height / rect.height);
    const state  = stateRef.current;

    // Check if clicked on a bubble
    let hit = false;
    for (const b of state.bubbles) {
      if (!b.active || b.opacity < 0.1) continue;
      const dist = Math.hypot(cx - b.x, cy - b.y);
      if (dist < b.r + 6) {
        b.clickPulse = 1;
        hit = true;
        break;
      }
    }

    // Cycle level on click
    const levels  = BUBBLE_LEVELS;
    const current = levels.indexOf(value);
    const next    = (current + 1) % levels.length;
    onChange(levels[next]);
  }

  return (
    <div>
      <canvas
        ref={canvasRef}
        width={340}
        height={160}
        onClick={handleClick}
        style={{ display: "block", width: "100%", borderRadius: "12px", cursor: "pointer", touchAction: "manipulation" }}
      />
      <div style={{ marginTop: "8px", display: "flex", gap: "6px", justifyContent: "center" }}>
        {BUBBLE_LEVELS.map(lvl => (
          <button
            key={lvl}
            onClick={() => onChange(lvl)}
            style={{
              fontSize: "12px", padding: "4px 10px", borderRadius: "16px",
              border:     value === lvl ? "2px solid var(--c-gold)" : "1px solid var(--c-border2)",
              background: value === lvl ? "var(--c-gold-light)"     : "var(--c-surface)",
              color:      value === lvl ? "var(--c-gold-dark)"      : "var(--c-ink3)",
              fontWeight: value === lvl ? 600 : 400,
            }}
          >
            {lvl}
          </button>
        ))}
      </div>
      <div style={{ textAlign: "center", fontSize: "12px", color: "var(--c-ink3)", marginTop: "6px", fontStyle: "italic" }}>
        {BUBBLE_LABELS[value]}
      </div>
    </div>
  );
}

export default function ObservationForm({ starterId, feedId, obsId, navigate }) {
  const { starters, saveObservation } = useStarters();
  const [form, setForm] = useState({
    timestamp: toDateTimeLocal(new Date().toISOString()),
    risePercent: "", smell: "neutral", texture: "smooth",
    bubbles: "none", notes: "", actualPeakMinutes: "",
  });
  const [errors, setErrors] = useState({});

  const isEdit  = obsId !== null && obsId !== undefined;
  const starter = starters[starterId] ?? null;
  const feed    = starter?.feeds?.find(f => f.id === feedId) ?? null;

  useEffect(() => {
    if (!feed) return;
    if (isEdit && feed.observation) {
      const o = feed.observation;
      setForm({
        timestamp: toDateTimeLocal(o.timestamp),
        risePercent: String(o.risePercent ?? ""),
        smell: o.smell ?? "neutral", texture: o.texture ?? "smooth",
        bubbles: o.bubbles ?? "none", notes: o.notes ?? "",
        actualPeakMinutes: o.actualPeakMinutes != null ? String(o.actualPeakMinutes) : "",
      });
    }
  }, [feedId, isEdit]);

  function set(field, val) {
    setForm(p => ({ ...p, [field]: val }));
    setErrors(p => ({ ...p, [field]: null }));
  }

  function validate() {
    const e = {};
    if (!form.timestamp) e.timestamp = "Required";
    if (form.risePercent !== "" && (isNaN(+form.risePercent) || +form.risePercent < 0 || +form.risePercent > 1000))
      e.risePercent = "Enter 0–1000";
    if (form.actualPeakMinutes !== "" && (isNaN(+form.actualPeakMinutes) || +form.actualPeakMinutes <= 0))
      e.actualPeakMinutes = "Enter a positive number";
    return e;
  }

  function handleSave() {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    saveObservation(starterId, feedId, {
      timestamp:         fromDateTimeLocal(form.timestamp),
      risePercent:       form.risePercent !== "" ? +form.risePercent : 0,
      smell:             form.smell,
      texture:           form.texture,
      bubbles:           form.bubbles,
      notes:             form.notes.trim(),
      actualPeakMinutes: form.actualPeakMinutes !== "" ? +form.actualPeakMinutes : null,
    });
    navigate("dashboard", { starterId });
  }

  const predicted = feed?.prediction?.peakMinutes ?? null;

  return (
    <div style={{ padding: "1.5rem", maxWidth: "480px", margin: "0 auto" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.75rem" }}>
        <button style={{ fontSize: "13px" }} onClick={() => navigate("dashboard", { starterId })}>← Back</button>
        <div>
          <h1 style={{ fontFamily: "var(--font-serif)", fontSize: "22px", fontWeight: 600, margin: 0 }}>
            {isEdit ? "Edit observation" : "Log observation"}
          </h1>
        </div>
      </div>

      {feed && (
        <div style={{ background: "var(--c-surface2)", borderRadius: "var(--r-md)", padding: "10px 14px", marginBottom: "1.25rem", fontSize: "13px", color: "var(--c-ink2)" }}>
          {feed.flourG}g {feed.flourType.replace("_"," ")} · {feed.waterG}g water · {feed.temperature}°C
          {predicted && <span style={{ marginLeft: "8px", color: "var(--c-gold-dark)" }}>· Predicted peak: {predicted}m</span>}
        </div>
      )}

      <Field label="Observed at" error={errors.timestamp}>
        <input type="datetime-local" value={form.timestamp} onChange={e => set("timestamp", e.target.value)} />
      </Field>

      <Field label="Rise %" hint="how much has it grown?" error={errors.risePercent}>
        <input type="number" min="0" max="1000" step="5" placeholder="e.g. 75" value={form.risePercent}
          onChange={e => set("risePercent", e.target.value)} style={{ width: "150px" }} />
      </Field>

      <Field label="Smell" error={errors.smell}>
        <OptionPicker options={SMELL_OPTIONS} value={form.smell} onChange={v => set("smell", v)} />
      </Field>

      <Field label="Texture" error={errors.texture}>
        <OptionPicker options={TEXTURE_OPTIONS} value={form.texture} onChange={v => set("texture", v)} />
      </Field>

      <Field label="Bubble activity" hint="tap the canvas or select below">
        <BubbleCanvas value={form.bubbles} onChange={v => set("bubbles", v)} />
      </Field>

      <Field label="Notes">
        <textarea rows={3} placeholder="Any observations about your starter…" value={form.notes}
          onChange={e => set("notes", e.target.value)}
          style={{ resize: "vertical", fontFamily: "var(--font-sans)" }} />
      </Field>

      <Field label="Actual peak time" hint="minutes after feeding — improves future predictions" error={errors.actualPeakMinutes}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <input type="number" min="0" step="5" placeholder="e.g. 420" value={form.actualPeakMinutes}
            onChange={e => set("actualPeakMinutes", e.target.value)} style={{ width: "150px" }} />
          {predicted && form.actualPeakMinutes !== "" && !isNaN(+form.actualPeakMinutes) && (
            <span style={{ fontSize: "12px", color: "var(--c-ink3)" }}>
              {+form.actualPeakMinutes < predicted ? "⚡ faster" : "🐢 slower"} than predicted ({predicted}m)
            </span>
          )}
        </div>
      </Field>

      <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "1.75rem" }}>
        <button className="btn-primary" style={{ width: "100%", padding: "13px", fontSize: "15px", background: "linear-gradient(135deg, var(--c-gold), var(--c-amber))", color: "#fff", border: "none", fontWeight: 600 }} onClick={handleSave}>
          {isEdit ? "Save changes" : "Save observation"}
        </button>
        <button style={{ width: "100%", padding: "10px", fontSize: "13px", color: "var(--c-ink3)" }} onClick={() => navigate("dashboard", { starterId })}>
          Cancel
        </button>
      </div>
    </div>
  );
}
