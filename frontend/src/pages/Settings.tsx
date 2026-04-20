import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { Link } from "react-router-dom";
import type { RootState } from "../store";

const API_URL = import.meta.env.VITE_API_URL;
const SYSTEM_GITHUB_CLIENT_ID = import.meta.env.VITE_GITHUB_CLIENT_ID;

export function Settings() {
  const token = useSelector((state: RootState) => state.auth.token);
  const user = useSelector((state: RootState) => state.auth.user);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // PAT State
  const [pat, setPat] = useState("");
  
  // Custom App State
  const [customClientId, setCustomClientId] = useState(user?.githubClientId || "");
  const [customClientSecret, setCustomClientSecret] = useState(user?.githubClientSecret || "");

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get("code");
    if (code && token) {
      handleGithubCallback(code);
    }
  }, [token]);

  const handleGithubCallback = async (code: string) => {
    setLoading(true);
    setStatus("Connecting via OAuth...");
    try {
      await axios.post(
        `${API_URL}/auth/github/callback`,
        { code },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setStatus("Successfully connected via OAuth!");
      window.history.replaceState({}, document.title, "/settings");
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to connect via OAuth");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveConfig = async () => {
    setLoading(true);
    setError(null);
    try {
      await axios.post(
        `${API_URL}/auth/github/config`,
        { clientId: customClientId, clientSecret: customClientSecret },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setStatus("GitHub App configuration saved!");
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to save configuration");
    } finally {
      setLoading(false);
    }
  };

  const handleSavePAT = async () => {
    if (!pat.trim()) return;
    setLoading(true);
    setError(null);
    try {
      await axios.post(
        `${API_URL}/auth/github/token`,
        { token: pat.trim() },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setStatus("Personal Access Token saved successfully!");
      setPat("");
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to save token");
    } finally {
      setLoading(false);
    }
  };

  const handleConnectGithub = () => {
    const clientId = user?.githubClientId || SYSTEM_GITHUB_CLIENT_ID;
    if (!clientId) {
      setError("GitHub Client ID not configured. Please use Method 3 first.");
      return;
    }
    const redirectUri = window.location.origin + "/settings";
    window.location.href = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&scope=repo,user`;
  };

  return (
    <div style={{ padding: "40px", maxWidth: "800px", margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px" }}>
        <h1 style={{ margin: 0 }}>Settings</h1>
        <Link to="/boards" style={{ color: "#0366d6", textDecoration: "none" }}>← Back to Boards</Link>
      </div>
      
      <div style={{ 
        background: "#fff", 
        padding: "32px", 
        borderRadius: "12px", 
        boxShadow: "0 4px 6px rgba(0,0,0,0.05)",
        border: "1px solid #eaeaea"
      }}>
        <h2 style={{ marginTop: 0, marginBottom: "24px" }}>GitHub Integration</h2>
        
        {/* Method 3: Custom App CONFIG (NEW) */}
        <div style={{ marginBottom: "40px", paddingBottom: "32px", borderBottom: "1px solid #f0f0f0" }}>
          <h3 style={{ margin: "0 0 8px 0" }}>Step 1: Configure Your GitHub App</h3>
          <p style={{ color: "#586069", fontSize: "14px", marginBottom: "16px" }}>
            Enter your own Client ID and Secret from GitHub Developer Settings.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <input 
              type="text"
              placeholder="Your GitHub Client ID"
              value={customClientId}
              onChange={(e) => setCustomClientId(e.target.value)}
              style={{ padding: "12px", borderRadius: "6px", border: "1px solid #ddd" }}
            />
            <input 
              type="password"
              placeholder="Your GitHub Client Secret"
              value={customClientSecret}
              onChange={(e) => setCustomClientSecret(e.target.value)}
              style={{ padding: "12px", borderRadius: "6px", border: "1px solid #ddd" }}
            />
            <button
              onClick={handleSaveConfig}
              disabled={loading}
              style={{
                padding: "10px 20px",
                background: "#f6f8fa",
                color: "#24292e",
                border: "1px solid #d1d5da",
                borderRadius: "6px",
                cursor: loading ? "not-allowed" : "pointer",
                fontWeight: "bold",
                alignSelf: "flex-start"
              }}
            >
              Save App Config
            </button>
          </div>
        </div>

        {/* Method 1: OAuth */}
        <div style={{ marginBottom: "40px", paddingBottom: "32px", borderBottom: "1px solid #f0f0f0" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <h3 style={{ margin: "0 0 8px 0" }}>Step 2: Connect Account (OAuth)</h3>
              <p style={{ color: "#586069", fontSize: "14px", margin: 0 }}>
                Log in using the credentials configured above.
              </p>
              {user?.githubId && (
                <div style={{ marginTop: "12px", color: "#2ea44f", fontSize: "14px", fontWeight: "bold" }}>
                  ✓ Connected to GitHub account
                </div>
              )}
            </div>
            <button
              onClick={handleConnectGithub}
              disabled={loading}
              style={{
                padding: "10px 20px",
                background: "#24292e",
                color: "white",
                border: "none",
                borderRadius: "6px",
                cursor: loading ? "not-allowed" : "pointer",
                fontWeight: "bold"
              }}
            >
              {user?.githubId ? "Reconnect Account" : "Login with GitHub"}
            </button>
          </div>
        </div>

        {/* Method 2: PAT */}
        <div>
          <h3 style={{ margin: "0 0 8px 0" }}>Alternative: Personal Access Token (PAT)</h3>
          <p style={{ color: "#586069", fontSize: "14px", marginBottom: "16px" }}>
            Skip App setup and just use a direct token.
          </p>
          <div style={{ display: "flex", gap: "12px" }}>
            <input 
              type="password"
              placeholder="Paste your GitHub token here..."
              value={pat}
              onChange={(e) => setPat(e.target.value)}
              style={{ flex: 1, padding: "12px", borderRadius: "6px", border: "1px solid #ddd" }}
            />
            <button
              onClick={handleSavePAT}
              disabled={loading || !pat.trim()}
              style={{
                padding: "10px 20px",
                background: "#f6f8fa",
                color: "#24292e",
                border: "1px solid #d1d5da",
                borderRadius: "6px",
                cursor: (loading || !pat.trim()) ? "not-allowed" : "pointer",
                fontWeight: "bold"
              }}
            >
              Save Token
            </button>
          </div>
        </div>

        {status && (
          <div style={{ marginTop: "24px", padding: "12px", background: "#e6ffed", color: "#22863a", borderRadius: "6px", fontSize: "14px", fontWeight: "bold" }}>
            {status}
          </div>
        )}

        {error && (
          <div style={{ marginTop: "24px", padding: "12px", background: "#ffeef0", color: "#cb2431", borderRadius: "6px", fontSize: "14px", fontWeight: "bold" }}>
            {error}
          </div>
        )}
      </div>
    </div>
  );
}
