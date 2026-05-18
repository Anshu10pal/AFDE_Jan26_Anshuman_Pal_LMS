import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";
import ProfileModal from "./ProfileModal";

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, isAdmin } = useAuth();
  const [showProfile, setShowProfile] = useState(false);

  const adminLinks = [
    { to: "/dashboard",    label: "Dashboard",     icon: "⊞" },
    { to: "/books",        label: "Books",         icon: "◈" },
    { to: "/borrowers",    label: "Borrowers",     icon: "◉" },
    { to: "/transactions", label: "Transactions",  icon: "⇄" },
    { to: "/search",       label: "Search",        icon: "⌕" },
  ];

  const borrowerLinks = [
    { to: "/borrower-dashboard", label: "Dashboard",    icon: "⊞" },
    { to: "/books",              label: "Browse Books", icon: "◈" },
    { to: "/transactions",       label: "Borrow/Return",icon: "⇄" },
    { to: "/search",             label: "Search",       icon: "⌕" },
  ];

  const links = isAdmin ? adminLinks : borrowerLinks;

  return (
    <>
      <aside className="sidebar">
        {/* Brand — click to go to dashboard */}
        <Link to={isAdmin ? "/dashboard" : "/borrower-dashboard"} className="sidebar-brand" style={{ textDecoration: "none" }}>
          <span className="brand-icon">📖</span>
          <span className="brand-text">LibraryMS</span>
        </Link>

        {/* Profile — click to open profile modal */}
        <button className="sidebar-profile" onClick={() => setShowProfile(true)}>
          <div className="user-avatar">{user?.name?.charAt(0) || "?"}</div>
          <div style={{ overflow: "hidden", textAlign: "left" }}>
            <div className="user-name">{user?.name}</div>
            <div className="user-role">{user?.lms_id}</div>
            <div className="profile-edit-hint">Click to edit profile</div>
          </div>
        </button>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Navigation</div>
          {links.map(l => (
            <Link key={l.to} to={l.to} className={`nav-link ${location.pathname === l.to ? "active" : ""}`}>
              <span className="nav-icon">{l.icon}</span>
              <span>{l.label}</span>
            </Link>
          ))}
        </nav>

        <div className="sidebar-meta">
          <div className="sidebar-meta-text">
            <div>Role: <span>{user?.role}</span></div>
            <div>LMS Phase 1 · v2.0</div>
          </div>
        </div>

        <div className="sidebar-footer">
          <button className="btn-logout" onClick={() => { logout(); navigate("/login"); }}>
            <span>⎋</span> Sign Out
          </button>
        </div>
      </aside>

      {showProfile && <ProfileModal onClose={() => setShowProfile(false)} />}
    </>
  );
}
