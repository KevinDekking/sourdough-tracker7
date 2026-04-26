import { useState } from "react";

const SECTIONS = [
  { id: "symptoms",    label: "Symptoms",    emoji: "🔍" },
  { id: "flour",       label: "Flour types", emoji: "🌾" },
  { id: "water",       label: "Water",       emoji: "💧" },
  { id: "temperature", label: "Temperature", emoji: "🌡️" },
  { id: "ratio",       label: "Feeding ratio", emoji: "⚖️" },
];

const SYMPTOMS = [
  {
    id: "no-bubbles",
    label: "No bubbles yet",
    urgency: "normal",
    cause: "Too cold, too early, or wild yeast needs more time to establish.",
    fix: "Move your starter somewhere warmer (24–26°C). Wait 24 hours before changing anything. Don't overfeed.",
    advice: "Patience is the most important ingredient right now.",
  },
  {
    id: "false-start",
    label: "Lots of bubbles early, then silence",
    urgency: "normal",
    cause: "These are leuconostoc bacteria — a false start that happens with almost every new starter. They die off as acidity rises. The quiet phase that follows is completely normal.",
    fix: "Do nothing. Keep feeding on schedule. This is the moment most people quit — don't.",
    advice: "This silent phase is called the 'ugly phase'. It lasts 2–4 days. Push through it.",
  },
  {
    id: "hooch",
    label: "Dark liquid on top",
    urgency: "watch",
    cause: "This is hooch — alcohol produced by hungry yeast. Your starter needs food.",
    fix: "Pour it off or stir it in. Feed immediately. Consider feeding more often or using a larger flour amount.",
    advice: "Hooch is not dangerous, just a hunger signal. Your starter is fine.",
  },
  {
    id: "acetone",
    label: "Smells like acetone or nail polish",
    urgency: "watch",
    cause: "Too much acetic acid. Starter is overfermented or stored too cold.",
    fix: "Feed with a higher ratio (1:2:2 or 1:5:5). Store warmer. After 2–3 feedings the smell will normalise.",
    advice: "Don't throw it away. This is fixable in a few days.",
  },
  {
    id: "cheese-smell",
    label: "Smells like cheese or vomit",
    urgency: "watch",
    cause: "Butyric acid bacteria. Common in new starters or from unfiltered water or a dirty jar.",
    fix: "Use a clean jar, filtered water, and feed daily. The smell disappears as wild yeast takes over.",
    advice: "Switch to filtered water and a fresh jar — most cases resolve within a week.",
  },
  {
    id: "mold",
    label: "Pink, orange or black streaks / fuzzy spots",
    urgency: "danger",
    cause: "Real mold or harmful bacteria. This is the one situation where discarding is seriously considered.",
    fix: "Surface only — scrape it off and see if the rest looks healthy. Entire starter discoloured — throw it away and start over. Always use clean jars and tools.",
    advice: "When in doubt, start fresh. A new starter takes 10–14 days. It is not worth the risk.",
  },
  {
    id: "not-rising",
    label: "Not rising enough to bake with",
    urgency: "watch",
    cause: "Starter is too young (under 10–14 days), too cold, or weakened by overfeeding without enough time between feeds.",
    fix: "Give more time between feedings so it fully peaks. Move somewhere warmer. Expect at least 10–14 days before it can raise bread.",
    advice: "A starter continues to strengthen for months. Young starters are always weaker than mature ones.",
  },
  {
    id: "too-sour",
    label: "Bread is too sour",
    urgency: "normal",
    cause: "High acidity from long fermentation, cool temperatures, or using the starter too late after peak.",
    fix: "Use your starter closer to or just before peak. Try a higher feeding ratio (1:5:5). Keep it slightly warmer during fermentation.",
    advice: "Cooler temperatures and longer fermentation = more sour. Warmer and shorter = milder.",
  },
];

const FLOUR_TYPES = [
  {
    name: "All-purpose flour",
    emoji: "🍞",
    speed: "Moderate",
    sourness: "Mild",
    best: "Everyday maintenance of a healthy, mature starter.",
    note: "Least nutrients of all options. Works perfectly for an established starter but may be slow for a new one.",
    tip: "If your starter is sluggish, switch to bread flour or add 20% rye for one feeding.",
  },
  {
    name: "Bread flour",
    emoji: "💪",
    speed: "Moderate",
    sourness: "Mild",
    best: "Maintenance, especially in cool kitchens or early starter stages.",
    note: "Higher protein (11.5–13.5%) gives more structure. Little difference from all-purpose for a healthy starter, but can help when things are struggling.",
    tip: "If your kitchen is cold or your starter is young, bread flour is a better choice than all-purpose.",
  },
  {
    name: "Whole wheat flour",
    emoji: "🌿",
    speed: "Fast",
    sourness: "Medium",
    best: "New starters, sluggish starters, or adding a boost.",
    note: "Contains far more wild yeast and bacteria than white flour — the outer bran layer carries the microbes that make a starter work. Accelerates fermentation noticeably.",
    tip: "Adding 20% whole wheat to one feeding can revive a slow starter within 24 hours.",
  },
  {
    name: "Rye flour",
    emoji: "🌾",
    speed: "Fastest",
    sourness: "Complex / earthy",
    best: "Boosting activity, new starters, or bakers who want a more active culture.",
    note: "Ferments faster than any wheat flour. Contains more free sugars and starch-degrading enzymes that yeast and bacteria feed on easily. Even 10–20% rye in one feeding can jumpstart a sluggish starter.",
    tip: "You don't need a full rye starter. Just 1–2 teaspoons of rye mixed into your regular feeding is enough to see a difference.",
  },
  {
    name: "Spelt flour",
    emoji: "🌱",
    speed: "Fast",
    sourness: "Nutty / mild",
    best: "Bakers who want a nutty flavour or use spelt bread recipes.",
    note: "Ferments faster than wheat, slower than rye. Gluten structure is weaker and breaks down faster after peak — your starter will rise and fall more quickly than you might expect.",
    tip: "Watch your timing closely with spelt. It peaks earlier and drops faster. Don't use it too late.",
  },
  {
    name: "Gluten-free (rice, buckwheat)",
    emoji: "🍚",
    speed: "Slow / unpredictable",
    sourness: "Variable",
    best: "Bakers who need a completely gluten-free starter.",
    note: "No gluten means fundamentally different behaviour. Ferments more slowly and less predictably. Absolutely possible, but requires more attention and adjusted expectations.",
    tip: "Use buckwheat over rice flour — it has more nutrients and ferments more reliably.",
  },
];

const WATER_TIPS = [
  {
    title: "Use filtered or rested water",
    body: "Chlorine in tap water inhibits the growth of the beneficial bacteria and wild yeast in your starter. Either use a filtered water, bottled spring water, or let tap water sit uncovered for a few hours so the chlorine can evaporate.",
  },
  {
    title: "Temperature matters",
    body: "Use water at room temperature — around 20–23°C. Cold water slows fermentation. Hot water (above 40°C) can damage or kill the microbes in your starter. In winter, slightly warmer water (up to 30°C) is fine.",
  },
  {
    title: "Avoid distilled water",
    body: "Distilled water has had all minerals removed. Wild yeast and bacteria need trace minerals to thrive. Spring water or filtered tap water is better than distilled.",
  },
  {
    title: "Hydration level (water to flour ratio)",
    body: "100% hydration (equal weights flour and water) is the most predictable and easiest for beginners. Stiffer starters (less water) ferment slower and taste milder and sweeter. Wetter starters ferment faster and become more sour.",
  },
];

const TEMP_TIPS = [
  { range: "Below 18°C", emoji: "🥶", effect: "Very slow or no activity. Starter will barely move.", action: "Move somewhere warmer. Oven with just the light on usually reaches 24–26°C." },
  { range: "18–22°C",    emoji: "😐", effect: "Slow fermentation. Will peak but takes much longer than expected.", action: "Fine for overnight schedules. Add a little warm water when feeding." },
  { range: "22–26°C",    emoji: "✅", effect: "Ideal range. Predictable, active, balanced flavour.", action: "This is where you want to be. Your predictions will be most accurate here." },
  { range: "26–30°C",    emoji: "⚡", effect: "Fast fermentation. Starter peaks quickly and falls fast. More lactic acid, milder taste.", action: "Feed more often or use a higher ratio to slow things down." },
  { range: "Above 32°C", emoji: "🔥", effect: "Too fast and unpredictable. Overproofing risk is high. Flavour can suffer.", action: "Find a cooler spot. Avoid placing near the oven or in direct sunlight." },
];

const RATIO_TIPS = [
  {
    ratio: "1:1:1",
    label: "Equal parts",
    when: "Healthy, active starter you feed daily.",
    result: "Peaks in 4–8 hours at room temperature. Fast cycle.",
    note: "Best for bakers on a regular daily schedule.",
  },
  {
    ratio: "1:2:2",
    label: "Standard",
    when: "Most home bakers for regular maintenance.",
    result: "Peaks in 6–10 hours. Reliable and forgiving.",
    note: "A good default. Gives you flexibility without sacrificing activity.",
  },
  {
    ratio: "1:5:5",
    label: "Extended",
    when: "Overnight schedules, warm kitchens, or de-acidifying a sour starter.",
    result: "Peaks in 10–14 hours. Slower, more controlled, milder flavour.",
    note: "If your bread is too sour, try this ratio for a week.",
  },
  {
    ratio: "1:10:10",
    label: "Slow",
    when: "Very warm kitchens, or when you want to bake tomorrow morning.",
    result: "Peaks in 12–16 hours. Gentle on the starter.",
    note: "Useful in summer when everything ferments faster than expected.",
  },
];

const URGENCY_CONFIG = {
  normal: { color: "#4a7c1f", bg: "#eaf3de", label: "Normal",       emoji: "🟢" },
  watch:  { color: "#c17f24", bg: "#fdf3e0", label: "Worth fixing",  emoji: "🟡" },
  danger: { color: "#962020", bg: "#fceee8", label: "Act now",       emoji: "🔴" },
};

function SymptomCard({ symptom, isOpen, onToggle }) {
  const u = URGENCY_CONFIG[symptom.urgency];
  return (
    <div style={{ background: isOpen ? u.bg : "var(--c-surface)", border: `1px solid ${isOpen ? u.color + "40" : "var(--c-border)"}`, borderRadius: "var(--r-md)", marginBottom: "8px", overflow: "hidden", transition: "all 0.18s ease" }}>
      <div onClick={onToggle} style={{ padding: "13px 16px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", flex: 1 }}>
          <span style={{ fontSize: "16px" }}>{u.emoji}</span>
          <span style={{ fontSize: "14px", fontWeight: 500, color: "var(--c-ink)" }}>{symptom.label}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
          <span style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase", color: u.color, background: u.bg, padding: "2px 8px", borderRadius: "20px", border: `1px solid ${u.color}30` }}>
            {u.label}
          </span>
          <span style={{ fontSize: "12px", color: "var(--c-ink3)" }}>{isOpen ? "▲" : "▼"}</span>
        </div>
      </div>
      {isOpen && (
        <div style={{ padding: "0 16px 16px", animation: "fadeSlideIn 0.18s ease" }}>
          <div style={{ marginBottom: "10px" }}>
            <div style={{ fontSize: "11px", fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase", color: "var(--c-ink3)", marginBottom: "4px" }}>Cause</div>
            <div style={{ fontSize: "13px", color: "var(--c-ink2)", lineHeight: 1.55 }}>{symptom.cause}</div>
          </div>
          <div style={{ marginBottom: "10px" }}>
            <div style={{ fontSize: "11px", fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase", color: "var(--c-ink3)", marginBottom: "4px" }}>Fix</div>
            <div style={{ fontSize: "13px", color: "var(--c-ink)", lineHeight: 1.55, fontWeight: 500 }}>{symptom.fix}</div>
          </div>
          <div style={{ background: `${u.color}12`, border: `0.5px solid ${u.color}30`, borderRadius: "var(--r-sm)", padding: "8px 12px", fontSize: "12px", color: u.color, fontWeight: 500, lineHeight: 1.45 }}>
            💡 {symptom.advice}
          </div>
        </div>
      )}
    </div>
  );
}

function FlourCard({ flour }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ background: "var(--c-surface)", border: "1px solid var(--c-border)", borderRadius: "var(--r-md)", marginBottom: "8px", overflow: "hidden" }}>
      <div onClick={() => setOpen(o => !o)} style={{ padding: "13px 16px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span style={{ fontSize: "18px" }}>{flour.emoji}</span>
          <div>
            <div style={{ fontSize: "14px", fontWeight: 600, color: "var(--c-ink)" }}>{flour.name}</div>
            <div style={{ fontSize: "11px", color: "var(--c-ink3)", marginTop: "1px" }}>
              Speed: {flour.speed} · Flavour: {flour.sourness}
            </div>
          </div>
        </div>
        <span style={{ fontSize: "12px", color: "var(--c-ink3)" }}>{open ? "▲" : "▼"}</span>
      </div>
      {open && (
        <div style={{ padding: "0 16px 16px", animation: "fadeSlideIn 0.18s ease" }}>
          <div style={{ marginBottom: "8px" }}>
            <span style={{ fontSize: "11px", fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase", color: "var(--c-ink3)" }}>Best for: </span>
            <span style={{ fontSize: "13px", color: "var(--c-ink2)" }}>{flour.best}</span>
          </div>
          <div style={{ fontSize: "13px", color: "var(--c-ink2)", lineHeight: 1.55, marginBottom: "10px" }}>{flour.note}</div>
          <div style={{ background: "var(--c-gold-light)", border: "0.5px solid rgba(193,127,36,0.25)", borderRadius: "var(--r-sm)", padding: "8px 12px", fontSize: "12px", color: "var(--c-gold-dark)", fontWeight: 500, lineHeight: 1.45 }}>
            💡 {flour.tip}
          </div>
        </div>
      )}
    </div>
  );
}

export default function TroubleshooterScreen({ navigate, starterId }) {
  const [activeSection, setActiveSection] = useState("symptoms");
  const [openSymptom,   setOpenSymptom]   = useState(null);

  return (
    <div style={{ maxWidth: "480px", margin: "0 auto", paddingBottom: "2rem" }}>

      {/* Header */}
      <div style={{ background: "linear-gradient(160deg, #1e1007 0%, #3a2010 100%)", padding: "1.25rem 1.5rem 1.5rem", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)' opacity='0.05'/%3E%3C/svg%3E\")", pointerEvents: "none", opacity: 0.6 }} />
        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "6px" }}>
            {starterId && (
              <button onClick={() => navigate("dashboard", { starterId })} style={{ fontSize: "12px", padding: "4px 10px", background: "rgba(255,255,255,0.10)", border: "1px solid rgba(255,255,255,0.18)", color: "rgba(255,255,255,0.8)", borderRadius: "var(--r-sm)" }}>
                ← Back
              </button>
            )}
          </div>
          <div style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(193,127,36,0.8)", marginBottom: "4px" }}>The Dough Watch</div>
          <h1 style={{ fontFamily: "var(--font-serif)", fontSize: "24px", fontWeight: 700, color: "#fff", margin: 0 }}>Troubleshooter</h1>
          <p style={{ fontSize: "13px", color: "rgba(245,220,180,0.65)", marginTop: "4px" }}>Find the cause. Get the fix. Keep going.</p>
        </div>
      </div>

      {/* Section tabs */}
      <div style={{ padding: "0 1.5rem", background: "var(--c-bg)", borderBottom: "1px solid var(--c-border)", overflowX: "auto" }}>
        <div style={{ display: "flex", gap: "4px", padding: "10px 0", minWidth: "max-content" }}>
          {SECTIONS.map(s => (
            <button key={s.id} onClick={() => setActiveSection(s.id)} style={{
              fontSize: "12px", padding: "6px 12px", borderRadius: "20px", whiteSpace: "nowrap",
              border:     activeSection === s.id ? "2px solid var(--c-gold)"      : "1px solid var(--c-border2)",
              background: activeSection === s.id ? "var(--c-gold-light)"          : "var(--c-surface)",
              color:      activeSection === s.id ? "var(--c-gold-dark)"           : "var(--c-ink3)",
              fontWeight: activeSection === s.id ? 600 : 400,
            }}>
              {s.emoji} {s.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ padding: "1.25rem 1.5rem 0" }}>

        {/* SYMPTOMS */}
        {activeSection === "symptoms" && (
          <div>
            <p style={{ fontSize: "13px", color: "var(--c-ink3)", marginBottom: "1rem", lineHeight: 1.5 }}>
              Select what you're seeing. Get the cause and fix in seconds.
            </p>
            {SYMPTOMS.map(s => (
              <SymptomCard
                key={s.id}
                symptom={s}
                isOpen={openSymptom === s.id}
                onToggle={() => setOpenSymptom(openSymptom === s.id ? null : s.id)}
              />
            ))}
          </div>
        )}

        {/* FLOUR */}
        {activeSection === "flour" && (
          <div>
            <div style={{ background: "var(--c-gold-light)", border: "0.5px solid rgba(193,127,36,0.25)", borderRadius: "var(--r-md)", padding: "12px 14px", marginBottom: "1rem", fontSize: "13px", color: "var(--c-ink2)", lineHeight: 1.55 }}>
              🌾 The microbes that make your starter work live on the outer bran of the wheat kernel. Whole grain flours carry far more of them than refined white flour.
            </div>
            <p style={{ fontSize: "13px", color: "var(--c-ink3)", marginBottom: "1rem", lineHeight: 1.5 }}>
              For a new starter: use 50% whole wheat or rye + 50% bread flour. For maintenance: all-purpose is fine.
            </p>
            {FLOUR_TYPES.map(f => <FlourCard key={f.name} flour={f} />)}
          </div>
        )}

        {/* WATER */}
        {activeSection === "water" && (
          <div>
            <div style={{ background: "var(--c-gold-light)", border: "0.5px solid rgba(193,127,36,0.25)", borderRadius: "var(--r-md)", padding: "12px 14px", marginBottom: "1rem", fontSize: "13px", color: "var(--c-ink2)", lineHeight: 1.55 }}>
              💧 Water quality and temperature affect your starter more than most bakers realise.
            </div>
            {WATER_TIPS.map(tip => (
              <div key={tip.title} style={{ background: "var(--c-surface)", border: "1px solid var(--c-border)", borderRadius: "var(--r-md)", padding: "14px 16px", marginBottom: "8px" }}>
                <div style={{ fontSize: "14px", fontWeight: 600, color: "var(--c-ink)", marginBottom: "5px" }}>{tip.title}</div>
                <div style={{ fontSize: "13px", color: "var(--c-ink2)", lineHeight: 1.55 }}>{tip.body}</div>
              </div>
            ))}
          </div>
        )}

        {/* TEMPERATURE */}
        {activeSection === "temperature" && (
          <div>
            <div style={{ background: "var(--c-gold-light)", border: "0.5px solid rgba(193,127,36,0.25)", borderRadius: "var(--r-md)", padding: "12px 14px", marginBottom: "1rem", fontSize: "13px", color: "var(--c-ink2)", lineHeight: 1.55 }}>
              🌡️ Temperature is the single biggest variable most bakers underestimate. Cooler = more sour and slower. Warmer = milder and faster.
            </div>
            {TEMP_TIPS.map(tip => (
              <div key={tip.range} style={{ background: "var(--c-surface)", border: "1px solid var(--c-border)", borderRadius: "var(--r-md)", padding: "14px 16px", marginBottom: "8px", display: "flex", gap: "12px", alignItems: "flex-start" }}>
                <span style={{ fontSize: "22px", flexShrink: 0, marginTop: "1px" }}>{tip.emoji}</span>
                <div>
                  <div style={{ fontSize: "14px", fontWeight: 600, color: "var(--c-ink)", marginBottom: "3px" }}>{tip.range}</div>
                  <div style={{ fontSize: "13px", color: "var(--c-ink2)", marginBottom: "5px", lineHeight: 1.45 }}>{tip.effect}</div>
                  <div style={{ fontSize: "12px", color: "var(--c-gold-dark)", fontWeight: 500 }}>→ {tip.action}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* FEEDING RATIO */}
        {activeSection === "ratio" && (
          <div>
            <div style={{ background: "var(--c-gold-light)", border: "0.5px solid rgba(193,127,36,0.25)", borderRadius: "var(--r-md)", padding: "12px 14px", marginBottom: "1rem", fontSize: "13px", color: "var(--c-ink2)", lineHeight: 1.55 }}>
              ⚖️ Ratio = starter : flour : water by weight. Higher ratio = more food per microbe = slower, more controlled fermentation.
            </div>
            {RATIO_TIPS.map(tip => (
              <div key={tip.ratio} style={{ background: "var(--c-surface)", border: "1px solid var(--c-border)", borderRadius: "var(--r-md)", padding: "14px 16px", marginBottom: "8px" }}>
                <div style={{ display: "flex", alignItems: "baseline", gap: "8px", marginBottom: "5px" }}>
                  <span style={{ fontFamily: "var(--font-serif)", fontSize: "20px", fontWeight: 700, color: "var(--c-gold)" }}>{tip.ratio}</span>
                  <span style={{ fontSize: "12px", color: "var(--c-ink3)", fontWeight: 500 }}>{tip.label}</span>
                </div>
                <div style={{ fontSize: "12px", color: "var(--c-ink3)", marginBottom: "3px" }}>When: {tip.when}</div>
                <div style={{ fontSize: "13px", color: "var(--c-ink)", marginBottom: "5px", fontWeight: 500 }}>→ {tip.result}</div>
                <div style={{ fontSize: "12px", color: "var(--c-ink3)", fontStyle: "italic" }}>{tip.note}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
