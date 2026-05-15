import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, isAdmin } = useAuth();

  const adminLinks = [
    { to: "/dashboard", label: "Dashboard", icon: "🏠" },
    { to: "/books", label: "Books", icon: "📚" },
    { to: "/borrowers", label: "Borrowers", icon: "👥" },
    { to: "/transactions", label: "Transactions", icon: "🔄" },
    { to: "/search", label: "Search", icon: "🔍" },
  ];

  const borrowerLinks = [
    { to: "/borrower-dashboard", label: "My Dashboard", icon: "🏠" },
    { to: "/books", label: "Browse Books", icon: "📚" },
    { to: "/transactions", label: "Borrow / Return", icon: "🔄" },
    { to: "/search", label: "Search", icon: "🔍" },
  ];

  const links = isAdmin ? adminLinks : borrowerLinks;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="brand-icon">📖</span>
        <span className="brand-text">LibraryMS</span>
      </div>

      <div className="sidebar-user">
        <div className="user-avatar">{user?.name?.charAt(0) || "?"}</div>
        <div className="user-info">
          <div className="user-name">{user?.name}</div>
          <div className="user-role">{user?.lms_id}</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {links.map(l => (
          <Link key={l.to} to={l.to} className={`nav-link ${location.pathname === l.to ? "active" : ""}`}>
            <span className="nav-icon">{l.icon}</span>
            <span>{l.label}</span>
          </Link>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button className="btn-logout" onClick={handleLogout}>
          <span>🚪</span> Sign Out
        </button>
      </div>
    </aside>
  );
}
