import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/auth/login", form);
      const { token, role, userId, teacherId } = res.data;
      localStorage.setItem("token", token);
      localStorage.setItem("role", role);
      localStorage.setItem("userId", userId);
      if (teacherId) localStorage.setItem("teacherId", teacherId);
      navigate("/dashboard");
    } catch (err) {
      alert(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="container">
      <h2>Login</h2>
      <form onSubmit={submit}>
        <input name="email" placeholder="Email" value={form.email} onChange={handleChange} required />
        <div style={{height:12}}/>
        <input type="password" name="password" placeholder="Password" value={form.password} onChange={handleChange} required />
        <div style={{height:12}}/>
        <button type="submit">Login</button>
      </form>
      <p style={{marginTop:10}}>
        Don't have an account? <span className="link" onClick={() => navigate("/signup")}>Signup</span>
      </p>
    </div>
  );
}