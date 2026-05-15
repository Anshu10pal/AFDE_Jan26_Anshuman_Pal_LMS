import { useEffect, useState } from "react";
import API from "../services/api";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

export default function Transactions() {
  const { isAdmin } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [availableBooks, setAvailableBooks] = useState([]);
  const [borrowers, setBorrowers] = useState([]);
  const [borrowForm, setBorrowForm] = useState({ book_id: "", borrower_id: "" });
  const [returnId, setReturnId] = useState("");
  const [tab, setTab] = useState("list");
  const [myProfile, setMyProfile] = useState(null);

  const fetchAll = async () => {
    try {
      // Always fetch available books using dedicated endpoint (works for all roles)
      const booksRes = await API.get("/books/available");
      setAvailableBooks(booksRes.data);

      if (isAdmin) {
        const [txRes, brRes] = await Promise.all([
          API.get("/transactions"),
          API.get("/borrowers/"),
        ]);
        setTransactions(txRes.data);
        setBorrowers(brRes.data);
      } else {
        // Borrower: use /me endpoints — no admin calls
        const [txRes, meRes] = await Promise.all([
          API.get("/transactions/my"),
          API.get("/borrowers/me"),
        ]);
        setTransactions(txRes.data);
        setMyProfile(meRes.data);
        setBorrowForm(f => ({ ...f, borrower_id: meRes.data.borrower_id }));
      }
    } catch (err) {
      console.error("Fetch error:", err);
      toast.error("Failed to load data");
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleBorrow = async (e) => {
    e.preventDefault();
    try {
      await API.post("/borrow", {
        book_id: parseInt(borrowForm.book_id),
        borrower_id: parseInt(borrowForm.borrower_id),
      });
      toast.success("📚 Book borrowed successfully!");
      setBorrowForm(f => ({ ...f, book_id: "" }));
      fetchAll();
      setTab("list");
    } catch (err) {
      const msg = err.response?.data?.detail || "Error borrowing book";
      toast.error(msg.includes("Capacity Full") ? "📵 " + msg : msg, {
        autoClose: msg.includes("Capacity Full") ? 6000 : 4000,
      });
    }
  };

  const handleReturn = async (e) => {
    e.preventDefault();
    try {
      await API.post("/return", { transaction_id: parseInt(returnId) });
      toast.success("✅ Book returned successfully!");
      setReturnId("");
      fetchAll();
      setTab("list");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Error returning book");
    }
  };

  const activeTransactions = transactions.filter(t => !t.return_date);

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Transactions</h1>
        <div className="tab-buttons">
          <button className={`btn ${tab === "list" ? "btn-primary" : "btn-secondary"}`} onClick={() => setTab("list")}>
            {isAdmin ? "All" : "My"} Transactions
          </button>
          <button className={`btn ${tab === "borrow" ? "btn-primary" : "btn-secondary"}`} onClick={() => setTab("borrow")}>
            Borrow a Book
          </button>
          <button className={`btn ${tab === "return" ? "btn-primary" : "btn-secondary"}`} onClick={() => setTab("return")}>
            Return a Book
          </button>
        </div>
      </div>

      {tab === "borrow" && (
        <div className="form-card">
          <h2>Borrow a Book</h2>
          <form onSubmit={handleBorrow} className="form">
            {isAdmin && (
              <select
                className="input"
                value={borrowForm.borrower_id}
                onChange={e => setBorrowForm({ ...borrowForm, borrower_id: e.target.value })}
                required
              >
                <option value="">Select Borrower</option>
                {borrowers.map(b => (
                  <option key={b.borrower_id} value={b.borrower_id}>
                    {b.lmsb_id} — {b.borrower_name}
                  </option>
                ))}
              </select>
            )}
            <select
              className="input"
              value={borrowForm.book_id}
              onChange={e => setBorrowForm({ ...borrowForm, book_id: e.target.value })}
              required
            >
              <option value="">
                {availableBooks.length === 0 ? "No books available" : "Select Available Book"}
              </option>
              {availableBooks.map(b => (
                <option key={b.book_id} value={b.book_id}>
                  {b.title} — {b.author} [{b.category}]
                </option>
              ))}
            </select>
            <p className="hint-row">📅 Borrow date & time will be recorded automatically.</p>
            <button type="submit" className="btn btn-primary" disabled={availableBooks.length === 0}>
              Confirm Borrow
            </button>
          </form>
        </div>
      )}

      {tab === "return" && (
        <div className="form-card">
          <h2>Return a Book</h2>
          {activeTransactions.length === 0 ? (
            <p className="empty-msg">You have no books to return.</p>
          ) : (
            <form onSubmit={handleReturn} className="form">
              <select
                className="input"
                value={returnId}
                onChange={e => setReturnId(e.target.value)}
                required
              >
                <option value="">Select Book to Return</option>
                {activeTransactions.map(t => (
                  <option key={t.transaction_id} value={t.transaction_id}>
                    #{t.transaction_id} — {t.book?.title || `Book #${t.book_id}`} (Borrowed: {new Date(t.borrow_date).toLocaleString()})
                  </option>
                ))}
              </select>
              <p className="hint-row">📅 Return date & time will be recorded automatically.</p>
              <button type="submit" className="btn btn-primary">Confirm Return</button>
            </form>
          )}
        </div>
      )}

      {tab === "list" && (
        <>
          {transactions.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <p>No transactions yet.</p>
            </div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Book</th>
                  {isAdmin && <th>Borrower</th>}
                  <th>Borrowed At</th>
                  <th>Returned At</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map(t => (
                  <tr key={t.transaction_id}>
                    <td>{t.transaction_id}</td>
                    <td>
                      <strong>{t.book?.title || `Book #${t.book_id}`}</strong>
                      {t.book?.author && <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{t.book.author}</div>}
                    </td>
                    {isAdmin && (
                      <td>
                        {t.borrower?.borrower_name || `#${t.borrower_id}`}
                        <br />
                        <code className="lms-id" style={{ fontSize: "0.72rem" }}>{t.borrower?.lmsb_id}</code>
                      </td>
                    )}
                    <td style={{ whiteSpace: "nowrap" }}>{new Date(t.borrow_date).toLocaleString()}</td>
                    <td style={{ whiteSpace: "nowrap" }}>{t.return_date ? new Date(t.return_date).toLocaleString() : "—"}</td>
                    <td>
                      <span className={`badge ${t.return_date ? "available" : "borrowed"}`}>
                        {t.return_date ? "Returned" : "Borrowed"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}
    </div>
  );
}
