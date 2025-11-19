import { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "sonner";

import {
  LogOut,
  UserPlus,
  Search,
  Briefcase,
  Users,
  CheckCircle,
  Clock,
  TrendingUp,
  Trash2,
} from "lucide-react";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Dashboard({ setIsAuthenticated }) {
  const [candidates, setCandidates] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    reviewed: 0,
    hired: 0,
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    job_title: "",
    resume: null,
  });

  const token = localStorage.getItem("token");
  const axiosConfig = { headers: { Authorization: `Bearer ${token}` } };

  // Fetching data
  useEffect(() => {
    fetchCandidates();
    fetchStats();
  }, [searchTerm, statusFilter]);

  const fetchCandidates = async () => {
    setLoading(true);
    try {
      const params = {};
      if (searchTerm) params.search = searchTerm;
      if (statusFilter) params.status_filter = statusFilter;

      const response = await axios.get(`${API}/candidates`, {
        params,
        ...axiosConfig,
      });
      setCandidates(response.data);
    } catch {
      toast.error("Failed to fetch candidates");
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/candidates/stats`, axiosConfig);
      setStats(response.data);
    } catch {
      console.error("Stats error");
    }
  };

  // Submit new candidate
  const handleSubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append("name", formData.name);
    fd.append("email", formData.email);
    fd.append("phone", formData.phone);
    fd.append("job_title", formData.job_title);
    if (formData.resume) fd.append("resume", formData.resume);

    try {
      await axios.post(`${API}/candidates`, fd, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });
      toast.success("Candidate referred successfully!");
      setDialogOpen(false);
      setFormData({
        name: "",
        email: "",
        phone: "",
        job_title: "",
        resume: null,
      });
      fetchCandidates();
      fetchStats();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to refer candidate");
    }
  };

  // Update status
  const handleStatusUpdate = async (id, status) => {
    try {
      await axios.put(
        `${API}/candidates/${id}/status`,
        { status },
        axiosConfig
      );
      toast.success(`Status updated to ${status}`);
      fetchCandidates();
      fetchStats();
    } catch {
      toast.error("Failed to update status");
    }
  };

  // Delete
  const handleDelete = async (id) => {
    if (!confirm("Delete this candidate?")) return;
    try {
      await axios.delete(`${API}/candidates/${id}`, axiosConfig);
      toast.success("Candidate deleted");
      fetchCandidates();
      fetchStats();
    } catch {
      toast.error("Failed to delete");
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setIsAuthenticated(false);
    toast.success("Logged out");
  };

  return (
    <div className="dashboard-container">

      {/* HEADER */}
      <header className="header">
        <div className="header-inner">
          <div>
            <h1 className="app-title">ReferHub</h1>
            <p className="app-subtitle">Candidate Referral Dashboard</p>
          </div>

          <div className="header-actions">
            <button className="btn-header" onClick={() => setDialogOpen(true)}>
              <UserPlus size={16} /> Refer
            </button>

            <button className="btn-header-outline" onClick={handleLogout}>
              <LogOut size={16} /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="content">

        {/* STATS */}
        <section className="stats">
          <div className="stat-card">
            <div className="stat-icon total"><Users size={20} /></div>
            <div>
              <p className="stat-label">Total</p>
              <h3 className="stat-value">{stats.total}</h3>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon pending"><Clock size={20} /></div>
            <div>
              <p className="stat-label">Pending</p>
              <h3 className="stat-value">{stats.pending}</h3>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon reviewed"><TrendingUp size={20} /></div>
            <div>
              <p className="stat-label">Reviewed</p>
              <h3 className="stat-value">{stats.reviewed}</h3>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon hired"><CheckCircle size={20} /></div>
            <div>
              <p className="stat-label">Hired</p>
              <h3 className="stat-value">{stats.hired}</h3>
            </div>
          </div>
        </section>

        {/* TOOLBAR */}
        <section className="toolbar">
          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input
              placeholder="Search candidates..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="filter"
          >
            <option value="">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Reviewed">Reviewed</option>
            <option value="Hired">Hired</option>
          </select>
        </section>

        {/* CANDIDATE CARDS */}
        <section className="card-list">
          {loading ? (
            <p className="loading">Loading candidates...</p>
          ) : candidates.length === 0 ? (
            <div className="empty">
              <Briefcase size={40} />
              <p className="empty-title">No Candidates Found</p>
              <p className="empty-desc">
                Refer someone using the Refer button above.
              </p>
            </div>
          ) : (
            candidates.map((c) => (
              <div key={c.id} className="candidate-card">

                <div className="card-header">
                  <div className="avatar">{c.name[0]?.toUpperCase()}</div>
                  <div>
                    <h3 className="cand-name">{c.name}</h3>
                    <p className="cand-email">{c.email}</p>
                  </div>

                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(c.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="card-body">
                  <p><b>Job:</b> {c.job_title}</p>
                  <p><b>Phone:</b> {c.phone || "-"}</p>

                  {c.resume_url && (
                    <a
                      className="resume-link"
                      href={c.resume_url.replace("/upload/", "/upload/f_auto/")}
                      target="_blank"
                    >
                      View Resume
                    </a>
                  )}

                  <label>Status:</label>
                  <select
                    className="status-select"
                    value={c.status}
                    onChange={(e) =>
                      handleStatusUpdate(c.id, e.target.value)
                    }
                  >
                    <option value="Pending">Pending</option>
                    <option value="Reviewed">Reviewed</option>
                    <option value="Hired">Hired</option>
                  </select>
                </div>
              </div>
            ))
          )}
        </section>
      </main>

      {/* --------------- MODAL --------------- */}
      {dialogOpen && (
        <div className="overlay" onClick={() => setDialogOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">Refer Candidate</h2>
            <p className="modal-sub">Fill the details below</p>

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-field">
                  <label>Name</label>
                  <input
                    required
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="John Doe"
                  />
                </div>

                <div className="form-field">
                  <label>Email</label>
                  <input
                    required
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    placeholder="john@example.com"
                  />
                </div>
              </div>

              <div className="form-grid">
                <div className="form-field">
                  <label>Phone</label>
                  <input
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    placeholder="9876543210"
                  />
                </div>

                <div className="form-field">
                  <label>Job Title</label>
                  <input
                    value={formData.job_title}
                    onChange={(e) =>
                      setFormData({ ...formData, job_title: e.target.value })
                    }
                    placeholder="Frontend Engineer"
                  />
                </div>
              </div>

              <div className="form-field">
                <label>Resume (PDF)</label>

                <label className="upload-box">
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={(e) =>
                      setFormData({ ...formData, resume: e.target.files[0] })
                    }
                  />
                  <span>
                    {formData.resume
                      ? formData.resume.name
                      : "Click to upload or drag & drop"}
                  </span>
                </label>
              </div>

              <div className="modal-actions">
                <button className="btn btn-primary">Submit</button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setDialogOpen(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ----------------- STYLES ----------------- */}
      <style jsx>{`
        .dashboard-container {
          background: #f7f8fb;
          min-height: 100vh;
        }

        /* HEADER */
        .header {
          background: white;
          border-bottom: 1px solid #e2e8f0;
          position: sticky;
          top: 0;
          z-index: 20;
        }
        .header-inner {
          max-width: 1200px;
          margin: auto;
          padding: 16px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .app-title {
          margin: 0;
          font-size: 22px;
          font-weight: 700;
        }
        .app-subtitle {
          font-size: 12px;
          color: #64748b;
        }
        .header-actions {
          display: flex;
          gap: 10px;
        }
        .btn-header {
          background: #0f172a;
          color: white;
          padding: 10px 14px;
          border: none;
          border-radius: 10px;
          display: flex;
          gap: 6px;
          align-items: center;
        }
        .btn-header-outline {
          background: none;
          padding: 10px 14px;
          border-radius: 10px;
          border: 1px solid #cbd5e1;
          display: flex;
          gap: 6px;
          align-items: center;
        }

        /* CONTENT */
        .content {
          max-width: 1200px;
          margin: auto;
          padding: 22px;
        }

        /* STATS */
        .stats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
        }
        .stat-card {
          background: white;
          padding: 18px;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .stat-icon {
          width: 42px;
          height: 42px;
          border-radius: 12px;
          display: grid;
          place-items: center;
          color: white;
        }
        .stat-icon.total { background: #3b82f6; }
        .stat-icon.pending { background: #f59e0b; }
        .stat-icon.reviewed { background: #6366f1; }
        .stat-icon.hired { background: #10b981; }
        .stat-label {
          color: #64748b;
        }
        .stat-value {
          font-size: 20px;
          font-weight: 700;
        }

        /* TOOLBAR */
        .toolbar {
          margin-top: 22px;
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .search-box {
          position: relative;
          flex: 1;
        }
        .search-box input {
          width: 100%;
          padding: 12px 12px 12px 40px;
          border-radius: 12px;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
        }
        .search-icon {
          position: absolute;
          top: 11px;
          left: 12px;
          color: #64748b;
        }
        .filter {
          padding: 10px 12px;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
        }

        /* CARD LIST */
        .card-list {
          display: grid;
          margin-top: 26px;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 18px;
        }

        .candidate-card {
          background: white;
          padding: 18px;
          border-radius: 14px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        }

        .card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .avatar {
          width: 42px;
          height: 42px;
          border-radius: 12px;
          background: #e2e8f0;
          display: grid;
          place-items: center;
          font-weight: bold;
          font-size: 18px;
        }

        .cand-name {
          margin: 0;
          font-weight: 700;
        }
        .cand-email {
          margin: 0;
          font-size: 13px;
          color: #64748b;
        }

        .delete-btn {
          background: none;
          border: none;
          color: #ef4444;
          cursor: pointer;
        }

        /* CARD BODY */
        .card-body {
          margin-top: 14px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .resume-link {
          margin-top: 5px;
          font-size: 13px;
          color: #3b82f6;
          text-decoration: underline;
        }

        .status-select {
          padding: 8px;
          border-radius: 10px;
          border: 1px solid #e2e8f0;
          margin-top: 4px;
        }

        /* EMPTY */
        .empty {
          text-align: center;
          margin-top: 40px;
        }
        .empty-title {
          font-size: 18px;
          font-weight: 700;
        }
        .empty-desc {
          color: #64748b;
        }

        /* MODAL */
        .overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.35);
          display: flex;
          justify-content: center;
          align-items: center;
          backdrop-filter: blur(4px);
        }

        .modal {
          width: 450px;
          background: white;
          border-radius: 14px;
          padding: 24px;
          animation: fadeIn .2s ease-out;
        }

        .modal-title {
          font-size: 20px;
          font-weight: 700;
        }

        .modal-sub {
          color: #64748b;
          font-size: 14px;
          margin-bottom: 20px;
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
          margin-bottom: 14px;
        }

        .form-field {
          display: flex;
          flex-direction: column;
        }

        .form-field label {
          margin-bottom: 4px;
          font-weight: 600;
        }

        .form-field input {
          padding: 10px 12px;
          border-radius: 10px;
          border: 1px solid #e2e8f0;
          background: #f8fafc;
        }

        .upload-box {
          border: 2px dashed #cbd5e1;
          padding: 16px;
          border-radius: 12px;
          text-align: center;
          cursor: pointer;
          margin-bottom: 18px;
        }
        .upload-box input {
          display: none;
        }

        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
        }

        .btn {
          padding: 10px 14px;
          border-radius: 10px;
          font-weight: bold;
          cursor: pointer;
        }
        .btn-primary {
          background: #0f172a;
          color: white;
          border: none;
        }
        .btn-secondary {
          background: white;
          border: 1px solid #cbd5e1;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.97); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
}
