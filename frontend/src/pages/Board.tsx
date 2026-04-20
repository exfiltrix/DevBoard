import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams, Link } from "react-router-dom";
import { DragDropContext, Droppable, Draggable, type DropResult } from "@hello-pangea/dnd";
import { fetchBoard, createTask, deleteTask, updateTask, optimisticUpdateTask, clearError, syncBoard } from "../store/tasksSlice.ts";
import { TaskCard } from "../components/kanban/TaskCard.tsx";
import type { AppDispatch, RootState } from "../store";

function TaskForm({ columnId, onSubmit }: { columnId: string; onSubmit: (title: string, columnId: string) => void }) {
  const [title, setTitle] = useState("");
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSubmit(title, columnId);
    setTitle("");
  };
  return (
    <form onSubmit={handleSubmit} style={{ marginBottom: "12px" }}>
      <input
        type="text"
        placeholder="New task..."
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid #ddd" }}
      />
    </form>
  );
}

function BoardSkeleton() {
  return (
    <div style={{ padding: "20px" }}>
      <div style={{ height: "40px", width: "200px", marginBottom: "32px" }} className="skeleton" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "20px" }}>
        {[1, 2, 3].map((i) => (
          <div key={i} style={{ background: "#f5f5f5", borderRadius: "8px", padding: "16px", minHeight: "400px" }}>
            <div style={{ height: "24px", width: "100px", marginBottom: "16px" }} className="skeleton" />
            <div style={{ height: "36px", marginBottom: "12px" }} className="skeleton" />
            {[1, 2, 3].map((j) => (
              <div key={j} className="skeleton skeleton-card" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Board() {
  const { boardId } = useParams<{ boardId: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const token = useSelector((state: RootState) => state.auth.token);
  const { selectedBoard, tasks, loading, error } = useSelector((state: RootState) => state.tasks);

  useEffect(() => {
    if (boardId && token) {
      dispatch(fetchBoard({ boardId, token }));
    }
    return () => {
      dispatch(clearError());
    };
  }, [boardId, token, dispatch]);

  const handleCreateTask = async (title: string, columnId: string) => {
    if (!boardId || !token) return;
    dispatch(clearError());
    await dispatch(createTask({
      data: { title, boardId, columnId, priority: "MEDIUM", label: "FEATURE" },
      token,
    }));
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!boardId || !token) return;
    dispatch(clearError());
    await dispatch(deleteTask({ taskId, boardId, token }));
  };

  const handleSync = async () => {
    if (!boardId || !token) return;
    dispatch(clearError());
    const result = await dispatch(syncBoard({ boardId, token }));
    if (syncBoard.fulfilled.match(result)) {
      dispatch(fetchBoard({ boardId, token }));
    }
  };

  const handleDragEnd = async (result: DropResult) => {
    if (!result.destination || !boardId || !token) return;
    const { draggableId, destination } = result;
    const newColumnId = destination.droppableId;
    const task = tasks.find((t) => t.id === draggableId);
    if (!task || task.columnId === newColumnId) return;

    dispatch(clearError());
    // Optimistic update
    dispatch(optimisticUpdateTask({ id: draggableId, columnId: newColumnId }));

    await dispatch(updateTask({
      taskId: draggableId,
      data: { boardId, columnId: newColumnId },
      token,
    }));
  };

  if (loading && !selectedBoard) {
    return <BoardSkeleton />;
  }

  if (!selectedBoard && !loading) {
    return (
      <div style={{ padding: "40px", textAlign: "center" }}>
        <h2>Board not found</h2>
        {error && <p style={{ color: "red" }}>{error}</p>}
      </div>
    );
  }

  return (
    <div style={{ padding: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <div>
          <h1 style={{ margin: 0 }}>{selectedBoard?.name}</h1>
          {selectedBoard?.githubRepo && (
            <span style={{ fontSize: "14px", color: "#666" }}>Repo: {selectedBoard.githubRepo}</span>
          )}
        </div>
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <Link
            to={`/boards/${boardId}/metrics`}
            style={{
              padding: "8px 16px",
              background: "#f5f5f5",
              color: "#333",
              border: "1px solid #ddd",
              borderRadius: "6px",
              textDecoration: "none",
              fontWeight: "bold",
            }}
          >
            📊 Metrics
          </Link>
          {selectedBoard?.githubRepo && (
            <button
              onClick={handleSync}
              disabled={loading}
              style={{
                padding: "8px 16px",
                background: "#2ea44f",
                color: "white",
                border: "none",
                borderRadius: "6px",
                cursor: loading ? "not-allowed" : "pointer",
                fontWeight: "bold",
              }}
            >
              {loading ? "Syncing..." : "Sync with GitHub"}
            </button>
          )}
          {loading && <span style={{ color: "#666" }}>Updating...</span>}
        </div>
      </div>

      {error && (
        <div style={{
          padding: "10px",
          background: "#ffebee",
          color: "#c62828",
          borderRadius: "4px",
          marginBottom: "20px",
          display: "flex",
          justifyContent: "space-between"
        }}>
          <span>{error}</span>
          <button onClick={() => dispatch(clearError())} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer" }}>✕</button>
        </div>
      )}

      <DragDropContext onDragEnd={handleDragEnd}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: "20px",
          }}
        >
          {selectedBoard?.columns?.map((column) => (
            <Droppable key={column.id} droppableId={column.id}>
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  style={{
                    background: snapshot.isDraggingOver ? "#e8f5e9" : "#f5f5f5",
                    borderRadius: "8px",
                    padding: "16px",
                    minHeight: "400px",
                    transition: "background 0.2s",
                  }}
                >
                  <h3 style={{ marginBottom: "16px" }}>{column.name}</h3>
                  <TaskForm columnId={column.id} onSubmit={handleCreateTask} />
                  {tasks.filter((t) => t.columnId === column.id).map((task, index) => (
                    <Draggable key={task.id} draggableId={task.id} index={index}>
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          style={{
                            ...provided.draggableProps.style,
                            marginBottom: "8px",
                            opacity: snapshot.isDragging ? 0.7 : 1,
                            zIndex: snapshot.isDragging ? 100 : 1,
                          }}
                        >
                          <TaskCard task={task} onDelete={handleDeleteTask} />
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          ))}
        </div>
      </DragDropContext>
    </div>
  );
}
