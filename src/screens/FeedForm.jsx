import { useState, useEffect } from "react";
import { useStarters }         from "../context/StarterContext.jsx";

const FLOUR_TYPES = ["ap","bread","whole_wheat","rye","spelt"];
const FLOUR_LABEL = { ap:"All-purpose", bread:"Bread flour", whole_wheat:"Whole wheat", rye:"Rye", spelt:"Spelt" };

function toDateTimeLocal(iso) {
  const d = new Date(iso), p = n => String(n).padStart(2,"0");
  return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}
function fromDateTimeLocal(v) {
  const [dp,tp] = v.split("T");
  const [Y,M,D] = dp.split("-").map(Number);
  const [h,m]   = tp.split(":").map(Number);
  return new Date(Y,M-1,D,h,m).toISOString();
}
function generateId() { return `feed_${Date.now()}_${Math.random().toString(36).slice(2,7)}`; }

function Field({ label, error, children }) {
  return (
    <div style={{ marginBottom: "1.1rem" }}>
      <label style={{ display: "block", fontSize: "12px", fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase", color: "var(--c-ink3)", marginBottom: "6px" }}>
        {label}
      </label>
      {children}
      {error && <div style={{ fontSize: "12px", color: "var(--c-danger)", marginTop: "4px" }}>{error}</div>}
    </div>
  );
}

export default function FeedForm({ starterId, feedId, navigate }) {
  const { starters, saveFeed, removeFeed } = useStarters();
  const [form, setForm]     = useState({ timestamp: toDateTimeLocal(new Date().toISOString()), starterG:"", flourG:"", waterG:"", flourType:"ap", temperature:"" });
  const [errors, setErrors] = useState({});

  const isEdit  = feedId !== null && feedId !== undefined;
  const starter = starters[starterId] ?? null;

  useEffect(() => {
    if (!isEdit || !starter) {
      setForm({ timestamp: toDateTimeLocal(new Date().toISOString()), starterG:"", flourG:"", waterG:"", flourType:"ap", temperature:"" });
      return;
    }
    const feed = starter.feeds.find(f => f.id === feedId);
    if (!feed) return;
    setForm({ timestamp: toDateTimeLocal(feed.timestamp), starterG: String(feed.starterG), flourG: String(feed.flourG), waterG: String(feed.waterG), flourType: feed.flourType, temperature: String(feed.temperature) });
  }, [starterId, feedId, isEdit]);

  function set(field, val) {
    setForm(p => ({ ...p, [field]: val }));
    setErrors(p => ({ ...p, [field]: null }));
  }

  function validate() {
    const e = {};
    if (!form.timestamp)                                                   e.timestamp   = "Required";
    if (!form.starterG || isNaN(+form.starterG) || +form.starterG <= 0)   e.starterG    = "Enter a positive number";
    if (!form.flourG   || isNaN(+form.flourG)   || +form.flourG   <= 0)   e.flourG      = "Enter a positive number";
    if (!form.waterG   || isNaN(+form.waterG)   || +form.waterG   <= 0)   e.waterG      = "Enter a positive number";
    if (!form.temperature || isNaN(+form.temperature))                     e.temperature = "Enter a temperature";
    return e;
  }

  function handleSave() {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    saveFeed(starterId, { id: isEdit ? feedId : generateId(), starterG: +form.starterG, flourG: +form.flourG, waterG: +form.waterG, flourType: form.flourType, temperature: +form.temperature, timestamp: fromDateTimeLocal(form.timestamp) });
    navigate("dashboard", { starterId });
  }

  function handleDelete() {
    if (!isEdit || !window.confirm("Delete this feed? Cannot be undone.")) return;
    removeFeed(starterId, feedId);
    navigate("dashboard", { starterId });
  }

  const fG = +form.flourG, wG = +form.waterG, sG = +form.starterG;
  const hydration = fG > 0 && wG > 0 ? Math.round((wG / fG) * 100) : null;
  const inoc      = fG > 0 && sG > 0 ? Math.round((sG / fG) * 100) : null;

  return (
    <div style={{ padding: "1.5rem", maxWidth: "480px", margin: "0 auto" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.75rem" }}>
        <button style={{ fontSize: "13px" }} onClick={() => navigate("dashboard", { starterId })}>← Back</button>
        <div>
          <h1 style={{ fontFamily: "var(--font-serif)", fontSize: "22px", fontWeight: 600, margin: 0 }}>
            {isEdit ? "Edit feed" : "Log feed"}
          </h1>
          {starter && <div style={{ fontSize: "12px", color: "var(--c-ink3)", marginTop: "1px" }}>{starter.name}</div>}
        </div>
      </div>

      <Field label="Date and time" error={errors.timestamp}>
        <input type="datetime-local" value={form.timestamp} onChange={e => set("timestamp", e.target.value)} />
      </Field>

      <Field label="Flour type" error={errors.flourType}>
        <select value={form.flourType} onChange={e => set("flourType", e.target.value)}>
          {FLOUR_TYPES.map(f => <option key={f} value={f}>{FLOUR_LABEL[f]}</option>)}
        </select>
      </Field>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))", gap: "10px" }}>
        <Field label="Starter (g)" error={errors.starterG}>
          <input type="number" min="0" step="1" placeholder="50"  value={form.starterG}    onChange={e => set("starterG",    e.target.value)} />
        </Field>
        <Field label="Flour (g)" error={errors.flourG}>
          <input type="number" min="0" step="1" placeholder="100" value={form.flourG}      onChange={e => set("flourG",      e.target.value)} />
        </Field>
        <Field label="Water (g)" error={errors.waterG}>
          <input type="number" min="0" step="1" placeholder="100" value={form.waterG}      onChange={e => set("waterG",      e.target.value)} />
        </Field>
      </div>

      {(hydration !== null || inoc !== null) && (
        <div style={{ display: "flex", gap: "1rem", fontSize: "13px", color: "var(--c-gold-dark)", marginBottom: "1rem", fontWeight: 500, background: "var(--c-gold-light)", padding: "8px 12px", borderRadius: "var(--r-sm)" }}>
          {hydration !== null && <span>💧 Hydration: {hydration}%</span>}
          {inoc      !== null && <span>🌱 Inoculation: {inoc}%</span>}
        </div>
      )}

      <Field label="Temperature (°C)" error={errors.temperature}>
        <input type="number" step="0.5" placeholder="24" value={form.temperature} onChange={e => set("temperature", e.target.value)} style={{ width: "180px" }} />
      </Field>

      <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "1.75rem" }}>
        <button onClick={handleSave} style={{ width: "100%", padding: "14px", fontSize: "15px", fontWeight: 700, background: "linear-gradient(135deg, var(--c-gold), var(--c-amber))", color: "#fff", border: "none", borderRadius: "var(--r-md)", boxShadow: "0 2px 14px rgba(193,127,36,0.28)", cursor: "pointer" }}>
          {isEdit ? "Save changes" : "Log feed"}
        </button>
        <button onClick={() => navigate("dashboard", { starterId })} style={{ width: "100%", padding: "10px", fontSize: "13px", color: "var(--c-ink3)" }}>
          Cancel
        </button>
        {isEdit && (
          <button onClick={handleDelete} style={{ width: "100%", padding: "10px", fontSize: "13px", color: "var(--c-danger)", background: "transparent", border: "none", boxShadow: "none" }}>
            Delete feed
          </button>
        )}
      </div>
    </div>
  );
}
