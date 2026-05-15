import { useEffect, useState } from "react";
import API from "../services/api";
import { toast } from "react-toastify";

const emptyForm = { borrower_name: "", email: "", phone: "", password: "" };

export default function Borrowers() {
  const [borrowers, setBorrowers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");

  const fetchBorrowers = () => API.get("/borrowers/").then((r) => setBorrowers(r.data));
  useEffect(() => { fetchBorrowers(); }, []);

  const filtered = borrowers.filter(b =>
    b.borrower_name.toLowerCase().includes(search.toLowerCase()) ||
    b.email.toLowerCase().includes(search.toLowerCase()) ||
    b.lmsb_id.toLowerCase().includes(search.toLowerCase())
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        const { password, ...updateData } = form;
        await API.put(`/borrowers/${editId}`, updateData);
        toast.success("Borrower updated!");
      } else {
        await API.post("/borrowers/", form);
        toast.success("Borrower added! LMSB ID auto-generated.");
      }
      setForm(emptyForm); setEditId(null); setShowForm(false);
      fetchBorrowers();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Error saving borrower");
    }
  };

  const handleEdit = (b) => {
    setForm({ borrower_name: b.borrower_name, email: b.email, phone: b.phone, password: "" });
    setEditId(b.borrower_id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this borrower?")) return;
    await API.delete(`/borrowers/${id}`);
    toast.success("Borrower deleted!");
    fetchBorrowers();
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Borrowers <span className="count-badge">{borrowers.length}</span></h1>
        <button className="btn btn-primary" onClick={() => { setForm(emptyForm); setEditId(null); setShowForm(true); }}>
          + Add Borrower
        </button>
      </div>

      <div className="search-form" style={{ marginBottom: 20 }}>
        <input className="input search-input" placeholder="Search by name, email or LMSB ID..." value={search} onChange={e => setSearch(e.target.value)} />
        <span style={{ color: "var(--text-muted)", fontSize: "0.85rem", whiteSpace: "nowrap" }}>{filtered.length} results</span>
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>{editId ? "Edit Borrower" : "Add New Borrower"}</h2>
            {!editId && <p className="hint-row" style={{ marginBottom: 12 }}>⚡ LMSB ID will be auto-generated (e.g. LMS0021)</p>}
            <form onSubmit={handleSubmit} className="form">
              <input className="input" placeholder="Full Name" value={form.borrower_name} onChange={e => setForm({ ...form, borrower_name: e.target.value })} required />
              <input className="input" type="email" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
              <input className="input" placeholder="Phone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} required />
              {!editId && <input className="input" type="password" placeholder="Password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />}
              <div className="form-actions">
                <button type="submit" className="btn btn-primary">{editId ? "Update" : "Add"}</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <table className="table">
        <thead>
          <tr><th>LMSB ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {filtered.map((b) => (
            <tr key={b.borrower_id}>
              <td><code className="lms-id">{b.lmsb_id}</code></td>
              <td>{b.borrower_name}</td>
              <td>{b.email}</td>
              <td>{b.phone}</td>
              <td>
                <button className="btn btn-sm btn-edit" onClick={() => handleEdit(b)}>Edit</button>
                <button className="btn btn-sm btn-danger" onClick={() => handleDelete(b.borrower_id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
