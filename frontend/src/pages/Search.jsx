import { useState, useMemo } from "react";
import API from "../services/api";

export default function Search() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  // Filters
  const [filterCategory, setFilterCategory] = useState("All");
  const [filterAuthor, setFilterAuthor] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");

  // Sorting
  const [sortField, setSortField] = useState(null);
  const [sortDir, setSortDir] = useState("asc");

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFilterCategory("All");
    setFilterAuthor("All");
    setFilterStatus("All");
    setSortField(null);
    try {
      const res = await API.get(`/search?q=${encodeURIComponent(query)}`);
      setResults(res.data);
      setSearched(true);
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir(d => d === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  const sortIcon = (field) => {
    if (sortField !== field) return <span className="sort-icon neutral">⇅</span>;
    return <span className="sort-icon active">{sortDir === "asc" ? "↑" : "↓"}</span>;
  };

  // Unique values for filter dropdowns
  const categories = useMemo(() => {
    const cats = [...new Set(results.map(b => b.category))].sort();
    return ["All", ...cats];
  }, [results]);

  const authors = useMemo(() => {
    const auths = [...new Set(results.map(b => b.author))].sort();
    return ["All", ...auths];
  }, [results]);

  // Apply filters then sort
  const filtered = useMemo(() => {
    let data = results.filter(b => {
      if (filterCategory !== "All" && b.category !== filterCategory) return false;
      if (filterAuthor !== "All" && b.author !== filterAuthor) return false;
      if (filterStatus !== "All" && b.availability_status !== filterStatus) return false;
      return true;
    });

    if (sortField) {
      data = [...data].sort((a, b) => {
        let aVal = a[sortField]?.toLowerCase?.() ?? a[sortField];
        let bVal = b[sortField]?.toLowerCase?.() ?? b[sortField];
        if (aVal < bVal) return sortDir === "asc" ? -1 : 1;
        if (aVal > bVal) return sortDir === "asc" ? 1 : -1;
        return 0;
      });
    }

    return data;
  }, [results, filterCategory, filterAuthor, filterStatus, sortField, sortDir]);

  const activeFilters = [
    filterCategory !== "All" && { label: `Category: ${filterCategory}`, clear: () => setFilterCategory("All") },
    filterAuthor !== "All" && { label: `Author: ${filterAuthor}`, clear: () => setFilterAuthor("All") },
    filterStatus !== "All" && { label: `Status: ${filterStatus}`, clear: () => setFilterStatus("All") },
  ].filter(Boolean);

  return (
    <div className="page">
      <h1 className="page-title">Search Books</h1>
      <p style={{ color: "var(--text-muted)", marginBottom: 20 }}>
        Search across 500+ books by title, author, or category.
      </p>

      {/* Search bar */}
      <form onSubmit={handleSearch} className="search-form">
        <input
          className="input search-input"
          placeholder="e.g. 'Orwell' or 'Science Fiction' or 'Clean Code'"
          value={query}
          onChange={e => setQuery(e.target.value)}
          required
        />
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? "Searching..." : "Search"}
        </button>
      </form>

      {searched && (
        <>
          {/* Filter bar — only shown after search */}
          {results.length > 0 && (
            <div className="filter-bar">
              <div className="filter-group">
                <label className="filter-label">Category</label>
                <select
                  className="input filter-select"
                  value={filterCategory}
                  onChange={e => setFilterCategory(e.target.value)}
                >
                  {categories.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label className="filter-label">Author</label>
                <select
                  className="input filter-select"
                  value={filterAuthor}
                  onChange={e => setFilterAuthor(e.target.value)}
                >
                  {authors.map(a => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label className="filter-label">Status</label>
                <select
                  className="input filter-select"
                  value={filterStatus}
                  onChange={e => setFilterStatus(e.target.value)}
                >
                  <option value="All">All</option>
                  <option value="available">Available</option>
                  <option value="borrowed">Borrowed</option>
                </select>
              </div>

              {activeFilters.length > 0 && (
                <button
                  className="btn btn-secondary btn-sm"
                  style={{ alignSelf: "flex-end" }}
                  onClick={() => { setFilterCategory("All"); setFilterAuthor("All"); setFilterStatus("All"); }}
                >
                  Clear All
                </button>
              )}
            </div>
          )}

          {/* Active filter pills */}
          {activeFilters.length > 0 && (
            <div className="filter-pills">
              {activeFilters.map((f, i) => (
                <span key={i} className="filter-pill">
                  {f.label}
                  <button className="pill-remove" onClick={f.clear}>✕</button>
                </span>
              ))}
            </div>
          )}

          {/* Results count */}
          <p className="result-count" style={{ marginTop: 16 }}>
            Showing <strong>{filtered.length}</strong> of <strong>{results.length}</strong> results for "<strong>{query}</strong>"
          </p>

          {filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🔍</div>
              <p>No books match the current filters.</p>
              <button className="btn btn-secondary" style={{ marginTop: 12 }}
                onClick={() => { setFilterCategory("All"); setFilterAuthor("All"); setFilterStatus("All"); }}>
                Clear Filters
              </button>
            </div>
          ) : (
            <table className="table" style={{ marginTop: 12 }}>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>
                    <button className="sort-btn" onClick={() => handleSort("title")}>
                      Title {sortIcon("title")}
                    </button>
                  </th>
                  <th>
                    <button className="sort-btn" onClick={() => handleSort("author")}>
                      Author {sortIcon("author")}
                    </button>
                  </th>
                  <th>
                    <button className="sort-btn" onClick={() => handleSort("category")}>
                      Category {sortIcon("category")}
                    </button>
                  </th>
                  <th>ISBN</th>
                  <th>
                    <button className="sort-btn" onClick={() => handleSort("availability_status")}>
                      Status {sortIcon("availability_status")}
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(b => (
                  <tr key={b.book_id}>
                    <td>{b.book_id}</td>
                    <td><strong>{b.title}</strong></td>
                    <td>{b.author}</td>
                    <td>{b.category}</td>
                    <td style={{ fontSize: "0.8rem" }}>{b.isbn}</td>
                    <td>
                      <span className={`badge ${b.availability_status}`}>
                        {b.availability_status}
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
