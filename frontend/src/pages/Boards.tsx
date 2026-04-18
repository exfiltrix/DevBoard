import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { fetchBoards, createBoard } from "../store/tasksSlice";
import { AppDispatch, RootState } from "../store";

export function Boards() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const token = useSelector((state: RootState) => state.auth.token);
  const { boards, loading } = useSelector((state: RootState) => state.tasks);
  const [newBoardName, setNewBoardName] = useState("");

  useEffect(() => {
    if (token) {
      dispatch(fetchBoards(token));
    }
  }, [token, dispatch]);

  const handleCreateBoard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBoardName || !token) return;

    await dispatch(
      createBoard({
        data: { name: newBoardName },
        token,
      })
    );
    setNewBoardName("");
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div style={{ padding: "20px" }}>
      <h1>Your Boards</h1>

      <div style={{ marginBottom: "20px" }}>
        <form onSubmit={handleCreateBoard}>
          <input
            type="text"
            placeholder="New board name"
            value={newBoardName}
            onChange={(e) => setNewBoardName(e.target.value)}
            style={{ marginRight: "8px", padding: "8px" }}
          />
          <button type="submit" style={{ padding: "8px 16px" }}>
            Create Board
          </button>
        </form>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
          gap: "16px",
        }}
      >
        {boards.map((board) => (
          <div
            key={board.id}
            onClick={() => navigate(`/boards/${board.id}`)}
            style={{
              background: "#f5f5f5",
              padding: "16px",
              borderRadius: "8px",
              cursor: "pointer",
              border: "1px solid #ddd",
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) => {
              const el = e.currentTarget as HTMLElement;
              el.style.transform = "translateY(-4px)";
              el.style.boxShadow = "0 4px 8px rgba(0,0,0,0.1)";
            }}
            onMouseLeave={(e) => {
              const el = e.currentTarget as HTMLElement;
              el.style.transform = "translateY(0)";
              el.style.boxShadow = "none";
            }}
          >
            <h3>{board.name}</h3>
            {board.githubRepo && (
              <p style={{ fontSize: "12px", color: "#666" }}>
                📦 {board.githubRepo}
              </p>
            )}
            <p style={{ fontSize: "12px", color: "#999" }}>
              {board.tasks?.length || 0} tasks
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
