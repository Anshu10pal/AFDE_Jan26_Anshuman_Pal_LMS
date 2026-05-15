import { useEffect, useState } from "react";
import API from "../services/api";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from "recharts";

const COLORS = ["#1a1a2e", "#e8c547", "#6366f1", "#ec4899", "#10b981", "#f59e0b", "#3b82f6", "#ef4444", "#8b5cf6", "#14b8a6", "#f97316", "#84cc16"];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    API.get("/dashboard/admin")
      .then((r) => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading dashboard...</div>;

  const borrowerBarData = data.borrower_report.map((b) => ({
    name: b.lmsb_id,
    fullName: b.borrower_name,
    books: b.active_borrows,
    remaining: 5 - b.active_borrows,
  }));

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Admin Dashboard</h1>
        <div className="tab-buttons">
          <button className={`btn ${activeTab === "overview" ? "btn-primary" : "btn-secondary"}`} onClick={() => setActiveTab("overview")}>Overview</button>
          <button className={`btn ${activeTab === "borrowers" ? "btn-primary" : "btn-secondary"}`} onClick={() => setActiveTab("borrowers")}>Borrower Report</button>
          <button className={`btn ${activeTab === "recent" ? "btn-primary" : "btn-secondary"}`} onClick={() => setActiveTab("recent")}>Recent Activity</button>
        </div>
      </div>

      {activeTab === "overview" && (
        <>
          <div className="stats-grid">
            <div className="stat-card total">
              <div className="stat-icon">📚</div>
              <div className="stat-value">{data.total_books}</div>
              <div className="stat-label">Total Books</div>
            </div>
            <div className="stat-card available">
              <div className="stat-icon">✅</div>
              <div className="stat-value">{data.available_books}</div>
              <div className="stat-label">Available</div>
            </div>
            <div className="stat-card borrowed">
              <div className="stat-icon">📖</div>
              <div className="stat-value">{data.borrowed_books}</div>
              <div className="stat-label">Borrowed</div>
            </div>
            <div className="stat-card borrowers">
              <div className="stat-icon">👥</div>
              <div className="stat-value">{data.total_borrowers}</div>
              <div className="stat-label">Borrowers</div>
            </div>
            <div className="stat-card transactions">
              <div className="stat-icon">🔄</div>
              <div className="stat-value">{data.total_transactions}</div>
              <div className="stat-label">Total Transactions</div>
            </div>
            <div className="stat-card limit">
              <div className="stat-icon">⚠️</div>
              <div className="stat-value">{data.borrower_report.filter(b => b.active_borrows === 5).length}</div>
              <div className="stat-label">At Max Capacity</div>
            </div>
          </div>

          <div className="charts-row">
            <div className="chart-card">
              <h3 className="chart-title">Books by Category</h3>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={data.category_distribution} dataKey="count" nameKey="category" cx="50%" cy="50%" outerRadius={100} label={({ category, percent }) => `${category} ${(percent * 100).toFixed(0)}%`}>
                    {data.category_distribution.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-card">
              <h3 className="chart-title">Availability Overview</h3>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={[{ name: "Available", value: data.available_books }, { name: "Borrowed", value: data.borrowed_books }]} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                    <Cell fill="#10b981" />
                    <Cell fill="#e8c547" />
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}

      {activeTab === "borrowers" && (
        <div className="section">
          <h2 className="section-title">Borrower Capacity Report</h2>
          <p className="hint-row" style={{ marginBottom: 16 }}>Each borrower can hold a maximum of <strong>5 books</strong> at once.</p>

          <div className="chart-card" style={{ marginBottom: 24 }}>
            <h3 className="chart-title">Books per Borrower (Active)</h3>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={borrowerBarData} margin={{ top: 10, right: 20, left: 0, bottom: 60 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" interval={0} tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 5]} ticks={[0, 1, 2, 3, 4, 5]} />
                <Tooltip formatter={(v, n, p) => [v, n === "books" ? "Currently Borrowed" : "Remaining"]} labelFormatter={(l) => { const b = borrowerBarData.find(x => x.name === l); return b ? `${b.fullName} (${l})` : l; }} />
                <Legend />
                <Bar dataKey="books" name="Borrowed" fill="#e8c547" stackId="a" />
                <Bar dataKey="remaining" name="Remaining" fill="#e5e7eb" stackId="a" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <table className="table">
            <thead>
              <tr>
                <th>LMSB ID</th><th>Name</th><th>Email</th><th>Books Borrowed</th><th>Capacity</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {data.borrower_report.map((b) => (
                <tr key={b.borrower_id}>
                  <td><code className="lms-id">{b.lmsb_id}</code></td>
                  <td>{b.borrower_name}</td>
                  <td>{b.email}</td>
                  <td>{b.active_borrows}</td>
                  <td>
                    <div className="capacity-bar">
                      <div className="capacity-fill" style={{ width: `${(b.active_borrows / 5) * 100}%`, background: b.active_borrows === 5 ? "#ef4444" : b.active_borrows >= 3 ? "#f59e0b" : "#10b981" }} />
                    </div>
                    <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{b.capacity_used}</span>
                  </td>
                  <td>
                    {b.active_borrows === 5
                      ? <span className="badge borrowed">FULL</span>
                      : b.active_borrows === 0
                      ? <span className="badge available">Free</span>
                      : <span className="badge partial">Active</span>
                    }
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === "recent" && (
        <div className="section">
          <h2 className="section-title">Recent Transactions</h2>
          <table className="table">
            <thead>
              <tr>
                <th>#</th><th>Book</th><th>Borrower</th><th>LMSB ID</th><th>Borrowed At</th><th>Returned At</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {data.recent_transactions.map((t) => (
                <tr key={t.transaction_id}>
                  <td>{t.transaction_id}</td>
                  <td>{t.book_title}<br /><span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{t.book_author}</span></td>
                  <td>{t.borrower_name}</td>
                  <td><code className="lms-id">{t.lmsb_id}</code></td>
                  <td>{new Date(t.borrow_date).toLocaleString()}</td>
                  <td>{t.return_date ? new Date(t.return_date).toLocaleString() : "—"}</td>
                  <td><span className={`badge ${t.status}`}>{t.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
