import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";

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

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
    teacherId: "",
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [teachers, setTeachers] = useState([]);
  const [teachersLoading, setTeachersLoading] = useState(false);
  const [toast, setToast] = useState({ show: false, message: "", type: "" });

  // Fetch teachers list when role is student
  useEffect(() => {
    if (form.role === "student") {
      fetchTeachers();
    }
  }, [form.role]);

  const fetchTeachers = async () => {
    setTeachersLoading(true);
    try {
      const res = await api.get("/auth/teachers");
      setTeachers(res.data.teachers || []);
    } catch {
      setTeachers([]);
    } finally {
      setTeachersLoading(false);
    }
  };

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const showToast = (message, type = "error") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type: "" }), 3000);
  };

  const submit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      showToast("Please enter your name");
      return;
    }

    if (form.role === "student" && !form.teacherId) {
      showToast("Please select a teacher");
      return;
    }

    setLoading(true);
    try {
      await api.post("/auth/signup", form);
      showToast("Account created! Redirecting to login…", "success");
      setTimeout(() => navigate("/"), 1000);
    } catch (err) {
      showToast(err.response?.data?.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper perspective-scene">
      {/* 3D Floating Spatial Orbs */}
      <div className="spatial-orb orb-1" />
      <div className="spatial-orb orb-2" />
      <div className="spatial-orb orb-3" />

      <div className="container card-3d">
        {/* Logo */}
        <div className="auth-header element-3d">
          <div className="auth-logo logo-3d">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <line x1="19" y1="8" x2="19" y2="14" />
              <line x1="22" y1="11" x2="16" y2="11" />
            </svg>
          </div>
          <h2 className="auth-title">Create account</h2>
          <p className="auth-subtitle">Join EdTech to manage your learning tasks</p>
        </div>

        {/* Form */}
        <form onSubmit={submit} id="signup-form" className="element-3d">
          <div className="form-group">
            <label className="form-label" htmlFor="signup-name">Full Name</label>
            <input
              id="signup-name"
              name="name"
              type="text"
              placeholder="e.g. Alex Johnson"
              value={form.name}
              onChange={handle}
              required
              autoComplete="name"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="signup-email">Email</label>
            <input
              id="signup-email"
              name="email"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handle}
              required
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="signup-password">Password</label>
            <div className="password-wrapper">
              <input
                id="signup-password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Minimum 6 characters"
                value={form.password}
                onChange={handle}
                required
                autoComplete="new-password"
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

          <div className="form-group">
            <label className="form-label" htmlFor="signup-role">Role</label>
            <select
              id="signup-role"
              name="role"
              value={form.role}
              onChange={handle}
            >
              <option value="student">Student</option>
              <option value="teacher">Teacher</option>
            </select>
          </div>

          {form.role === "student" && (
            <div className="form-group" style={{ animation: "taskSlideIn 0.3s ease both" }}>
              <label className="form-label" htmlFor="signup-teacherid">Assign Teacher</label>
              {teachersLoading ? (
                <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 0" }}>
                  <span className="spinner" />
                  <span style={{ fontSize: "0.85rem", color: "var(--text-tertiary)" }}>Loading teachers…</span>
                </div>
              ) : teachers.length === 0 ? (
                <div className="info-strip" style={{ margin: 0 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  <span>No teachers found. A teacher account must be created first.</span>
                </div>
              ) : (
                <select
                  id="signup-teacherid"
                  name="teacherId"
                  value={form.teacherId}
                  onChange={handle}
                  required
                >
                  <option value="">Select a teacher…</option>
                  {teachers.map((t) => (
                    <option key={t._id} value={t._id}>
                      {t.name ? `${t.name} (${t.email})` : t.email}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          <button
            id="signup-submit"
            type="submit"
            className="btn-3d"
            disabled={loading || (form.role === "student" && teachers.length === 0)}
          >
            {loading ? <span className="spinner" /> : null}
            {loading ? "Creating account…" : "Create Account"}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account?{" "}
          <span className="link" onClick={() => navigate("/")}>
            Sign in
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