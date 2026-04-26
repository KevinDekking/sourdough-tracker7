export default function BottomNav({ active, onNavigate }) {
  const tabs = [
    { id: "dashboard",       emoji: "🫙", label: "Starter"   },
    { id: "troubleshooter",  emoji: "🔍", label: "Help"      },
    { id: "guides",          emoji: "📖", label: "Guides"    },
    { id: "history",         emoji: "📋", label: "History"   },
  ];

  return (
    <div style={{
      position:       "fixed",
      bottom:         0,
      left:           "50%",
      transform:      "translateX(-50%)",
      width:          "100%",
      maxWidth:       "430px",
      background:     "var(--c-surface)",
      borderTop:      "1px solid var(--c-border)",
      display:        "flex",
      zIndex:         100,
      paddingBottom:  "env(safe-area-inset-bottom, 0px)",
    }}>
      {tabs.map(tab => {
        const isActive = active === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onNavigate(tab.id)}
            style={{
              flex:          1,
              padding:       "10px 4px",
              background:    "transparent",
              border:        "none",
              boxShadow:     "none",
              borderRadius:  0,
              display:       "flex",
              flexDirection: "column",
              alignItems:    "center",
              gap:           "2px",
              cursor:        "pointer",
              transform:     "none",
            }}
          >
            <span style={{ fontSize: "20px", lineHeight: 1 }}>{tab.emoji}</span>
            <span style={{
              fontSize:     "10px",
              fontWeight:   isActive ? 700 : 400,
              color:        isActive ? "var(--c-gold)" : "var(--c-ink3)",
              letterSpacing: "0.02em",
            }}>
              {tab.label}
            </span>
            {isActive && (
              <div style={{ width: "20px", height: "2px", background: "var(--c-gold)", borderRadius: "1px", marginTop: "1px" }} />
            )}
          </button>
        );
      })}
    </div>
  );
}
