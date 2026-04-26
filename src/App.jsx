import { useState, useEffect }              from "react";
import { AuthProvider, useAuth }            from "./context/AuthContext.jsx";
import { StarterProvider, useStarters }     from "./context/StarterContext.jsx";
import LoginScreen                          from "./screens/LoginScreen.jsx";
import StarterList                          from "./screens/StarterList.jsx";
import Dashboard                            from "./screens/Dashboard.jsx";
import FeedForm                             from "./screens/FeedForm.jsx";
import ObservationForm                      from "./screens/ObservationForm.jsx";
import History                              from "./screens/History.jsx";
import TroubleshooterScreen                 from "./screens/TroubleshooterScreen.jsx";
import GuidesScreen                         from "./screens/GuidesScreen.jsx";
import BottomNav                            from "./components/BottomNav.jsx";

// Screens that show the bottom nav
const NAV_SCREENS = ["dashboard", "troubleshooter", "guides", "history"];

function Router() {
  const { activeStarterId, starters, ready } = useStarters();
  const { logout }                           = useAuth();
  const [screen,    setScreen]               = useState(null);
  const [navParams, setNavParams]            = useState({});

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
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontFamily: "var(--font-serif)", fontSize: "22px", color: "var(--c-gold)", marginBottom: "8px" }}>The Dough Watch</div>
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

  function handleBottomNav(tab) {
    const starterId = navParams.starterId ?? activeStarterId;
    if (tab === "dashboard")      navigate("dashboard",      { starterId });
    if (tab === "troubleshooter") navigate("troubleshooter", { starterId });
    if (tab === "guides")         navigate("guides",         { starterId });
    if (tab === "history")        navigate("history",        { starterId });
  }

  const starterId  = navParams.starterId ?? activeStarterId;
  const feedId     = navParams.feedId    ?? null;
  const obsId      = navParams.obsId     ?? null;
  const showNav    = NAV_SCREENS.includes(screen);
  const navActive  = NAV_SCREENS.includes(screen) ? screen : "dashboard";

  return (
    <div style={{ minHeight: "100vh", paddingBottom: showNav ? "64px" : 0 }}>
      {screen === "starterList"     && <StarterList          navigate={navigate} onLogout={logout} />}
      {screen === "dashboard"       && <Dashboard            starterId={starterId} navigate={navigate} onLogout={logout} />}
      {screen === "troubleshooter"  && <TroubleshooterScreen starterId={starterId} navigate={navigate} />}
      {screen === "guides"          && <GuidesScreen         starterId={starterId} navigate={navigate} />}
      {screen === "history"         && <History              starterId={starterId} navigate={navigate} />}
      {screen === "newFeed"         && <FeedForm             starterId={starterId} feedId={null}   navigate={navigate} />}
      {screen === "editFeed"        && <FeedForm             starterId={starterId} feedId={feedId} navigate={navigate} />}
      {screen === "newObservation"  && <ObservationForm      starterId={starterId} feedId={feedId} obsId={null}  navigate={navigate} />}
      {screen === "editObservation" && <ObservationForm      starterId={starterId} feedId={feedId} obsId={obsId} navigate={navigate} />}

      {showNav && <BottomNav active={navActive} onNavigate={handleBottomNav} />}
    </div>
  );
}

function AppGate() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontFamily: "var(--font-serif)", fontSize: "22px", color: "var(--c-gold)", marginBottom: "8px" }}>The Dough Watch</div>
          <div style={{ fontSize: "13px", color: "var(--c-ink3)" }}>Loading…</div>
        </div>
      </div>
    );
  }

  if (!user) return <LoginScreen />;

  return (
    <StarterProvider>
      <Router />
    </StarterProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppGate />
    </AuthProvider>
  );
}
