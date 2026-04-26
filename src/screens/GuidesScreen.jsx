import { useState } from "react";
import { BreadLoaf, Banneton, DutchOven } from "../components/BakeryIllustrations.jsx";

const GUIDES = [
  {
    id: "starting-your-starter",
    title: "Starting Your First Starter",
    subtitle: "From flour and water to your first bake",
    emoji: "🌱",
    illustration: "bread",
    description: "Everything a beginner needs. Ingredients, day-by-day guidance, the ugly phase explained, and the most common mistakes to avoid.",
    pages: "8 pages",
    filename: "guide-starting-your-starter.pdf",
    free: true,
  },
  {
    id: "storing-your-starter",
    title: "Storing Your Starter",
    subtitle: "Fridge, drying, and freezing",
    emoji: "❄️",
    illustration: "banneton",
    description: "How to put your starter to sleep in the fridge, how to wake it up again, how to dry it for long-term backup, and how to freeze it safely.",
    pages: "6 pages",
    filename: "guide-storing-your-starter.pdf",
    free: true,
  },
];

function IllustrationFor({ type, size = 48 }) {
  if (type === "bread")   return <BreadLoaf size={size} />;
  if (type === "banneton") return <Banneton  size={size} />;
  if (type === "oven")    return <DutchOven  size={size} />;
  return null;
}

function GuideCard({ guide }) {
  const [downloading, setDownloading] = useState(false);

  function handleDownload() {
    setDownloading(true);
    // Files are served from /public/guides/ on Vercel
    const link = document.createElement("a");
    link.href     = `/guides/${guide.filename}`;
    link.download = guide.filename;
    link.click();
    setTimeout(() => setDownloading(false), 1500);
  }

  return (
    <div style={{ background: "var(--c-surface)", border: "1px solid var(--c-border)", borderRadius: "var(--r-lg)", overflow: "hidden", marginBottom: "12px", boxShadow: "var(--shadow-sm)" }}>

      {/* Card top */}
      <div style={{ background: "linear-gradient(135deg, #2a1a08 0%, #4a2810 100%)", padding: "1.25rem 1.5rem", display: "flex", alignItems: "center", gap: "1rem", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)' opacity='0.05'/%3E%3C/svg%3E\")", pointerEvents: "none", opacity: 0.5 }} />
        <div style={{ opacity: 0.6, flexShrink: 0, position: "relative", zIndex: 1 }}>
          <IllustrationFor type={guide.illustration} size={52} />
        </div>
        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ fontFamily: "var(--font-serif)", fontSize: "17px", fontWeight: 600, color: "#fff", lineHeight: 1.2, marginBottom: "3px" }}>
            {guide.title}
          </div>
          <div style={{ fontSize: "12px", color: "rgba(245,220,180,0.65)" }}>{guide.subtitle}</div>
        </div>
      </div>

      {/* Card body */}
      <div style={{ padding: "1rem 1.25rem" }}>
        <p style={{ fontSize: "13px", color: "var(--c-ink2)", lineHeight: 1.6, marginBottom: "1rem" }}>
          {guide.description}
        </p>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{ fontSize: "11px", color: "var(--c-ink3)" }}>📄 {guide.pages}</span>
            {guide.free && (
              <span style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--c-success)", background: "rgba(74,124,31,0.10)", padding: "2px 8px", borderRadius: "20px" }}>
                Free
              </span>
            )}
          </div>

          <button
            onClick={handleDownload}
            disabled={downloading}
            style={{
              fontSize: "13px", fontWeight: 600, padding: "8px 16px",
              background:   downloading ? "rgba(193,127,36,0.4)" : "linear-gradient(135deg, var(--c-gold), var(--c-amber))",
              color:        "#fff",
              border:       "none",
              borderRadius: "var(--r-sm)",
              boxShadow:    "0 2px 10px rgba(193,127,36,0.25)",
              cursor:       downloading ? "not-allowed" : "pointer",
              transition:   "all 0.18s ease",
            }}
          >
            {downloading ? "Opening…" : "⬇ Download PDF"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function GuidesScreen({ navigate, starterId }) {
  return (
    <div style={{ maxWidth: "480px", margin: "0 auto", paddingBottom: "2rem" }}>

      {/* Header */}
      <div style={{ background: "linear-gradient(160deg, #1e1007 0%, #3a2010 100%)", padding: "1.25rem 1.5rem 1.5rem", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)' opacity='0.05'/%3E%3C/svg%3E\")", pointerEvents: "none", opacity: 0.6 }} />
        <div style={{ position: "relative", zIndex: 1 }}>
          {starterId && (
            <button onClick={() => navigate("dashboard", { starterId })} style={{ fontSize: "12px", padding: "4px 10px", background: "rgba(255,255,255,0.10)", border: "1px solid rgba(255,255,255,0.18)", color: "rgba(255,255,255,0.8)", borderRadius: "var(--r-sm)", marginBottom: "10px" }}>
              ← Back
            </button>
          )}
          <div style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(193,127,36,0.8)", marginBottom: "4px" }}>The Dough Watch</div>
          <h1 style={{ fontFamily: "var(--font-serif)", fontSize: "24px", fontWeight: 700, color: "#fff", margin: 0 }}>Guides</h1>
          <p style={{ fontSize: "13px", color: "rgba(245,220,180,0.65)", marginTop: "4px" }}>Free PDF guides — download and keep.</p>
        </div>
      </div>

      <div style={{ padding: "1.25rem 1.5rem 0" }}>
        <p style={{ fontSize: "13px", color: "var(--c-ink3)", marginBottom: "1.25rem", lineHeight: 1.55 }}>
          Practical guides written for home bakers. No fluff — just the information you need to succeed.
        </p>

        {GUIDES.map(guide => <GuideCard key={guide.id} guide={guide} />)}

        {/* Coming soon */}
        <div style={{ background: "var(--c-surface2)", border: "1px dashed var(--c-border2)", borderRadius: "var(--r-md)", padding: "14px 16px", marginTop: "4px" }}>
          <div style={{ fontSize: "13px", color: "var(--c-ink3)", fontStyle: "italic" }}>
            More guides coming soon — flour deep dives, hydration explained, and baking your first loaf.
          </div>
        </div>
      </div>
    </div>
  );
}
