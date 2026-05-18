import { useState } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";

export default function ProfileModal({ onClose }) {
  const { user, login } = useAuth();
  const isAdmin = user?.role === "admin";

  const [form, setForm] = useState({ name: user?.name || "", phone: "", current_password: "", new_password: "", confirm_password: "" });
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState("info"); // "info" | "password"

  const handleSaveInfo = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const endpoint = isAdmin ? "/auth/update-manager" : "/auth/update-borrower";
      const payload = { name: form.name, phone: form.phone || undefined };
      const res = await API.put(endpoint, payload);
      // Update local user name
      const stored = JSON.parse(localStorage.getItem("lms_user") || "{}");
      stored.name = form.name;
      localStorage.setItem("lms_user", JSON.stringify(stored));
      login(localStorage.getItem("lms_token"), stored);
      toast.success("Profile updated!");
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Update failed");
    } finally { setSaving(false); }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (form.new_password !== form.confirm_password) { toast.error("Passwords don't match"); return; }
    if (form.new_password.length < 6) { toast.error("Password must be at least 6 characters"); return; }
    setSaving(true);
    try {
      await API.put("/auth/change-password", {
        current_password: form.current_password,
        new_password: form.new_password,
      });
      toast.success("Password changed successfully!");
      setForm(f => ({ ...f, current_password: "", new_password: "", confirm_password: "" }));
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Password change failed");
    } finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 42, height: 42, background: "linear-gradient(135deg,#007a9a,#00c8f0)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.2rem", fontWeight: 800, color: "#fff" }}>
              {user?.name?.charAt(0)}
            </div>
            <div>
              <div style={{ fontFamily: "var(--font-head)", fontWeight: 700, color: "var(--text-bright)", fontSize: "1.1rem" }}>{user?.name}</div>
              <code className="lms-id">{user?.lms_id}</code>
              <span className="badge admin-role" style={{ marginLeft: 6 }}>{user?.role}</span>
            </div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 4, background: "rgba(255,255,255,0.04)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", padding: 3, marginBottom: 20 }}>
          {["info","password"].map(t => (
            <button key={t} className={`btn btn-sm ${tab === t ? "btn-primary" : "btn-ghost"}`} style={{ flex: 1, justifyContent: "center" }} onClick={() => setTab(t)}>
              {t === "info" ? "Edit Profile" : "Change Password"}
            </button>
          ))}
        </div>

        {tab === "info" && (
          <form onSubmit={handleSaveInfo} className="form">
            <div className="field-group">
              <label className="field-label">Full Name</label>
              <input className="input" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} placeholder="Your name" required />
            </div>
            <div className="field-group">
              <label className="field-label">Phone Number</label>
              <input className="input" value={form.phone} onChange={e => setForm(f => ({...f, phone: e.target.value}))} placeholder="Update phone number" />
            </div>
            <div style={{ padding: "10px 12px", background: "var(--cyan-dim)", border: "1px solid rgba(0,200,240,0.15)", borderRadius: "var(--radius-sm)", fontSize: "0.75rem", color: "var(--text-dim)" }}>
              Email (<strong style={{color:"var(--text)"}}>{JSON.parse(localStorage.getItem("lms_user")||"{}").email || "—"}</strong>) cannot be changed.
            </div>
            <div className="form-actions" style={{ marginTop: 4 }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : "Save Changes"}</button>
              <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            </div>
          </form>
        )}

        {tab === "password" && (
          <form onSubmit={handleChangePassword} className="form">
            <div className="field-group">
              <label className="field-label">Current Password</label>
              <input className="input" type="password" value={form.current_password} onChange={e => setForm(f=>({...f,current_password:e.target.value}))} placeholder="Enter current password" required />
            </div>
            <div className="field-group">
              <label className="field-label">New Password</label>
              <input className="input" type="password" value={form.new_password} onChange={e => setForm(f=>({...f,new_password:e.target.value}))} placeholder="At least 6 characters" required />
            </div>
            <div className="field-group">
              <label className="field-label">Confirm New Password</label>
              <input className="input" type="password" value={form.confirm_password} onChange={e => setForm(f=>({...f,confirm_password:e.target.value}))} placeholder="Re-enter new password" required />
            </div>
            <div className="form-actions" style={{ marginTop: 4 }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Changing..." : "Change Password"}</button>
              <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
