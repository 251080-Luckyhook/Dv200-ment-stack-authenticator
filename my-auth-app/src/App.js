import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, useNavigate, Link } from "react-router-dom";
import axios from "axios";

const API = "http://localhost:5000/api";

// ─── REGISTER PAGE ─────────────────────────────────────────────
function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async () => {
    setError(""); setMessage(""); setLoading(true);
    try {
      const res = await axios.post(`${API}/auth/register`, { email, password });
      setMessage(res.data.message);
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
    setLoading(false);
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>Create Account</h2>
        <input
          style={styles.input}
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />
        <input
          style={styles.input}
          placeholder="Password (min 6 characters)"
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
        />
        <button
          style={styles.button}
          onClick={handleRegister}
          disabled={loading}
        >
          {loading ? "Creating account..." : "Register"}
        </button>
        {message && <p style={styles.success}>{message}</p>}
        {error && <p style={styles.errorMsg}>{error}</p>}
        <p style={styles.link}>
          Already have an account? <Link to="/login">Login here</Link>
        </p>
      </div>
    </div>
  );
}

// ─── LOGIN PAGE ────────────────────────────────────────────────
function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {
    setError(""); setMessage(""); setLoading(true);
    try {
      const res = await axios.post(`${API}/auth/login`, { email, password });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("userEmail", email);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid credentials");
    }
    setLoading(false);
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>Welcome Back</h2>
        <input
          style={styles.input}
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />
        <input
          style={styles.input}
          placeholder="Password"
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
        />
        <button
          style={styles.button}
          onClick={handleLogin}
          disabled={loading}
        >
          {loading ? "Logging in..." : "Login"}
        </button>
        {message && <p style={styles.success}>{message}</p>}
        {error && <p style={styles.errorMsg}>{error}</p>}
        <p style={styles.link}>
          No account? <Link to="/">Register here</Link>
        </p>
      </div>
    </div>
  );
}

// ─── DASHBOARD PAGE ────────────────────────────────────────────
function Dashboard() {
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const email = localStorage.getItem("userEmail");

  useEffect(() => {
    if (!token) { navigate("/login"); return; }
    axios
      .get(`${API}/activity/mine`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then(res => setLogs(res.data))
      .catch(() => { setError("Session expired. Please log in again."); });
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userEmail");
    navigate("/login");
  };

  const actionColors = {
    login: "#22c55e",
    register: "#3b82f6",
    failed_login: "#ef4444",
  };

  return (
    <div style={styles.page}>
      <div style={{ ...styles.card, maxWidth: 600 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h2 style={styles.title}>Dashboard</h2>
            <p style={{ color: "#888", marginTop: -12, marginBottom: 20, fontSize: 14 }}>
              Logged in as <strong>{email}</strong>
            </p>
          </div>
          <button style={styles.logoutBtn} onClick={handleLogout}>Logout</button>
        </div>

        <h3 style={{ marginBottom: 12, fontSize: 16 }}>Your Activity Log</h3>
        {error && <p style={styles.errorMsg}>{error}</p>}
        {logs.length === 0 && !error && (
          <p style={{ color: "#888", fontSize: 14 }}>No activity recorded yet.</p>
        )}
        {logs.map(log => (
          <div key={log._id} style={styles.logItem}>
            <span
              style={{
                ...styles.badge,
                background: actionColors[log.action] || "#888",
              }}
            >
              {log.action.replace("_", " ")}
            </span>
            <span style={{ fontSize: 13, color: "#555" }}>
              {new Date(log.createdAt).toLocaleString()}
            </span>
            <span style={{ fontSize: 12, color: "#aaa", marginLeft: "auto" }}>
              IP: {log.ipAddress}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── STYLES ────────────────────────────────────────────────────
const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#1b0a66",
    fontFamily: "'Segoe UI', sans-serif",
  },
  card: {
    background: "#ffffff",
    padding: "40px 36px",
    borderRadius: 12,
    boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
    width: "100%",
    maxWidth: 400,
  },
  title: {
    marginBottom: 24,
    fontSize: 22,
    fontWeight: 600,
    color: "#111",
  },
  input: {
    display: "block",
    width: "100%",
    padding: "10px 14px",
    marginBottom: 14,
    border: "1px solid #ddd",
    borderRadius: 8,
    fontSize: 14,
    boxSizing: "border-box",
    outline: "none",
  },
  button: {
    width: "100%",
    padding: "11px 0",
    background: "#111",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    fontSize: 15,
    fontWeight: 600,
    cursor: "pointer",
    marginTop: 4,
    marginBottom: 16,
  },
  logoutBtn: {
    padding: "8px 16px",
    background: "#fee2e2",
    color: "#dc2626",
    border: "none",
    borderRadius: 8,
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
  },
  success: { color: "#16a34a", fontSize: 14, marginTop: 8 },
  errorMsg: { color: "#dc2626", fontSize: 14, marginTop: 8 },
  link: { textAlign: "center", fontSize: 13, color: "#666", marginTop: 8 },
  logItem: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "10px 0",
    borderBottom: "1px solid #f0f0f0",
  },
  badge: {
    padding: "3px 10px",
    borderRadius: 20,
    color: "#fff",
    fontSize: 12,
    fontWeight: 600,
    textTransform: "uppercase",
    whiteSpace: "nowrap",
  },
};

// ─── APP ROUTER ────────────────────────────────────────────────
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </BrowserRouter>
  );
}