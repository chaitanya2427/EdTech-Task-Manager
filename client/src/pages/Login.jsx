import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import CurtainsMixed from "../components/CurtainsMixed";

/* ── Icons ─────────────────────────────────────────────────── */
const EyeIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const EyeOffIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
    <line x1="1" y1="1" x2="23" y2="23" />
    <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
  </svg>
);

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [toast, setToast] = useState({ show: false, message: "", type: "" });
  const [curtainsActive, setCurtainsActive] = useState(false);

  // 3D Tilt perspective on mouse move
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    // Subtle 3D tilt
    const rotX = -(y / (rect.height / 2)) * 7;
    const rotY = (x / (rect.width / 2)) * 7;
    setTilt({ x: rotX, y: rotY });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const showToast = (message, type = "error") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type: "" }), 3000);
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/auth/login", form);
      const { token, role, userId, teacherId, name, email, teacherName } = res.data;
      localStorage.setItem("token", token);
      localStorage.setItem("role", role);
      localStorage.setItem("userId", userId);
      if (name) localStorage.setItem("userName", name);
      if (email) localStorage.setItem("userEmail", email);
      if (teacherId) localStorage.setItem("teacherId", teacherId);
      if (teacherName) localStorage.setItem("teacherName", teacherName);

      // Trigger Motion.dev inspired Curtains: Mixed theatrical transition
      setCurtainsActive(true);
    } catch (err) {
      showToast(err.response?.data?.message || "Login failed");
      setLoading(false);
    }
  };

  const handleCurtainCovered = () => {
    // Navigate while screen is masked by curtains
    navigate("/dashboard");
  };

  const handleCurtainComplete = () => {
    setCurtainsActive(false);
  };

  return (
    <div className="page-wrapper perspective-scene">
      {/* 3D Floating Spatial Orbs */}
      <div className="spatial-orb orb-1" />
      <div className="spatial-orb orb-2" />
      <div className="spatial-orb orb-3" />

      {/* Theatrical Curtains: Mixed Transition */}
      <CurtainsMixed
        active={curtainsActive}
        onCovered={handleCurtainCovered}
        onComplete={handleCurtainComplete}
      />

      <div
        className="container card-3d"
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateZ(10px)`,
        }}
      >
        {/* 3D Reflection Glare */}
        <div
          className="card-3d-glare"
          style={{
            transform: `translate(${tilt.y * 12}px, ${tilt.x * 12}px)`,
          }}
        />

        {/* Logo */}
        <div className="auth-header element-3d">
          <div className="auth-logo logo-3d">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
              <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
            </svg>
          </div>
          <h2 className="auth-title">Welcome back</h2>
          <p className="auth-subtitle">Sign in to your EdTech account</p>
        </div>

        {/* Form */}
        <form onSubmit={submit} id="login-form" className="element-3d">
          <div className="form-group">
            <label className="form-label" htmlFor="login-email">Email</label>
            <input
              id="login-email"
              name="email"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              required
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="login-password">Password</label>
            <div className="password-wrapper">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                tabIndex={-1}
              >
                {showPassword ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </div>
          </div>

          <button id="login-submit" type="submit" className="btn-3d" disabled={loading}>
            {loading ? <span className="spinner" /> : null}
            {loading ? "Signing in…" : "Sign In"}
          </button>
        </form>

        <div className="auth-footer element-3d">
          Don't have an account?{" "}
          <span className="link" onClick={() => navigate("/signup")}>
            Create one
          </span>
        </div>
      </div>

      {/* Toast */}
      <div className={`toast ${toast.type} ${toast.show ? "show" : ""}`}>
        {toast.message}
      </div>
    </div>
  );
}