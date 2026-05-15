import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import BorrowerDashboard from "./pages/BorrowerDashboard";
import Books from "./pages/Books";
import Borrowers from "./pages/Borrowers";
import Transactions from "./pages/Transactions";
import Search from "./pages/Search";
import "./App.css";

function ProtectedLayout({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  return (
    <div className="app-layout">
      <Navbar />
      <main className="main-content">{children}</main>
    </div>
  );
}

function AdminOnly({ children }) {
  const { user, isAdmin } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (!isAdmin) return <Navigate to="/borrower-dashboard" />;
  return children;
}

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={user.role === "admin" ? "/dashboard" : "/borrower-dashboard"} /> : <Login />} />
      <Route path="/" element={<Navigate to={user ? (user.role === "admin" ? "/dashboard" : "/borrower-dashboard") : "/login"} />} />

      <Route path="/dashboard" element={<AdminOnly><ProtectedLayout><AdminDashboard /></ProtectedLayout></AdminOnly>} />
      <Route path="/borrower-dashboard" element={<ProtectedLayout><BorrowerDashboard /></ProtectedLayout>} />
      <Route path="/books" element={<ProtectedLayout><Books /></ProtectedLayout>} />
      <Route path="/borrowers" element={<AdminOnly><ProtectedLayout><Borrowers /></ProtectedLayout></AdminOnly>} />
      <Route path="/transactions" element={<ProtectedLayout><Transactions /></ProtectedLayout>} />
      <Route path="/search" element={<ProtectedLayout><Search /></ProtectedLayout>} />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <ToastContainer position="top-right" autoClose={4000} />
      </BrowserRouter>
    </AuthProvider>
  );
}
