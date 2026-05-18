import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import API from "../services/api";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

const empty = { title: "", author: "", category: "", isbn: "", availability_status: "available" };

const BOOK_EMOJIS = {
  Fiction:"📖", "Science Fiction":"🚀", Technology:"💻",
  "Non-Fiction":"📰", "Self-Help":"🌟", Mystery:"🔍",
  Biography:"👤", History:"🏛️", Philosophy:"💭",
  Health:"🏥", Business:"💼", "Young Adult":"🎭"
};
const getEmoji = (cat) => BOOK_EMOJIS[cat] || "📚";

export default function Books() {
  const { isAdmin } = useAuth();
  const location = useLocation();

  const [books, setBooks] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState("list");
  const [filterStatus, setFilterStatus] = useState(location.state?.filterStatus || "all");
  const [borrowBook, setBorrowBook] = useState(null);
  const [myProfile, setMyProfile] = useState(null);
  const [borrowers, setBorrowers] = useState([]);
  const [selectedBorrowerId, setSelectedBorrowerId] = useState("");
  const [borrowing, setBorrowing] = useState(false);

  const fetchBooks = () => API.get("/books/").then(r => setBooks(r.data));

  useEffect(() => {
    fetchBooks();
    if (isAdmin) {
      API.get("/borrowers/").then(r => setBorrowers(r.data)).catch(console.error);
    } else {
      API.get("/borrowers/me").then(r => {
        setMyProfile(r.data);
        setSelectedBorrowerId(r.data.borrower_id);
      }).catch(console.error);
    }
  }, [isAdmin]);

  const filtered = books.filter(b => {
    const q = search.toLowerCase();
    const matchSearch = !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.category.toLowerCase().includes(q);
    const matchStatus = filterStatus === "all" || b.availability_status === filterStatus;
    return matchSearch && matchStatus;
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) { await API.put(`/books/${editId}`, form); toast.success("Book updated!"); }
      else { await API.post("/books/", form); toast.success("Book added!"); }
      setForm(empty); setEditId(null); setShowForm(false); fetchBooks();
    } catch (err) { toast.error(err.response?.data?.detail || "Error saving book"); }
  };

  const handleEdit = (b) => {
    setForm({ title: b.title, author: b.author, category: b.category, isbn: b.isbn, availability_status: b.availability_status });
    setEditId(b.book_id); setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this book?")) return;
    await API.delete(`/books/${id}`); toast.success("Deleted!"); fetchBooks();
  };

  const openBorrowModal = (b) => {
    if (b.availability_status !== "available") { toast.error("Book is already borrowed."); return; }
    setBorrowBook(b);
  };

  const confirmBorrow = async () => {
    if (!selectedBorrowerId) { toast.error("Select a borrower"); return; }
    setBorrowing(true);
    try {
      await API.post("/borrow", { book_id: borrowBook.book_id, borrower_id: parseInt(selectedBorrowerId) });
      toast.success(`"${borrowBook.title}" borrowed!`);
      setBorrowBook(null); fetchBooks();
    } catch (err) {
      const msg = err.response?.data?.detail || "Error";
      toast.error(msg.includes("Capacity") ? "📵 " + msg : msg, { autoClose: msg.includes("Capacity") ? 6000 : 4000 });
    } finally { setBorrowing(false); }
  };

  const availCount = books.filter(b => b.availability_status === "available").length;
  const borrowedCount = books.filter(b => b.availability_status === "borrowed").length;

  return (
    <div className="page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Books <span className="count-badge">{books.length}</span></h1>
          <div style={{ display: "flex", gap: 14, marginTop: 6 }}>
            <span style={{ fontSize: "0.76rem", color: "var(--green)", fontFamily: "var(--font-mono)" }}>✓ {availCount} available</span>
            <span style={{ fontSize: "0.76rem", color: "var(--amber)", fontFamily: "var(--font-mono)" }}>◉ {borrowedCount} borrowed</span>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <div className="view-toggle">
            <button className={`view-toggle-btn ${viewMode === "list" ? "active" : ""}`} onClick={() => setViewMode("list")} title="List view">☰</button>
            <button className={`view-toggle-btn ${viewMode === "tile" ? "active" : ""}`} onClick={() => setViewMode("tile")} title="Tile view">⊞</button>
          </div>
          {isAdmin && (
            <button className="btn btn-primary" onClick={() => { setForm(empty); setEditId(null); setShowForm(true); }}>
              + Add Book
            </button>
          )}
        </div>
      </div>

      {/* Search + filter */}
      <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
        <input
          className="input search-input"
          style={{ flex: 1, minWidth: 200 }}
          placeholder="Search title, author, category..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select className="input" style={{ width: 150 }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="all">All Status</option>
          <option value="available">Available</option>
          <option value="borrowed">Borrowed</option>
        </select>
        <span style={{ alignSelf: "center", fontSize: "0.78rem", color: "var(--text-dim)", whiteSpace: "nowrap", fontFamily: "var(--font-mono)" }}>
          {filtered.length} results
        </span>
      </div>

      {/* Add/Edit Modal */}
      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>{editId ? "Edit Book" : "Add New Book"}</h2>
            <form onSubmit={handleSubmit} className="form">
              <input className="input" placeholder="Title" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required />
              <input className="input" placeholder="Author" value={form.author} onChange={e => setForm({...form, author: e.target.value})} required />
              <input className="input" placeholder="Category" value={form.category} onChange={e => setForm({...form, category: e.target.value})} required />
              <input className="input" placeholder="ISBN" value={form.isbn} onChange={e => setForm({...form, isbn: e.target.value})} required />
              <select className="input" value={form.availability_status} onChange={e => setForm({...form, availability_status: e.target.value})}>
                <option value="available">Available</option>
                <option value="borrowed">Borrowed</option>
              </select>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary">{editId ? "Update" : "Add"}</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Borrow Modal */}
      {borrowBook && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Borrow Book</h2>
            <div className="borrow-modal-book">
              <div style={{ fontSize: "2.2rem", marginBottom: 8 }}>{getEmoji(borrowBook.category)}</div>
              <div style={{ fontFamily: "var(--font-head)", fontWeight: 700, fontSize: "1rem", color: "var(--text-bright)", marginBottom: 4 }}>{borrowBook.title}</div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-dim)" }}>{borrowBook.author}</div>
              <span className="badge available" style={{ marginTop: 8, display: "inline-block" }}>{borrowBook.category}</span>
            </div>
            {isAdmin && (
              <div style={{ marginTop: 14 }}>
                <label className="field-label" style={{ display: "block", marginBottom: 6 }}>Select Borrower</label>
                <select className="input" value={selectedBorrowerId} onChange={e => setSelectedBorrowerId(e.target.value)} required>
                  <option value="">Choose borrower...</option>
                  {borrowers.map(b => <option key={b.borrower_id} value={b.borrower_id}>{b.lmsb_id} — {b.borrower_name}</option>)}
                </select>
              </div>
            )}
            {!isAdmin && myProfile && (
              <p style={{ marginTop: 12, fontSize: "0.81rem", color: "var(--text-dim)" }}>
                Borrowing as: <code className="lms-id">{myProfile.lmsb_id}</code> — {myProfile.borrower_name}
              </p>
            )}
            <p className="hint-row" style={{ marginTop: 10 }}>📅 Borrow timestamp recorded automatically</p>
            <div className="form-actions" style={{ marginTop: 18 }}>
              <button className="btn btn-success" onClick={confirmBorrow} disabled={borrowing}>{borrowing ? "Borrowing..." : "Confirm Borrow"}</button>
              <button className="btn btn-secondary" onClick={() => setBorrowBook(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* LIST VIEW */}
      {viewMode === "list" && (
        <table className="table">
          <thead>
            <tr>
              <th>ID</th><th>Title</th><th>Author</th><th>Category</th><th>ISBN</th><th>Status</th><th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(b => (
              <tr key={b.book_id}>
                <td style={{ fontFamily: "var(--font-mono)", color: "var(--text-dim)", fontSize: "0.78rem" }}>#{b.book_id}</td>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: "1rem" }}>{getEmoji(b.category)}</span>
                    <span style={{ fontWeight: 600, color: "var(--text-bright)" }}>{b.title}</span>
                  </div>
                </td>
                <td>{b.author}</td>
                <td><span className="badge partial">{b.category}</span></td>
                <td style={{ fontSize: "0.73rem", fontFamily: "var(--font-mono)", color: "var(--text-dim)" }}>{b.isbn}</td>
                <td><span className={`badge ${b.availability_status}`}>{b.availability_status}</span></td>
                <td>
                  <div style={{ display: "flex", gap: 5 }}>
                    <button
                      className={`btn btn-sm ${b.availability_status === "available" ? "btn-borrow" : "btn-secondary"}`}
                      onClick={() => openBorrowModal(b)}
                      disabled={b.availability_status !== "available"}
                    >
                      {b.availability_status === "available" ? "Borrow" : "Taken"}
                    </button>
                    {isAdmin && <>
                      <button className="btn btn-sm btn-edit" onClick={() => handleEdit(b)}>Edit</button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(b.book_id)}>Del</button>
                    </>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* TILE VIEW */}
      {viewMode === "tile" && (
        <div className="book-tiles-grid">
          {filtered.map(b => (
            <div key={b.book_id} className="book-tile">
              <div className="book-tile-emoji">{getEmoji(b.category)}</div>
              <div className="book-tile-title">{b.title}</div>
              <div className="book-tile-author">{b.author}</div>
              <div className="book-tile-isbn">{b.isbn}</div>
              <div className="book-tile-meta">
                <span className={`badge ${b.availability_status}`}>{b.availability_status}</span>
                <span className="badge partial" style={{ fontSize: "0.62rem" }}>{b.category}</span>
              </div>
              <div style={{ display: "flex", gap: 5, marginTop: 10 }}>
                <button
                  className={`btn btn-sm ${b.availability_status === "available" ? "btn-borrow" : "btn-secondary"}`}
                  style={{ flex: 1, justifyContent: "center" }}
                  onClick={() => openBorrowModal(b)}
                  disabled={b.availability_status !== "available"}
                >
                  {b.availability_status === "available" ? "Borrow" : "Taken"}
                </button>
                {isAdmin && <>
                  <button className="btn btn-sm btn-edit" onClick={() => handleEdit(b)}>✎</button>
                  <button className="btn btn-sm btn-danger" onClick={() => handleDelete(b.book_id)}>✕</button>
                </>}
              </div>
            </div>
          ))}
        </div>
      )}

      {filtered.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <p>No books match your search.</p>
        </div>
      )}
    </div>
  );
}
