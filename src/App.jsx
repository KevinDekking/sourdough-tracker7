import { useState, useEffect } from "react";
import { StarterProvider, useStarters } from "./context/StarterContext.jsx";
import StarterList     from "./screens/StarterList.jsx";
import Dashboard       from "./screens/Dashboard.jsx";
import FeedForm        from "./screens/FeedForm.jsx";
import ObservationForm from "./screens/ObservationForm.jsx";
import History         from "./screens/History.jsx";

function Router() {
  const { activeStarterId, starters, ready } = useStarters();
  const [screen,    setScreen]    = useState(null);
  const [navParams, setNavParams] = useState({});

  // On first load decide where to go
  useEffect(() => {
    if (!ready) return;
    const hasStarters = Object.keys(starters).length > 0;
    if (hasStarters && activeStarterId) {
      setScreen("dashboard");
      setNavParams({ starterId: activeStarterId });
    } else {
      setScreen("starterList");
    }
  }, [ready]);

  if (!ready || screen === null) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", background: "var(--c-bg)" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontFamily: "var(--font-serif)", fontSize: "22px", color: "var(--c-gold)", marginBottom: "8px" }}>
            The Dough Watch
          </div>
          <div style={{ fontSize: "13px", color: "var(--c-ink3)" }}>Loading…</div>
        </div>
      </div>
    );
  }

  function navigate(to, params = {}) {
    setNavParams(params);
    setScreen(to);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const starterId = navParams.starterId ?? activeStarterId;
  const feedId    = navParams.feedId    ?? null;
  const obsId     = navParams.obsId     ?? null;

  return (
    <div style={{ minHeight: "100vh" }}>
      {screen === "starterList"      && <StarterList     navigate={navigate} />}
      {screen === "dashboard"        && <Dashboard       starterId={starterId} navigate={navigate} />}
      {screen === "newFeed"          && <FeedForm        starterId={starterId} feedId={null}   navigate={navigate} />}
      {screen === "editFeed"         && <FeedForm        starterId={starterId} feedId={feedId} navigate={navigate} />}
      {screen === "newObservation"   && <ObservationForm starterId={starterId} feedId={feedId} obsId={null}   navigate={navigate} />}
      {screen === "editObservation"  && <ObservationForm starterId={starterId} feedId={feedId} obsId={obsId}  navigate={navigate} />}
      {screen === "history"          && <History         starterId={starterId} navigate={navigate} />}
    </div>
  );
}

export default function App() {
  return (
    <StarterProvider>
      <Router />
    </StarterProvider>
  );
}
