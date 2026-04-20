import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { fetchBoards, createBoard } from "../store/tasksSlice.ts";
import type { AppDispatch, RootState } from "../store";

const GITHUB_CLIENT_ID = import.meta.env.VITE_GITHUB_CLIENT_ID;

export function Boards() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const token = useSelector((state: RootState) => state.auth.token);
  const user = useSelector((state: RootState) => state.auth.user);
  const { boards, loading } = useSelector((state: RootState) => state.tasks);
  const [newBoardName, setNewBoardName] = useState("");
  const [githubRepo, setGithubRepo] = useState("");

  useEffect(() => {
    if (token) {
      dispatch(fetchBoards(token));
    }
  }, [token, dispatch]);

  const parseGithubRepo = (input: string) => {
    // Handle full URLs like https://github.com/owner/repo
    const urlPattern = /github\.com\/([^/]+\/[^/]+)/;
    const match = input.match(urlPattern);
    if (match) return match[1];
    return input.trim(); // Fallback to raw input
  };

  const handleCreateBoard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBoardName || !token) return;

    const formattedRepo = parseGithubRepo(githubRepo);

    await dispatch(
      createBoard({
        data: { name: newBoardName, githubRepo: formattedRepo || undefined },
        token,
      })
    );
    setNewBoardName("");
    setGithubRepo("");
  };

  const handleConnectGithub = () => {
    const redirectUri = window.location.origin + "/settings";
    window.location.href = `https://github.com/login/oauth/authorize?client_id=${GITHUB_CLIENT_ID}&redirect_uri=${redirectUri}&scope=repo,user`;
  };

  if (loading && boards.length === 0) return <div style={{ padding: "40px", textAlign: "center" }}><h2>Loading...</h2></div>;

  return (
    <div style={{ padding: "40px", maxWidth: "1200px", margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px" }}>
        <h1 style={{ margin: 0 }}>Your Boards</h1>
        <Link 
          to="/settings" 
          style={{ 
            padding: "8px 16px", 
            background: "#f5f5f5", 
            border: "1px solid #ddd", 
            borderRadius: "6px",
            textDecoration: "none",
            color: "#333",
            fontWeight: "bold"
          }}
        >
          ⚙ Settings
        </Link>
      </div>

      {!user?.githubId && (
        <div style={{ 
          background: "#e3f2fd", 
          padding: "16px 24px", 
          borderRadius: "8px", 
          marginBottom: "32px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          border: "1px solid #bbdefb"
        }}>
          <div>
            <strong style={{ color: "#0d47a1" }}>Connect GitHub to enable sync</strong>
            <p style={{ margin: "4px 0 0", fontSize: "14px", color: "#1976d2" }}>
              Import your issues and track progress automatically.
            </p>
          </div>
          <button 
            onClick={handleConnectGithub}
            style={{ 
              padding: "8px 16px", 
              background: "#24292e", 
              color: "white", 
              border: "none", 
              borderRadius: "6px",
              cursor: "pointer",
              fontWeight: "bold"
            }}
          >
            Log in with GitHub
          </button>
        </div>
      )}

      <div style={{ 
        background: "#fff", 
        padding: "24px", 
        borderRadius: "8px", 
        boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
        marginBottom: "32px"
      }}>
        <h3 style={{ marginTop: 0 }}>Create New Board</h3>
        <form onSubmit={handleCreateBoard} style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <input
            type="text"
            placeholder="Board name"
            value={newBoardName}
            onChange={(e) => setNewBoardName(e.target.value)}
            style={{ padding: "12px", borderRadius: "6px", border: "1px solid #ddd", flex: "1", minWidth: "200px" }}
          />
          <input
            type="text"
            placeholder="GitHub Link or owner/repo"
            value={githubRepo}
            onChange={(e) => setGithubRepo(e.target.value)}
            style={{ padding: "12px", borderRadius: "6px", border: "1px solid #ddd", flex: "1", minWidth: "200px" }}
          />
          <button type="submit" style={{ 
            padding: "12px 24px", 
            background: "#24292e", 
            color: "white", 
            border: "none", 
            borderRadius: "6px",
            cursor: "pointer",
            fontWeight: "bold"
          }}>
            Create Board
          </button>
        </form>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
          gap: "24px",
        }}
      >
        {boards.map((board) => (
          <div
            key={board.id}
            onClick={() => navigate(`/boards/${board.id}`)}
            style={{
              background: "white",
              padding: "24px",
              borderRadius: "12px",
              cursor: "pointer",
              border: "1px solid #eaeaea",
              transition: "all 0.2s ease",
              boxShadow: "0 2px 4px rgba(0,0,0,0.02)"
            }}
            onMouseEnter={(e) => {
              const el = e.currentTarget as HTMLElement;
              el.style.transform = "translateY(-4px)";
              el.style.boxShadow = "0 8px 16px rgba(0,0,0,0.08)";
              el.style.borderColor = "#0366d6";
            }}
            onMouseLeave={(e) => {
              const el = e.currentTarget as HTMLElement;
              el.style.transform = "translateY(0)";
              el.style.boxShadow = "0 2px 4px rgba(0,0,0,0.02)";
              el.style.borderColor = "#eaeaea";
            }}
          >
            <h3 style={{ margin: "0 0 12px 0", color: "#24292e" }}>{board.name}</h3>
            {board.githubRepo ? (
              <div style={{ fontSize: "14px", color: "#586069", display: "flex", alignItems: "center", gap: "6px" }}>
                <span style={{ fontSize: "18px" }}>📦</span> {board.githubRepo}
              </div>
            ) : (
              <div style={{ fontSize: "14px", color: "#999" }}>Local board (no sync)</div>
            )}
            <div style={{ marginTop: "16px", paddingTop: "16px", borderTop: "1px solid #f6f8fa", fontSize: "13px", color: "#6a737d" }}>
              {board.tasks?.length || 0} tasks
            </div>
          </div>
        ))}
        
        {boards.length === 0 && !loading && (
          <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: "40px", color: "#666" }}>
            No boards yet. Create your first one above!
          </div>
        )}
      </div>
    </div>
  );
}
