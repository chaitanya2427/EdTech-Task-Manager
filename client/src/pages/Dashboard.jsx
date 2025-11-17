import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { withToken } from "../api/api";

export default function Dashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  const userId = localStorage.getItem("userId");
  const teacherId = localStorage.getItem("teacherId") || null;

  const api = withToken(token);

  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState({ title: "", description: "", dueDate: "", progress: "not-started" });
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    if (!token) navigate("/");
    loadTasks();
    // eslint-disable-next-line
  }, []);

  const loadTasks = async () => {
    try {
      const res = await api.get("/tasks");
      setTasks(res.data.tasks || []);
    } catch (err) {
      alert(err.response?.data?.message || "Could not load tasks");
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate("/");
      }
    }
  };

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const createTask = async (e) => {
    e.preventDefault();
    try {
      await api.post("/tasks", {
        ...form,
        userId: userId
      });
      setForm({ title: "", description: "", dueDate: "", progress: "not-started" });
      loadTasks();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to create");
    }
  };

  const deleteTask = async (id) => {
    if (!confirm("Delete this task?")) return;
    await api.delete(`/tasks/${id}`);
    loadTasks();
  };

  const filtered = tasks.filter(t => filter === "all" ? true : t.progress === filter);

  return (
    <div className="container">
      <div className="topbar">
        <h2>Dashboard</h2>
        <div>
          <strong>{role}</strong>
          <button className="small" style={{marginLeft:10}} onClick={() => { localStorage.clear(); navigate("/"); }}>Logout</button>
        </div>
      </div>

      <p>Role: <strong>{role}</strong>{role === "student" && teacherId ? ` • Teacher: ${teacherId}` : ''}</p>

      <hr />

      <h3>Create Task</h3>
      <form onSubmit={createTask}>
        <input name="title" placeholder="Title" value={form.title} onChange={handleChange} required />
        <div style={{height:8}}/>
        <textarea name="description" placeholder="Description" value={form.description} onChange={handleChange} />
        <div style={{height:8}}/>
        <input type="date" name="dueDate" value={form.dueDate} onChange={handleChange} />
        <div style={{height:8}}/>
        <select name="progress" value={form.progress} onChange={handleChange}>
          <option value="not-started">Not Started</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
        <div style={{height:8}}/>
        <button type="submit">Add Task</button>
      </form>

      <hr />

      <div style={{display:'flex', gap:8, alignItems:'center'}}>
        <div>Filter:</div>
        <select value={filter} onChange={(e)=>setFilter(e.target.value)}>
          <option value="all">All</option>
          <option value="not-started">Not Started</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <h3 style={{marginTop:12}}>Tasks</h3>
      {filtered.length === 0 && <p>No tasks found</p>}
      {filtered.map(task => (
        <div className="task" key={task._id}>
          <div className="row">
            <div>
              <h4 style={{margin:0}}>{task.title}</h4>
              <div style={{fontSize:12, color:'#666'}}>Progress: {task.progress}</div>
            </div>
            <div className="flex">
              <button className="small" onClick={() => deleteTask(task._id)}>Delete</button>
            </div>
          </div>
          <p style={{marginTop:8}}>{task.description}</p>
          <div style={{fontSize:12, color:'#444'}}>Due: {task.dueDate ? (new Date(task.dueDate)).toLocaleDateString() : '—'}</div>
        </div>
      ))}
    </div>
  );
}