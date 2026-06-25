import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Compass, KeyRound, Mail, AlertTriangle, Eye, EyeOff, CheckCircle2 } from "lucide-react";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const resetToken = searchParams.get("reset_token");

  // View toggle: 'login' | 'forgot' | 'reset-confirmed'
  const [view, setView] = useState<"login" | "forgot" | "reset-confirmed">("login");

  // Auth fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  // States
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Redirection guard if already logged in
  useEffect(() => {
    const token = localStorage.getItem("outing_obsession_token");
    if (token && !resetToken) {
      navigate("/admin");
    }
  }, [navigate, resetToken]);

  // Adjust view if reset token exists
  useEffect(() => {
    if (resetToken) {
      setView("reset-confirmed");
    }
  }, [resetToken]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Login failed");
      }

      // Store credentials and token
      localStorage.setItem("outing_obsession_token", data.token);
      localStorage.setItem("outing_obsession_admin_email", data.admin.email);
      
      // Redirect to admin dashboard
      navigate("/admin");
    } catch (err: any) {
      setErrorMsg(err.message || "An unexpected error occurred during login.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to trigger recovery email");
      }

      setSuccessMsg("If this matches your registered email, a recovery link has been dispatched.");
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to submit password reset request.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    if (newPassword.length < 6) {
      setErrorMsg("Password must be at least 6 characters.");
      setLoading(false);
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setErrorMsg("Passwords do not match.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/auth/confirm-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: resetToken, password: newPassword })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Reset token validation failed.");
      }

      // Successful password change
      setView("login");
      setSuccessMsg("Password updated successfully! Please login with your new password.");
      
      // Clear url parameters
      navigate("/admin-login", { replace: true });
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to confirm new password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 pt-28 animate-fade-in">
      
      {/* CARD BODY */}
      <div className="w-full max-w-md bg-white border border-gray-100 shadow-2xl p-6 sm:p-10 relative">
        
        {/* Brand identity center */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-white mx-auto mb-3 shadow-md">
            <Compass className="w-6 h-6" />
          </div>
          <span className="text-xs font-black tracking-wider text-primary block uppercase">
            Outing Obsession
          </span>
          <span className="text-[10px] font-bold text-ink/50 tracking-widest block uppercase uppercase -mt-0.5">
            Admin Console login
          </span>
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 bg-accent/5 border-l-4 border-accent text-xs text-accent font-medium flex items-start space-x-2">
            <AlertTriangle className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-6 p-4 bg-green-50 border-l-4 border-green-500 text-xs text-green-700 font-medium flex items-start space-x-2">
            <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* 1. STANDBY LOGIN VIEW */}
        {view === "login" && (
          <form onSubmit={handleLogin} className="space-y-4 text-xs font-medium text-ink/75">
            <div>
              <label className="block text-ink font-bold uppercase tracking-wider mb-1">
                Admin Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="admin@outingobsession.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2.5 pl-9 border border-gray-200 focus:outline-none focus:border-primary text-sm font-normal rounded-none"
                />
                <Mail className="w-4 h-4 text-ink/40 absolute left-3 top-3.5" />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-ink font-bold uppercase tracking-wider">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setView("forgot")}
                  className="text-[10px] font-bold text-primary hover:underline uppercase tracking-wider"
                >
                  Forgot?
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2.5 pl-9 pr-10 border border-gray-200 focus:outline-none focus:border-primary text-sm font-normal rounded-none"
                />
                <KeyRound className="w-4 h-4 text-ink/40 absolute left-3 top-3.5" />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-3.5 text-ink/40 hover:text-ink/70"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-primary hover:bg-primary/95 text-white font-bold uppercase tracking-widest text-xs transition duration-200 mt-2 rounded-none"
            >
              {loading ? "Authenticating session..." : "Enter Admin Dashboard"}
            </button>
          </form>
        )}

        {/* 2. FORGOT PASSWORD VIEW */}
        {view === "forgot" && (
          <form onSubmit={handleForgotPassword} className="space-y-4 text-xs font-medium text-ink/75">
            <p className="text-xs text-ink/65 leading-relaxed mb-4">
              Enter your registered administrator email block. A secure password reset link will be dispatched via Resend / printed in backend server logs.
            </p>

            <div>
              <label className="block text-ink font-bold uppercase tracking-wider mb-1">
                Admin Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="admin@outingobsession.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2.5 pl-9 border border-gray-200 focus:outline-none focus:border-primary text-sm font-normal rounded-none"
                />
                <Mail className="w-4 h-4 text-ink/40 absolute left-3 top-3.5" />
              </div>
            </div>

            <div className="flex gap-4 pt-2">
              <button
                type="button"
                onClick={() => {
                  setView("login");
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className="w-1/2 py-3 border border-gray-200 hover:border-gray-500 text-ink font-bold uppercase tracking-widest text-xs rounded-none text-center"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="w-1/2 py-3 bg-primary hover:bg-primary/95 text-white font-bold uppercase tracking-widest text-xs rounded-none"
              >
                {loading ? "Requesting..." : "Send Reset Link"}
              </button>
            </div>
          </form>
        )}

        {/* 3. CONFIRM RESET / SET NEW PASSWORD VIEW */}
        {view === "reset-confirmed" && (
          <form onSubmit={handleResetConfirm} className="space-y-4 text-xs font-medium text-ink/75">
            <p className="text-xs text-ink/65 leading-relaxed mb-4">
              Reset validation token accepted. Provide a secure, non-editable email administrator password below (min 6 chars).
            </p>

            <div>
              <label className="block text-ink font-bold uppercase tracking-wider mb-1">
                New Secure Password
              </label>
              <input
                type="password"
                required
                placeholder="Make it secure"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2.5 border border-gray-200 focus:outline-none focus:border-primary text-sm font-normal rounded-none"
              />
            </div>

            <div>
              <label className="block text-ink font-bold uppercase tracking-wider mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                placeholder="Match exact characters"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                className="w-full px-3 py-2.5 border border-gray-200 focus:outline-none focus:border-primary text-sm font-normal rounded-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-primary hover:bg-primary/95 text-white font-bold uppercase tracking-widest text-xs transition duration-200 mt-2 rounded-none"
            >
              {loading ? "Saving settings..." : "Update Password & Continue"}
            </button>
          </form>
        )}

        <div className="mt-8 pt-6 border-t border-gray-100 text-[10px] text-ink/40 text-center font-bold">
          OUTING OBSESSION SECURE PANEL • IMMUTABLE EMAIL ARCHITECTURE
        </div>

      </div>
    </div>
  );
}
