<<<<<<< HEAD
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

=======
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
>>>>>>> ab969356b26541f21b0b22e673ed8bbb678f7c43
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
<<<<<<< HEAD
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontFamily: "var(--font-serif)", fontSize: "22px", color: "var(--c-gold)", marginBottom: "8px" }}>The Dough Watch</div>
=======
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", background: "var(--c-bg)" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontFamily: "var(--font-serif)", fontSize: "22px", color: "var(--c-gold)", marginBottom: "8px" }}>
            The Dough Watch
          </div>
>>>>>>> ab969356b26541f21b0b22e673ed8bbb678f7c43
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

<<<<<<< HEAD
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
=======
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
>>>>>>> ab969356b26541f21b0b22e673ed8bbb678f7c43
    </div>
  );
}

<<<<<<< HEAD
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

=======
export default function App() {
>>>>>>> ab969356b26541f21b0b22e673ed8bbb678f7c43
  return (
    <StarterProvider>
      <Router />
    </StarterProvider>
  );
}
<<<<<<< HEAD

export default function App() {
  return (
    <AuthProvider>
      <AppGate />
    </AuthProvider>
  );
}
=======
>>>>>>> ab969356b26541f21b0b22e673ed8bbb678f7c43
