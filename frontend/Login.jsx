import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import EmojiGrid from "./EmojiGrid";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [emojiCode, setEmojiCode] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/login",
        { ...form, emojiCode }
      );
      // Store token for protected routes
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      setMessage("Login successful! Redirecting...");
      setTimeout(() => navigate("/activity"), 1500);
    } catch (err) {
      setMessage(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div style={{ maxWidth: 420, margin: "60px auto", padding: "0 16px" }}>
      <h2>Sign in</h2>

      <input type="email" placeholder="Email"
        value={form.email}
        onChange={e => setForm({ ...form, email: e.target.value })}
        style={{ display:"block", width:"100%", padding:"10px",
                 margin:"16px 0 8px", border:"1px solid #ddd",
                 borderRadius:"8px" }} />

      <input type="password" placeholder="Password"
        value={form.password}
        onChange={e => setForm({ ...form, password: e.target.value })}
        style={{ display:"block", width:"100%", padding:"10px",
                 margin:"0 0 16px", border:"1px solid #ddd",
                 borderRadius:"8px" }} />

      <p style={{ fontWeight:500, marginBottom:8 }}>
        Enter your emoji code in the correct order
      </p>
      <EmojiGrid onSequenceChange={setEmojiCode} maxLength={4} />

      <button onClick={handleLogin}
        style={{ width:"100%", padding:"12px",
                 background:"#534AB7", color:"white", border:"none",
                 borderRadius:"8px", marginTop:"16px", fontSize:"15px",
                 cursor:"pointer" }}>
        Sign in
      </button>

      {message && (
        <p style={{ marginTop:12, fontSize:13,
                    color: message.includes("success") ? "green" : "red" }}>
          {message}
        </p>
      )}

      <div style={{ marginTop:16, fontSize:13, textAlign:"center" }}>
        <div style={{ marginBottom:8 }}>
          No account? <a href="/register">Register here</a>
        </div>
        <button
          type="button"
          onClick={() => window.location.assign("/register")}
          style={{
            width: "100%",
            padding: "10px 12px",
            background: "transparent",
            color: "#534AB7",
            border: "1px solid #534AB7",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "14px",
          }}
        >
          Go to Register
        </button>
      </div>
    </div>
  );
}