import { useEffect, useState } from "react";
import API from "../services/api";
import { useNavigate } from "react-router-dom";

export default function BorrowerDashboard() {
  const [data, setData] = useState(null);
  const [bookStats, setBookStats] = useState({ available: 0, borrowed: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        const [dashRes, booksRes] = await Promise.all([
          API.get("/dashboard/borrower/me"),
          API.get("/books/"),
        ]);
        setData(dashRes.data);
        const books = booksRes.data;
        setBookStats({
          available: books.filter(b => b.availability_status === "available").length,
          borrowed: books.filter(b => b.availability_status === "borrowed").length,
        });
      } catch (err) {
        console.error(err);
        setError("Could not load dashboard. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <div className="loading">Loading your dashboard...</div>;
  if (error) return <div className="loading" style={{ color: "#e53e3e" }}>{error}</div>;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome, {data.borrower_name}</h1>
          <p style={{ color: "var(--text-muted)", marginTop: 4 }}>
            Your ID: <code className="lms-id">{data.lmsb_id}</code>
          </p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card available">
          <div className="stat-icon">✅</div>
          <div className="stat-value">{bookStats.available}</div>
          <div className="stat-label">Available Books</div>
        </div>
        <div className="stat-card borrowed">
          <div className="stat-icon">📖</div>
          <div className="stat-value">{bookStats.borrowed}</div>
          <div className="stat-label">Books Borrowed (Library)</div>
        </div>
        <div className="stat-card total">
          <div className="stat-icon">📚</div>
          <div className="stat-value">{data.currently_borrowed}</div>
          <div className="stat-label">My Currently Borrowed</div>
        </div>
        <div className="stat-card transactions">
          <div className="stat-icon">🆓</div>
          <div className="stat-value">{data.capacity_remaining}</div>
          <div className="stat-label">My Slots Remaining (of {data.max_limit})</div>
        </div>
      </div>

      <div className="capacity-section">
        <div className="capacity-label">
          <span>My Reading Capacity</span>
          <span>{data.currently_borrowed} / {data.max_limit}</span>
        </div>
        <div className="capacity-bar-lg">
          <div
            className="capacity-fill-lg"
            style={{
              width: `${(data.currently_borrowed / data.max_limit) * 100}%`,
              background: data.currently_borrowed === data.max_limit ? "#ef4444" : data.currently_borrowed >= 3 ? "#f59e0b" : "#10b981"
            }}
          />
        </div>
        {data.currently_borrowed === data.max_limit && (
          <p className="capacity-warning">📵 Book Capacity Full !! Finish reading atleast one before pretending you'll read 6</p>
        )}
      </div>

      {data.active_books.length > 0 ? (
        <div className="section">
          <h2 className="section-title">Currently Reading</h2>
          <div className="book-cards-grid">
            {data.active_books.map((b) => (
              <div key={b.transaction_id} className="book-card">
                <div className="book-card-icon">📕</div>
                <div className="book-card-title">{b.book_title}</div>
                <div className="book-card-author">{b.book_author}</div>
                <div className="book-card-meta">
                  <span className="badge available">{b.category}</span>
                  <span className="book-card-date">Since {new Date(b.borrow_date).toLocaleDateString()}</span>
                </div>
                <div className="book-card-txn">Transaction #{b.transaction_id}</div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <p>You have no books currently borrowed.</p>
          <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: 6 }}>
            Browse books and click <strong>Borrow</strong> to get started!
          </p>
          <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate("/books")}>
            Browse Books
          </button>
        </div>
      )}
    </div>
  );
}
