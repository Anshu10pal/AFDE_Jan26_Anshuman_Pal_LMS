import { useEffect, useState } from "react";
import API from "../services/api";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/dashboard")
      .then((res) => setStats(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading dashboard...</div>;

  return (
    <div className="page">
      <h1 className="page-title">Dashboard</h1>

      <div className="stats-grid">
        <div className="stat-card total">
          <div className="stat-icon">📚</div>
          <div className="stat-value">{stats.total_books}</div>
          <div className="stat-label">Total Books</div>
        </div>
        <div className="stat-card available">
          <div className="stat-icon">✅</div>
          <div className="stat-value">{stats.available_books}</div>
          <div className="stat-label">Available</div>
        </div>
        <div className="stat-card borrowed">
          <div className="stat-icon">📖</div>
          <div className="stat-value">{stats.borrowed_books}</div>
          <div className="stat-label">Borrowed</div>
        </div>
        <div className="stat-card borrowers">
          <div className="stat-icon">👥</div>
          <div className="stat-value">{stats.total_borrowers}</div>
          <div className="stat-label">Borrowers</div>
        </div>
      </div>

      <div className="section">
        <h2 className="section-title">Recent Transactions</h2>
        {stats.recent_transactions.length === 0 ? (
          <p className="empty-msg">No transactions yet.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Book</th>
                <th>Borrower</th>
                <th>Borrow Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {stats.recent_transactions.map((t) => (
                <tr key={t.transaction_id}>
                  <td>{t.transaction_id}</td>
                  <td>{t.book_title}</td>
                  <td>{t.borrower_name}</td>
                  <td>{new Date(t.borrow_date).toLocaleDateString()}</td>
                  <td>
                    <span className={`badge ${t.status}`}>{t.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
