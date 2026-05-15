import { useEffect, useState } from "react";
import API from "../services/api";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

const empty = { title: "", author: "", category: "", isbn: "", availability_status: "available" };

export default function Books() {
  const { isAdmin } = useAuth();
  const [books, setBooks] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  // Borrow modal state
  const [borrowBook, setBorrowBook] = useState(null);
  const [myProfile, setMyProfile] = useState(null);
  const [borrowers, setBorrowers] = useState([]);
  const [selectedBorrowerId, setSelectedBorrowerId] = useState("");
  const [borrowing, setBorrowing] = useState(false);

  const fetchBooks = () => API.get("/books/").then((r) => setBooks(r.data));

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

  const filtered = books.filter(b =>
    b.title.toLowerCase().includes(search.toLowerCase()) ||
    b.author.toLowerCase().includes(search.toLowerCase()) ||
    b.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await API.put(`/books/${editId}`, form);
        toast.success("Book updated!");
      } else {
        await API.post("/books/", form);
        toast.success("Book added!");
      }
      setForm(empty); setEditId(null); setShowForm(false);
      fetchBooks();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Error saving book");
    }
  };

  const handleEdit = (book) => {
    setForm({ title: book.title, author: book.author, category: book.category, isbn: book.isbn, availability_status: book.availability_status });
    setEditId(book.book_id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this book?")) return;
    await API.delete(`/books/${id}`);
    toast.success("Book deleted!");
    fetchBooks();
  };

  const openBorrowModal = (book) => {
    if (book.availability_status !== "available") {
      toast.error("This book is already borrowed.");
      return;
    }
    setBorrowBook(book);
  };

  const confirmBorrow = async () => {
    if (!selectedBorrowerId) { toast.error("Select a borrower"); return; }
    setBorrowing(true);
    try {
      await API.post("/borrow", {
        book_id: borrowBook.book_id,
        borrower_id: parseInt(selectedBorrowerId),
      });
      toast.success(`📚 "${borrowBook.title}" borrowed successfully!`);
      setBorrowBook(null);
      fetchBooks();
    } catch (err) {
      const msg = err.response?.data?.detail || "Error borrowing book";
      toast.error(msg.includes("Capacity Full") ? "📵 " + msg : msg, {
        autoClose: msg.includes("Capacity Full") ? 6000 : 4000,
      });
    } finally {
      setBorrowing(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Books <span className="count-badge">{books.length}</span></h1>
        {isAdmin && (
          <button className="btn btn-primary" onClick={() => { setForm(empty); setEditId(null); setShowForm(true); }}>
            + Add Book
          </button>
        )}
      </div>

      <div className="search-form" style={{ marginBottom: 20 }}>
        <input className="input search-input" placeholder="Filter by title, author, or category..." value={search} onChange={e => setSearch(e.target.value)} />
        <span style={{ color: "var(--text-muted)", fontSize: "0.85rem", whiteSpace: "nowrap" }}>{filtered.length} results</span>
      </div>

      {/* Add/Edit modal */}
      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>{editId ? "Edit Book" : "Add New Book"}</h2>
            <form onSubmit={handleSubmit} className="form">
              <input className="input" placeholder="Title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
              <input className="input" placeholder="Author" value={form.author} onChange={e => setForm({ ...form, author: e.target.value })} required />
              <input className="input" placeholder="Category" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} required />
              <input className="input" placeholder="ISBN" value={form.isbn} onChange={e => setForm({ ...form, isbn: e.target.value })} required />
              <select className="input" value={form.availability_status} onChange={e => setForm({ ...form, availability_status: e.target.value })}>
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

      {/* Borrow modal */}
      {borrowBook && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Borrow Book</h2>
            <div className="borrow-modal-book">
              <div style={{ fontSize: "2.5rem", marginBottom: 8 }}>📕</div>
              <div style={{ fontWeight: 700, fontSize: "1.1rem" }}>{borrowBook.title}</div>
              <div style={{ color: "var(--text-muted)", fontSize: "0.88rem" }}>{borrowBook.author} · {borrowBook.category}</div>
            </div>

            {isAdmin && (
              <div className="form" style={{ marginTop: 16 }}>
                <label className="field-label">Select Borrower</label>
                <select className="input" value={selectedBorrowerId} onChange={e => setSelectedBorrowerId(e.target.value)} required>
                  <option value="">Choose borrower...</option>
                  {borrowers.map(b => (
                    <option key={b.borrower_id} value={b.borrower_id}>
                      {b.lmsb_id} — {b.borrower_name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {!isAdmin && myProfile && (
              <p style={{ marginTop: 16, fontSize: "0.88rem", color: "var(--text-muted)" }}>
                Borrowing as: <code className="lms-id">{myProfile.lmsb_id}</code> — {myProfile.borrower_name}
              </p>
            )}

            <p className="hint-row" style={{ marginTop: 12 }}>📅 Borrow date & time will be captured automatically.</p>

            <div className="form-actions" style={{ marginTop: 20 }}>
              <button className="btn btn-primary" onClick={confirmBorrow} disabled={borrowing}>
                {borrowing ? "Borrowing..." : "Confirm Borrow"}
              </button>
              <button className="btn btn-secondary" onClick={() => setBorrowBook(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      <table className="table">
        <thead>
          <tr>
            <th>ID</th><th>Title</th><th>Author</th><th>Category</th><th>ISBN</th><th>Status</th><th>Action</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((b) => (
            <tr key={b.book_id}>
              <td>{b.book_id}</td>
              <td><strong>{b.title}</strong></td>
              <td>{b.author}</td>
              <td>{b.category}</td>
              <td style={{ fontSize: "0.8rem" }}>{b.isbn}</td>
              <td><span className={`badge ${b.availability_status}`}>{b.availability_status}</span></td>
              <td>
                <button
                  className={`btn btn-sm ${b.availability_status === "available" ? "btn-primary" : "btn-secondary"}`}
                  onClick={() => openBorrowModal(b)}
                  disabled={b.availability_status !== "available"}
                  title={b.availability_status !== "available" ? "Already borrowed" : "Click to borrow"}
                >
                  {b.availability_status === "available" ? "Borrow" : "Borrowed"}
                </button>
                {isAdmin && (
                  <>
                    <button className="btn btn-sm btn-edit" onClick={() => handleEdit(b)} style={{ marginLeft: 4 }}>Edit</button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(b.book_id)} style={{ marginLeft: 4 }}>Delete</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
