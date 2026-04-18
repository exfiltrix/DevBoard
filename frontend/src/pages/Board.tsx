import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { fetchBoard, createTask, deleteTask, updateTask } from "../store/tasksSlice";
import { TaskCard } from "../components/kanban/TaskCard";
import { AppDispatch, RootState } from "../store";

export function Board() {
  const { boardId } = useParams<{ boardId: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const token = useSelector((state: RootState) => state.auth.token);
  const { selectedBoard, tasks, loading } = useSelector(
    (state: RootState) => state.tasks
  );

  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [selectedColumnId, setSelectedColumnId] = useState("");

  useEffect(() => {
    if (boardId && token) {
      dispatch(fetchBoard({ boardId, token }));
    }
  }, [boardId, token, dispatch]);

  useEffect(() => {
    if (selectedBoard?.columns && selectedBoard.columns.length > 0) {
      setSelectedColumnId(selectedBoard.columns[0].id);
    }
  }, [selectedBoard]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle || !boardId || !token || !selectedColumnId) return;

    await dispatch(
      createTask({
        data: {
          title: newTaskTitle,
          boardId,
          columnId: selectedColumnId,
          priority: "MEDIUM",
          label: "FEATURE",
        },
        token,
      })
    );
    setNewTaskTitle("");
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!boardId || !token) return;
    await dispatch(deleteTask({ taskId, boardId, token }));
  };

  if (loading) return <div>Loading...</div>;
  if (!selectedBoard) return <div>Board not found</div>;

  const columnTasks = (columnId: string) =>
    tasks.filter((t) => t.columnId === columnId);

  return (
    <div style={{ padding: "20px" }}>
      <h1>{selectedBoard.name}</h1>

      <div style={{ marginBottom: "20px" }}>
        <form onSubmit={handleCreateTask}>
          <input
            type="text"
            placeholder="New task title"
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            style={{ marginRight: "8px", padding: "8px" }}
          />
          <select
            value={selectedColumnId}
            onChange={(e) => setSelectedColumnId(e.target.value)}
            style={{ marginRight: "8px", padding: "8px" }}
          >
            {selectedBoard.columns?.map((col) => (
              <option key={col.id} value={col.id}>
                {col.name}
              </option>
            ))}
          </select>
          <button type="submit" style={{ padding: "8px 16px" }}>
            Add Task
          </button>
        </form>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: "20px",
        }}
      >
        {selectedBoard.columns?.map((column) => (
          <div
            key={column.id}
            style={{
              background: "#f5f5f5",
              borderRadius: "8px",
              padding: "16px",
              minHeight: "400px",
            }}
          >
            <h3>{column.name}</h3>
            <div>
              {columnTasks(column.id).map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onDelete={handleDeleteTask}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
