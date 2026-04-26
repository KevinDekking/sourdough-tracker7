/**
 * AuthContext.jsx
 *
 * Handles Supabase magic link auth using pure fetch.
 * - Parses access_token from URL hash after magic link click
 * - Stores session in localStorage (token + user)
 * - Provides user, token, loading state to all components
 * - Auto-refreshes session on app start
 */

import { createContext, useContext, useEffect, useState, useCallback } from "react";

const SUPABASE_URL  = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON = import.meta.env.VITE_SUPABASE_ANON_KEY;

const SESSION_KEY = "doughwatch_session";

const AuthContext = createContext(null);

// ─── Helpers ──────────────────────────────────────────────────────────────────

function saveSession(session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

function loadSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) ?? "null");
  } catch {
    return null;
  }
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

// Parse #access_token=...&refresh_token=...&... from URL hash
function parseHashTokens() {
  const hash   = window.location.hash.slice(1);
  if (!hash) return null;
  const params = Object.fromEntries(new URLSearchParams(hash));
  if (!params.access_token) return null;
  return params;
}

// Fetch user info using access token
async function fetchUser(accessToken) {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: {
      "apikey":        SUPABASE_ANON,
      "Authorization": `Bearer ${accessToken}`,
    },
  });
  if (!res.ok) throw new Error("Failed to fetch user");
  return res.json();
}

// Refresh access token using refresh token
async function refreshAccessToken(refreshToken) {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
    method: "POST",
    headers: {
      "apikey":       SUPABASE_ANON,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ refresh_token: refreshToken }),
  });
  if (!res.ok) throw new Error("Token refresh failed");
  return res.json();
}

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null);
  const [token,   setToken]   = useState(null);
  const [loading, setLoading] = useState(true);

  // Called once on mount — handles both hash callback and stored session
  useEffect(() => {
    async function init() {
      try {
        // 1. Check if this is a magic link callback (URL hash contains token)
        const hashParams = parseHashTokens();

        if (hashParams?.access_token) {
          // Clean URL immediately so token doesn't stay in history
          window.history.replaceState(null, "", window.location.pathname);

          const userData = await fetchUser(hashParams.access_token);
          const session  = {
            access_token:  hashParams.access_token,
            refresh_token: hashParams.refresh_token,
            expires_at:    Date.now() + Number(hashParams.expires_in ?? 3600) * 1000,
            user:          userData,
          };
          saveSession(session);
          setToken(hashParams.access_token);
          setUser(userData);
          return;
        }

        // 2. Try to restore stored session
        const stored = loadSession();
        if (!stored) return;

        // 3. If token is expired (or close to expiry), refresh it
        const isExpired = stored.expires_at && Date.now() > stored.expires_at - 60000;

        if (isExpired && stored.refresh_token) {
          const refreshed = await refreshAccessToken(stored.refresh_token);
          const session   = {
            access_token:  refreshed.access_token,
            refresh_token: refreshed.refresh_token ?? stored.refresh_token,
            expires_at:    Date.now() + Number(refreshed.expires_in ?? 3600) * 1000,
            user:          refreshed.user ?? stored.user,
          };
          saveSession(session);
          setToken(session.access_token);
          setUser(session.user);
          return;
        }

        // 4. Token still valid — restore directly
        setToken(stored.access_token);
        setUser(stored.user);

      } catch (err) {
        console.warn("Auth init error:", err.message);
        clearSession();
      } finally {
        setLoading(false);
      }
    }

    init();
  }, []);

  const logout = useCallback(async () => {
    try {
      // Invalidate token server-side
      await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
        method: "POST",
        headers: {
          "apikey":        SUPABASE_ANON,
          "Authorization": `Bearer ${token}`,
          "Content-Type":  "application/json",
        },
      });
    } catch {
      // Even if server call fails, clear local session
    }
    clearSession();
    setUser(null);
    setToken(null);
  }, [token]);

  return (
    <AuthContext.Provider value={{ user, token, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
