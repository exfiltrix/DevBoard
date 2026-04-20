import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams, Link } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { fetchMetrics, clearMetrics } from "../store/metricsSlice.ts";
import type { AppDispatch, RootState } from "../store";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"];

export function Metrics() {
  const { boardId } = useParams<{ boardId: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const token = useSelector((state: RootState) => state.auth.token);
  const { data, loading, error } = useSelector((state: RootState) => state.metrics);

  useEffect(() => {
    if (boardId && token) {
      dispatch(fetchMetrics({ boardId, token }));
    }
    return () => {
      dispatch(clearMetrics());
    };
  }, [boardId, token, dispatch]);

  if (loading) return <div style={{ padding: "40px", textAlign: "center" }}><h2>Loading metrics...</h2></div>;
  if (error) return <div style={{ padding: "40px", textAlign: "center", color: "red" }}><h2>Error: {error}</h2></div>;
  if (!data) return null;

  const pieData = Object.entries(data.throughput).map(([name, value]) => ({ name, value }));

  return (
    <div style={{ padding: "40px", maxWidth: "1200px", margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px" }}>
        <h1 style={{ margin: 0 }}>Board Metrics</h1>
        <Link to={`/boards/${boardId}`} style={{ color: "#0366d6", textDecoration: "none" }}>← Back to Board</Link>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "20px", marginBottom: "40px" }}>
        <div style={{ background: "#fff", padding: "24px", borderRadius: "8px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)", textAlign: "center" }}>
          <div style={{ color: "#666", fontSize: "14px", marginBottom: "8px" }}>Velocity (last 7 days)</div>
          <div style={{ fontSize: "36px", fontWeight: "bold", color: "#2ea44f" }}>{data.velocity}</div>
          <div style={{ fontSize: "12px", color: "#999" }}>tasks completed</div>
        </div>
        <div style={{ background: "#fff", padding: "24px", borderRadius: "8px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)", textAlign: "center" }}>
          <div style={{ color: "#666", fontSize: "14px", marginBottom: "8px" }}>Avg. Cycle Time</div>
          <div style={{ fontSize: "36px", fontWeight: "bold", color: "#0088FE" }}>{data.avgCycleTime}h</div>
          <div style={{ fontSize: "12px", color: "#999" }}>per task</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(500px, 1fr))", gap: "32px" }}>
        {/* Velocity History */}
        <div style={{ background: "#fff", padding: "24px", borderRadius: "8px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
          <h3>Velocity History</h3>
          <div style={{ height: "300px" }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.history}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="snapshotDate" tickFormatter={(str) => new Date(str).toLocaleDateString()} />
                <YAxis />
                <Tooltip labelFormatter={(str) => new Date(str).toLocaleDateString()} />
                <Bar dataKey="velocity" fill="#2ea44f" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Cycle Time History */}
        <div style={{ background: "#fff", padding: "24px", borderRadius: "8px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
          <h3>Cycle Time Trend (hours)</h3>
          <div style={{ height: "300px" }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.history}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="snapshotDate" tickFormatter={(str) => new Date(str).toLocaleDateString()} />
                <YAxis />
                <Tooltip labelFormatter={(str) => new Date(str).toLocaleDateString()} />
                <Line type="monotone" dataKey="avgCycleTime" stroke="#0088FE" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Throughput Pie */}
        <div style={{ background: "#fff", padding: "24px", borderRadius: "8px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
          <h3>Task Distribution</h3>
          <div style={{ height: "300px" }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
