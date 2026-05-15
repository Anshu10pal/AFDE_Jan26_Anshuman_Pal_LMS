import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import { toast } from "react-toastify";
import libraryBg from "../assets/library.png";

export default function Login() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await API.post("/auth/login", { identifier, password });
      const data = res.data;
      login(data.access_token, { name: data.name, role: data.role, lms_id: data.lms_id });
      toast.success(`Welcome, ${data.name}!`);
      navigate(data.role === "admin" ? "/dashboard" : "/borrower-dashboard");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-bg" style={{ backgroundImage: `url(${libraryBg})` }}>
      {/* Dark overlay */}
      <div className="login-overlay" />

      {/* Centered card */}
      <div className="login-center-card">

        {/* Brand */}
        <div className="login-brand-center">
          <span className="login-brand-icon">📖</span>
          <h1 className="login-brand-name">LibraryMS</h1>
        </div>

        <p className="login-tagline-center">Your gateway to knowledge</p>

        <form onSubmit={handleSubmit} className="form" style={{ marginTop: 28 }}>
          <div className="field-group">
            <label className="field-label-light">Email or LMS ID</label>
            <input
              className="input input-dark"
              placeholder="admin@library.com or LMS0001"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
            />
          </div>

          <div className="field-group">
            <label className="field-label-light">Password</label>
            <input
              className="input input-dark"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-accent btn-full"
            disabled={loading}
            style={{ marginTop: 8 }}
          >
            {loading ? "Signing in..." : "Sign In →"}
          </button>
        </form>

        <div className="login-roles">
          <div className="login-role-pill">
            <span className="role-icon">🏛️</span>
            <div>
              <div className="role-title">Admin</div>
              <div className="role-sub">admin@library.com · Admin@123</div>
            </div>
          </div>
          <div className="login-role-pill">
            <span className="role-icon">👤</span>
            <div>
              <div className="role-title">Borrower</div>
              <div className="role-sub">LMS0001 · Password@123</div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
