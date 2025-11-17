import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "", role: "student", teacherId: "" });

  const handle = e => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/auth/signup", form);
      alert("Signup successful! Please login.");
      navigate("/");
    } catch (err) {
      alert(err.response?.data?.message || "Signup failed");
    }
  };

  return (
    <div className="container">
      <h2>Signup</h2>
      <form onSubmit={submit}>
        <input name="email" placeholder="Email" value={form.email} onChange={handle} required />
        <div style={{height:12}}/>
        <input type="password" name="password" placeholder="Password (min 6)" value={form.password} onChange={handle} required />
        <div style={{height:12}}/>
        <select name="role" value={form.role} onChange={handle}>
          <option value="student">Student</option>
          <option value="teacher">Teacher</option>
        </select>
        {form.role === "student" && (
          <>
            <div style={{height:12}}/>
            <input name="teacherId" placeholder="Teacher ID (paste teacher _id here)" value={form.teacherId} onChange={handle} required />
          </>
        )}
        <div style={{height:12}}/>
        <button type="submit">Signup</button>
      </form>
    </div>
  );
}