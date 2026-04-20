import { useState } from "react";
import type { TaskDTO } from "../../types/index";

interface TaskCardProps {
  task: TaskDTO;
  onDelete?: (taskId: string) => void;
}

const priorityColors: Record<string, string> = {
  LOW: "#ccc",
  MEDIUM: "#ffc107",
  HIGH: "#ff9800",
  URGENT: "#f44336",
};

const labelBgColors: Record<string, string> = {
  FEATURE: "#e3f2fd",
  BUG: "#fff3e0",
  CHORE: "#f3e5f5",
};

export function TaskCard({ task, onDelete }: TaskCardProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (onDelete) {
      setIsDeleting(true);
      try {
        await onDelete(task.id);
      } catch (error) {
        setIsDeleting(false);
      }
    }
  };

  return (
    <div
      style={{
        background: labelBgColors[task.label] || "#fff",
        border: `2px solid ${priorityColors[task.priority] || "#999"}`,
        borderRadius: "4px",
        padding: "12px",
        marginBottom: "8px",
        cursor: isDeleting ? "not-allowed" : "grab",
        userSelect: "none",
        opacity: isDeleting ? 0.6 : 1,
      }}
    >
      <div style={{ fontWeight: "bold", marginBottom: "4px" }}>{task.title}</div>
      {task.description && (
        <div style={{ fontSize: "12px", color: "#666", marginBottom: "4px" }}>
          {task.description}
        </div>
      )}
      <div style={{ display: "flex", gap: "8px", fontSize: "11px" }}>
        <span style={{ background: "#fff", padding: "2px 6px", borderRadius: "2px" }}>
          {task.label}
        </span>
        <span style={{ color: "#999" }}>{task.priority}</span>
        {task.githubIssueId && (
          <span style={{ color: "#0366d6" }}># {task.githubIssueId}</span>
        )}
      </div>
      {onDelete && (
        <button
          onClick={handleDelete}
          disabled={isDeleting}
          style={{
            marginTop: "8px",
            padding: "4px 8px",
            fontSize: "12px",
            background: isDeleting ? "#ccc" : "#f44336",
            color: "white",
            border: "none",
            borderRadius: "2px",
            cursor: isDeleting ? "not-allowed" : "pointer",
          }}
        >
          {isDeleting ? "Deleting..." : "Delete"}
        </button>
      )}
    </div>
  );
}
