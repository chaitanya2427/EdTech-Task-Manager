import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { withToken } from "../api/api";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "not-started", label: "Not Started" },
  { value: "in-progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
];

/* ── Icons ──────────────────────────────────────────────────── */
const CalendarIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

const TrashIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    <line x1="10" y1="11" x2="10" y2="17" />
    <line x1="14" y1="11" x2="14" y2="17" />
  </svg>
);

const EditIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);

const CloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const EmptyIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
  </svg>
);

const PlusIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

const LogoutIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);

const TeacherIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

export default function Dashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  const userId = localStorage.getItem("userId");

  const api = withToken(token);

  const [tasks, setTasks] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [teachersLoading, setTeachersLoading] = useState(false);
  const [selectedTeacherFilter, setSelectedTeacherFilter] = useState("all");

  const [userProfile, setUserProfile] = useState({
    name: localStorage.getItem("userName") || "",
    email: localStorage.getItem("userEmail") || "",
    teacherName: localStorage.getItem("teacherName") || "",
    teacherId: localStorage.getItem("teacherId") || "",
  });

  const [form, setForm] = useState({
    title: "",
    description: "",
    dueDate: "",
    progress: "not-started",
    teacherId: "",
  });
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [toast, setToast] = useState({ show: false, message: "", type: "" });

  // Edit modal state
  const [editingTask, setEditingTask] = useState(null);
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    dueDate: "",
    progress: "not-started",
    teacherId: "",
  });
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!token) navigate("/");
    loadTasks();
    fetchUserProfile();
    fetchTeachers();
    // eslint-disable-next-line
  }, []);

  const fetchUserProfile = async () => {
    try {
      const res = await api.get("/auth/me");
      if (res.data?.user) {
        const u = res.data.user;
        setUserProfile({
          name: u.name || "",
          email: u.email || "",
          teacherName: u.teacherName || "",
          teacherId: u.teacherId || "",
        });
        if (u.name) localStorage.setItem("userName", u.name);
        if (u.email) localStorage.setItem("userEmail", u.email);
        if (u.teacherName) localStorage.setItem("teacherName", u.teacherName);
      }
    } catch {
      // Fallback to localStorage data
    }
  };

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

  // Time-based greeting helper:
  // 12am (0) to 12 noon (12): Good Morning
  // 12 noon (12) to 4pm (16): Good Afternoon
  // 4pm (16) to 12am (24): Good Evening
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) {
      return "Good Morning";
    } else if (hour < 16) {
      return "Good Afternoon";
    } else {
      return "Good Evening";
    }
  };

  const showToast = (message, type = "error") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type: "" }), 3000);
  };

  const loadTasks = async () => {
    try {
      const res = await api.get("/tasks");
      setTasks(res.data.tasks || []);
    } catch (err) {
      showToast(err.response?.data?.message || "Could not load tasks");
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate("/");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const createTask = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await api.post("/tasks", {
        ...form,
        userId: userId,
      });
      setForm({ title: "", description: "", dueDate: "", progress: "not-started", teacherId: "" });
      showToast("Task created successfully!", "success");
      loadTasks();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to create task");
    } finally {
      setCreating(false);
    }
  };

  const deleteTask = async (id) => {
    if (!confirm("Delete this task?")) return;
    try {
      await api.delete(`/tasks/${id}`);
      showToast("Task deleted", "success");
      loadTasks();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to delete");
    }
  };

  const handleQuickStatusChange = async (task, newStatus) => {
    try {
      await api.put(`/tasks/${task._id}`, { progress: newStatus });
      setTasks((prev) =>
        prev.map((t) => (t._id === task._id ? { ...t, progress: newStatus } : t))
      );
      showToast("Status updated!", "success");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to update status");
    }
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setEditForm({
      title: task.title || "",
      description: task.description || "",
      dueDate: task.dueDate ? task.dueDate.split("T")[0] : "",
      progress: task.progress || "not-started",
      teacherId: task.teacherId?._id || task.teacherId || "",
    });
  };

  const closeEditModal = () => {
    setEditingTask(null);
  };

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const saveEditTask = async (e) => {
    e.preventDefault();
    if (!editingTask) return;
    setUpdating(true);
    try {
      await api.put(`/tasks/${editingTask._id}`, editForm);
      showToast("Task updated!", "success");
      closeEditModal();
      loadTasks();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to update task");
    } finally {
      setUpdating(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  // Filter by both status and teacher
  const filtered = tasks.filter((t) => {
    const matchesStatus = filter === "all" ? true : t.progress === filter;
    const taskTeacherId = t.teacherId?._id || t.teacherId || null;
    const matchesTeacher =
      selectedTeacherFilter === "all"
        ? true
        : selectedTeacherFilter === "unassigned"
        ? !taskTeacherId
        : String(taskTeacherId) === String(selectedTeacherFilter);
    return matchesStatus && matchesTeacher;
  });

  const formatDate = (dateStr) => {
    if (!dateStr) return "No due date";
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getTeacherDisplayName = (teacher) => {
    if (!teacher) return "Unknown Teacher";
    return teacher.name ? `${teacher.name} (${teacher.email})` : teacher.email;
  };

  return (
    <div className="page-wrapper perspective-scene">
      {/* 3D Floating Spatial Orbs */}
      <div className="spatial-orb orb-1" />
      <div className="spatial-orb orb-2" />
      <div className="spatial-orb orb-3" />

      <div className="container dashboard card-3d">
        {/* ── Top Bar ─────────────────────────────────────── */}
        <div className="topbar">
          <h2>Dashboard</h2>
          <div className="topbar-right">
            <span className="role-badge">{role}</span>
            <button
              id="logout-btn"
              className="small btn-secondary"
              onClick={handleLogout}
            >
              <LogoutIcon />
              Logout
            </button>
          </div>
        </div>

        {/* ── Greeting Banner ─────────────────────────────── */}
        <div className="greeting-banner">
          <div className="greeting-content">
            <div className="greeting-text">
              {getGreeting()}, <span className="greeting-highlight">{userProfile.name || (role === "teacher" ? "Teacher" : "Student")}</span>!
            </div>
            <div className="greeting-subtext">
              {role === "teacher"
                ? "Manage and review learning tasks for your students"
                : "Organize and complete your tasks across all your teachers"}
            </div>
          </div>

          <div className="teacher-tag">
            <TeacherIcon />
            <span>Available Teachers: <strong>{teachers.length}</strong></span>
          </div>
        </div>



        {/* ── Create Task Section ─────────────────────────── */}
        <div className="section">
          <div className="create-section">
            <h3 style={{ marginBottom: 16 }}>Create New Task</h3>
            <form onSubmit={createTask} id="create-task-form">
              <div className="form-group full-width">
                <input
                  id="task-title"
                  name="title"
                  placeholder="Task title"
                  value={form.title}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group full-width">
                <textarea
                  id="task-description"
                  name="description"
                  placeholder="Add a description…"
                  value={form.description}
                  onChange={handleChange}
                />
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="task-due-date">Due Date</label>
                  <input
                    id="task-due-date"
                    type="date"
                    name="dueDate"
                    value={form.dueDate}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="task-progress">Progress</label>
                  <select
                    id="task-progress"
                    name="progress"
                    value={form.progress}
                    onChange={handleChange}
                  >
                    <option value="not-started">Not Started</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>

              {/* Teacher Selection Dropdown while creating task */}
              {role === "student" && (
                <div className="form-group full-width">
                  <label className="form-label" htmlFor="task-teacher">
                    Assign to Teacher <span style={{ opacity: 0.6 }}>(Which teacher's task is this?)</span>
                  </label>
                  <select
                    id="task-teacher"
                    name="teacherId"
                    value={form.teacherId}
                    onChange={handleChange}
                  >
                    <option value="">No specific teacher (General task)</option>
                    {teachers.map((t) => (
                      <option key={t._id} value={t._id}>
                        {getTeacherDisplayName(t)}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <button id="create-task-btn" type="submit" className="btn-3d" disabled={creating}>
                {creating ? <span className="spinner" /> : <PlusIcon />}
                {creating ? "Creating…" : "Add Task"}
              </button>
            </form>
          </div>
        </div>

        {/* ── Filter Bar ──────────────────────────────────── */}
        <div className="section">
          <div className="section-header">
            <h3>Your Tasks</h3>
            <span className="task-count">
              {filtered.length} {filtered.length === 1 ? "task" : "tasks"}
            </span>
          </div>

          <div className="filter-bar">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                className={`filter-btn ${filter === f.value ? "active" : ""}`}
                onClick={() => setFilter(f.value)}
                id={`filter-${f.value}`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* ── Task List ──────────────────────────────────── */}
          {loading ? (
            <div className="empty-state">
              <span className="spinner" style={{ margin: "0 auto" }} />
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <EmptyIcon />
              </div>
              <p>
                {filter === "all"
                  ? "No tasks found. Create a task above!"
                  : `No ${filter.replace("-", " ")} tasks found`}
              </p>
            </div>
          ) : (
            <div className="task-list">
              {filtered.map((task) => {
                const assignedTeacher = task.teacherId;
                return (
                  <div className="task" key={task._id} id={`task-${task._id}`}>
                    <div className="row">
                      <div className="task-info">
                        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
                          <h4 className="task-title" style={{ margin: 0 }}>{task.title}</h4>
                          {assignedTeacher && (
                            <span className="task-teacher-badge" title={`Teacher: ${assignedTeacher.email}`}>
                              <TeacherIcon />
                              {assignedTeacher.name || assignedTeacher.email}
                            </span>
                          )}
                        </div>

                        {/* Interactive Status Selector */}
                        <select
                          className={`task-status-select ${task.progress}`}
                          value={task.progress}
                          onChange={(e) => handleQuickStatusChange(task, e.target.value)}
                          title="Change task status"
                          id={`status-select-${task._id}`}
                        >
                          <option value="not-started">● Not Started</option>
                          <option value="in-progress">● In Progress</option>
                          <option value="completed">● Completed</option>
                        </select>
                      </div>

                      <div className="task-actions">
                        {/* Edit Button */}
                        <button
                          type="button"
                          className="btn-icon btn-edit"
                          onClick={() => openEditModal(task)}
                          title="Edit task"
                          id={`edit-${task._id}`}
                          aria-label="Edit task"
                        >
                          <EditIcon />
                        </button>

                        {/* Dustbin / Delete Button */}
                        <button
                          type="button"
                          className="btn-icon btn-danger"
                          onClick={() => deleteTask(task._id)}
                          title="Delete task"
                          id={`delete-${task._id}`}
                          aria-label="Delete task"
                        >
                          <TrashIcon />
                        </button>
                      </div>
                    </div>

                    {task.description && (
                      <p className="task-description">{task.description}</p>
                    )}
                    <div className="task-meta">
                      <div className="task-meta-item">
                        <CalendarIcon />
                        <span>{formatDate(task.dueDate)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ── Edit Task Modal ───────────────────────────────── */}
      {editingTask && (
        <div className="modal-backdrop" onClick={closeEditModal}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Edit Task</h3>
              <button
                type="button"
                className="btn-icon"
                onClick={closeEditModal}
                aria-label="Close modal"
              >
                <CloseIcon />
              </button>
            </div>

            <form onSubmit={saveEditTask} id="edit-task-form">
              <div className="form-group full-width">
                <label className="form-label" htmlFor="edit-task-title">Title</label>
                <input
                  id="edit-task-title"
                  name="title"
                  value={editForm.title}
                  onChange={handleEditChange}
                  required
                />
              </div>

              <div className="form-group full-width">
                <label className="form-label" htmlFor="edit-task-description">Description</label>
                <textarea
                  id="edit-task-description"
                  name="description"
                  value={editForm.description}
                  onChange={handleEditChange}
                />
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="edit-task-due-date">Due Date</label>
                  <input
                    id="edit-task-due-date"
                    type="date"
                    name="dueDate"
                    value={editForm.dueDate}
                    onChange={handleEditChange}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="edit-task-progress">Status</label>
                  <select
                    id="edit-task-progress"
                    name="progress"
                    value={editForm.progress}
                    onChange={handleEditChange}
                  >
                    <option value="not-started">Not Started</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>

              {role === "student" && (
                <div className="form-group full-width">
                  <label className="form-label" htmlFor="edit-task-teacher">Teacher</label>
                  <select
                    id="edit-task-teacher"
                    name="teacherId"
                    value={editForm.teacherId}
                    onChange={handleEditChange}
                  >
                    <option value="">No specific teacher (General task)</option>
                    {teachers.map((t) => (
                      <option key={t._id} value={t._id}>
                        {getTeacherDisplayName(t)}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="small btn-secondary"
                  onClick={closeEditModal}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="small"
                  disabled={updating}
                  id="save-task-btn"
                >
                  {updating ? <span className="spinner" /> : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast */}
      <div className={`toast ${toast.type} ${toast.show ? "show" : ""}`}>
        {toast.message}
      </div>
    </div>
  );
}