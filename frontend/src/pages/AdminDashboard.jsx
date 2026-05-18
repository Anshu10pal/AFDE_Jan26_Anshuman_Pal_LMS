import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from "recharts";

const COLORS = ["#00c8f0","#00d48a","#f0a500","#9580f8","#f060a8","#f08040","#4fc3f7","#81c784","#ffee58","#ef9a9a","#80cbc4","#ce93d8"];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:"rgba(3,8,22,0.97)", border:"1px solid rgba(0,200,240,0.22)", borderRadius:8, padding:"9px 13px", fontSize:"0.8rem", color:"#94b8cc" }}>
      {label && <p style={{ color:"#fff", fontWeight:700, marginBottom:3 }}>{label}</p>}
      {payload.map((p,i) => <p key={i} style={{ color:p.color }}>{p.name}: <strong>{p.value}</strong></p>)}
    </div>
  );
};

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const navigate = useNavigate();

  useEffect(() => {
    API.get("/dashboard/admin").then(r => setData(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div style={{fontSize:"1.8rem",marginBottom:10}}>⚡</div>Loading dashboard...</div>;

  const utilizationRate = Math.round((data.borrowed_books / data.total_books) * 100);
  const borrowerBarData = data.borrower_report.map(b => ({ name: b.lmsb_id, fullName: b.borrower_name, Borrowed: b.active_borrows, Free: 5 - b.active_borrows }));

  // Tile click handlers
  const tileActions = {
    total:        () => navigate("/books"),
    available:    () => navigate("/books", { state: { filterStatus: "available" } }),
    borrowed:     () => navigate("/books", { state: { filterStatus: "borrowed" } }),
    borrowers:    () => navigate("/borrowers"),
    transactions: () => navigate("/transactions"),
    limit:        () => setActiveTab("borrowers"),
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">Library operations overview · real-time</p>
        </div>
        <div className="tab-btn-group">
          {[["overview","Overview"],["borrowers","Borrower Report"],["recent","Recent Activity"]].map(([t,l]) => (
            <button key={t} className={`btn ${activeTab===t?"btn-primary":"btn-ghost"}`} onClick={() => setActiveTab(t)}>{l}</button>
          ))}
        </div>
      </div>

      {activeTab === "overview" && (
        <>
          <div className="stats-grid">
            {[
              { key:"total", cls:"total", icon:"📚", val:data.total_books, label:"Total Books", hint:"Click to browse all" },
              { key:"available", cls:"available", icon:"✅", val:data.available_books, label:"Available", hint:"Click to filter available" },
              { key:"borrowed", cls:"borrowed", icon:"📖", val:data.borrowed_books, label:"Currently Borrowed", hint:"Click to see borrowed" },
            ].map(({ key, cls, icon, val, label, hint }) => (
              <div key={key} className={`stat-card ${cls}`} onClick={tileActions[key]} title={hint}>
                <span className="stat-icon">{icon}</span>
                <div className="stat-value">{val}</div>
                <div className="stat-label">{label}</div>
                <div className="stat-hint">↗ {hint}</div>
              </div>
            ))}
          </div>

          <div className="stats-grid">
            {[
              { key:"borrowers", cls:"borrowers", icon:"👥", val:data.total_borrowers, label:"Total Borrowers", hint:"Go to borrowers" },
              { key:"transactions", cls:"transactions", icon:"🔄", val:data.total_transactions, label:"Total Transactions", hint:"View all transactions" },
              { key:"limit", cls:"limit", icon:"⚠️", val:data.borrower_report.filter(b=>b.active_borrows===5).length, label:"At Max Capacity", hint:"View capacity report" },
            ].map(({ key, cls, icon, val, label, hint }) => (
              <div key={key} className={`stat-card ${cls}`} onClick={tileActions[key]} title={hint}>
                <span className="stat-icon">{icon}</span>
                <div className="stat-value">{val}</div>
                <div className="stat-label">{label}</div>
                <div className="stat-hint">↗ {hint}</div>
              </div>
            ))}
          </div>

          {/* Utilization bar */}
          <div className="capacity-section">
            <div className="capacity-label">
              <span style={{color:"var(--text-bright)",fontWeight:700}}>Library Utilization</span>
              <span style={{color:"var(--cyan)",fontFamily:"var(--font-mono)",fontSize:"0.78rem"}}>{utilizationRate}% books in circulation</span>
            </div>
            <div className="capacity-bar-lg">
              <div className="capacity-fill-lg" style={{ width:`${utilizationRate}%`, background: utilizationRate>75?"linear-gradient(90deg,#f04060,#f08040)": utilizationRate>40?"linear-gradient(90deg,#f0a500,#00d48a)":"linear-gradient(90deg,#00c8f0,#00d48a)" }} />
            </div>
          </div>

          {/* Charts */}
          <div className="charts-row">
            <div className="chart-card">
              <div className="chart-title">Books by Category</div>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={data.category_distribution} dataKey="count" nameKey="category" cx="50%" cy="50%" outerRadius={105} innerRadius={42} paddingAngle={2}
                    label={({category,percent}) => percent>0.05?`${category} ${(percent*100).toFixed(0)}%`:""} labelLine={{ stroke:"rgba(148,184,204,0.4)" }}>
                    {data.category_distribution.map((_,i) => <Cell key={i} fill={COLORS[i%COLORS.length]} />)}
                  </Pie>
                  <Tooltip content={<CustomTooltip/>}/>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="chart-card">
              <div className="chart-title">Availability Split</div>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={[{name:"Available",value:data.available_books},{name:"Borrowed",value:data.borrowed_books}]}
                    dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={105} innerRadius={52} paddingAngle={3}
                    label={({name,percent}) => `${name} ${(percent*100).toFixed(0)}%`} labelLine={{ stroke:"rgba(148,184,204,0.4)" }}>
                    <Cell fill="#00d48a"/>
                    <Cell fill="#f0a500"/>
                  </Pie>
                  <Tooltip content={<CustomTooltip/>}/>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}

      {activeTab === "borrowers" && (
        <div className="section">
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
            <h2 className="section-title" style={{margin:0}}>Borrower Capacity Report</h2>
            <span style={{fontSize:"0.72rem",color:"var(--text-dim)",fontFamily:"var(--font-mono)"}}>Max {data.max_borrow_limit} books/person</span>
          </div>
          <div className="chart-card" style={{marginBottom:16}}>
            <div className="chart-title">Active Borrows per Member</div>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={borrowerBarData} margin={{top:8,right:8,left:-14,bottom:55}}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(48,100,140,0.12)"/>
                <XAxis dataKey="name" angle={-40} textAnchor="end" tick={{fontSize:9,fill:"#445a6a",fontFamily:"monospace"}}/>
                <YAxis domain={[0,5]} ticks={[0,1,2,3,4,5]} tick={{fontSize:9,fill:"#445a6a"}}/>
                <Tooltip content={<CustomTooltip/>}/>
                <Legend wrapperStyle={{fontSize:"0.74rem",color:"#5a7a8a",paddingTop:8}}/>
                <Bar dataKey="Borrowed" fill="#00c8f0" stackId="a"/>
                <Bar dataKey="Free" fill="rgba(255,255,255,0.05)" stackId="a" radius={[4,4,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <table className="table">
            <thead>
              <tr><th>LMSB ID</th><th>Name</th><th>Email</th><th>Borrowed</th><th>Capacity</th><th>Status</th></tr>
            </thead>
            <tbody>
              {data.borrower_report.map(b => (
                <tr key={b.borrower_id}>
                  <td><code className="lms-id">{b.lmsb_id}</code></td>
                  <td style={{color:"var(--text-bright)",fontWeight:500}}>{b.borrower_name}</td>
                  <td style={{fontSize:"0.78rem"}}>{b.email}</td>
                  <td style={{fontFamily:"var(--font-mono)",color:"var(--text-bright)"}}>{b.active_borrows}</td>
                  <td style={{width:120}}>
                    <div style={{display:"flex",alignItems:"center",gap:7}}>
                      <div className="capacity-bar" style={{flex:1}}>
                        <div className="capacity-fill" style={{width:`${(b.active_borrows/5)*100}%`,background:b.active_borrows===5?"var(--red)":b.active_borrows>=3?"var(--amber)":"var(--cyan)"}}/>
                      </div>
                      <span style={{fontSize:"0.67rem",color:"var(--text-dim)",fontFamily:"var(--font-mono)",whiteSpace:"nowrap"}}>{b.capacity_used}</span>
                    </div>
                  </td>
                  <td>{b.active_borrows===5?<span className="badge FULL">FULL</span>:b.active_borrows===0?<span className="badge available">Free</span>:<span className="badge partial">Active</span>}</td>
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
              <tr><th>#</th><th>Book</th><th>Borrower</th><th>LMSB ID</th><th>Borrowed At</th><th>Returned At</th><th>Status</th></tr>
            </thead>
            <tbody>
              {data.recent_transactions.map(t => (
                <tr key={t.transaction_id}>
                  <td style={{fontFamily:"var(--font-mono)",color:"var(--text-dim)",fontSize:"0.78rem"}}>#{t.transaction_id}</td>
                  <td><div style={{fontWeight:600,color:"var(--text-bright)",fontSize:"0.84rem"}}>{t.book_title}</div><div style={{fontSize:"0.72rem",color:"var(--text-dim)"}}>{t.book_author}</div></td>
                  <td style={{fontSize:"0.84rem"}}>{t.borrower_name}</td>
                  <td><code className="lms-id">{t.lmsb_id}</code></td>
                  <td style={{whiteSpace:"nowrap",fontSize:"0.76rem",fontFamily:"var(--font-mono)"}}>{new Date(t.borrow_date).toLocaleString()}</td>
                  <td style={{whiteSpace:"nowrap",fontSize:"0.76rem",fontFamily:"var(--font-mono)"}}>{t.return_date?new Date(t.return_date).toLocaleString():"—"}</td>
                  <td><span className={`badge ${t.return_date?"returned":"borrowed"}`}>{t.return_date?"Returned":"Active"}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
