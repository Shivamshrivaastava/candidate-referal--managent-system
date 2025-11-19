import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { LogIn, UserPlus } from "lucide-react";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Auth({ setIsAuthenticated }) {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    full_name: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const endpoint = isLogin ? `${API}/auth/login` : `${API}/auth/signup`;
      const payload = isLogin
        ? { email: formData.email, password: formData.password }
        : formData;

      const res = await axios.post(endpoint, payload);

      localStorage.setItem("token", res.data.access_token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      toast.success(isLogin ? "Welcome back!" : "Account created!");
      setIsAuthenticated(true);
    } catch (error) {
      toast.error(error.response?.data?.detail || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-screen">
      <div className="auth-box">
        <h1 className="brand-title">ReferHub</h1>
        <p className="brand-sub">Candidate Referral System</p>

        <div className="card">
          <h2 className="form-title">{isLogin ? "Sign in" : "Create an account"}</h2>
          <p className="form-sub">
            {isLogin ? "Use your account credentials" : "Fill the details to register"}
          </p>

          <form className="form" onSubmit={handleSubmit}>
            {!isLogin && (
              <div className="field">
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="John Doe"
                  value={formData.full_name}
                  onChange={(e) =>
                    setFormData({ ...formData, full_name: e.target.value })
                  }
                  required={!isLogin}
                />
              </div>
            )}

            <div className="field">
              <label>Email</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                required
              />
            </div>

            <div className="field">
              <label>Password</label>
              <input
                type="password"
                placeholder="********"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                required
              />
            </div>

            <button className="btn primary" disabled={loading}>
              {loading ? (
                "Processing..."
              ) : isLogin ? (
                <>
                  <LogIn size={16} /> Sign In
                </>
              ) : (
                <>
                  <UserPlus size={16} /> Sign Up
                </>
              )}
            </button>
          </form>

          <div className="switch">
            {isLogin ? "Don't have an account?" : "Already registered?"}
            <button
              className="switch-btn"
              onClick={() => setIsLogin(!isLogin)}
            >
              {isLogin ? "Create account" : "Sign in"}
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        .auth-screen {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f3f4f6; /* light grey */
          padding: 20px;
          font-family: Inter, sans-serif;
        }

        .auth-box {
          width: 100%;
          max-width: 380px;
          text-align: center;
        }

        .brand-title {
          font-size: 30px;
          font-weight: 800;
          color: #1f2937; /* dark grey */
          margin: 0;
        }

        .brand-sub {
          font-size: 14px;
          color: #6b7280; /* grey */
          margin-bottom: 12px;
        }

        .card {
          background: white;
          padding: 28px;
          border-radius: 14px;
          border: 1px solid #e5e7eb; /* subtle border */
          box-shadow: 0 8px 28px rgba(0,0,0,0.04);
          text-align: left;
        }

        .form-title {
          margin: 0;
          font-size: 20px;
          font-weight: 700;
          color: #111827; /* dark grey */
        }

        .form-sub {
          margin-top: 4px;
          color: #6b7280;
          font-size: 13px;
          margin-bottom: 20px;
        }

        .form {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .field label {
          font-size: 13px;
          color: #374151;
          font-weight: 600;
        }

        .field input {
          width: 100%;
          margin-top: 4px;
          padding: 12px;
          border-radius: 10px;
          border: 1px solid #d1d5db;
          background: #f9fafb;
          font-size: 14px;
        }

        .field input:focus {
          background: white;
          border-color: #9ca3af;
          box-shadow: 0 0 0 3px rgba(156,163,175,0.25);
          outline: none;
        }

        .btn {
          padding: 12px;
          border-radius: 10px;
          font-weight: 700;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 8px;
          cursor: pointer;
        }

        .primary {
          background: #1f2937; /* charcoal */
          color: white;
          border: none;
        }

        .primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .switch {
          margin-top: 16px;
          text-align: center;
          font-size: 14px;
          color: #4b5563;
        }

        .switch-btn {
          margin-left: 6px;
          background: none;
          border: none;
          color: #1f2937;
          font-weight: 600;
          cursor: pointer;
        }

        @media (max-width: 480px) {
          .card {
            padding: 20px;
          }
        }
      `}</style>
    </div>
  );
}
