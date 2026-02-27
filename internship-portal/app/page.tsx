"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { getOpportunities, categoryConfig, type Opportunity } from "@/lib/store";

// Red-toned logo colors
const LOGO_COLORS: Record<string, string> = {
  TN: "linear-gradient(135deg, #dc2626, #b91c1c)",
  DM: "linear-gradient(135deg, #991b1b, #7f1d1d)",
  GS: "linear-gradient(135deg, #b91c1c, #dc2626)",
  CB: "linear-gradient(135deg, #ef4444, #dc2626)",
  PC: "linear-gradient(135deg, #f87171, #ef4444)",
  IS: "linear-gradient(135deg, #7f1d1d, #991b1b)",
};

export default function HomePage() {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");
  const [filterType, setFilterType] = useState("All");

  useEffect(() => {
    setOpportunities(getOpportunities());
  }, []);

  const categories = ["All", "Internship", "Placement", "Research Fellowship"];
  const types = ["All", "Remote", "On-site", "Hybrid"];

  const filtered = opportunities.filter((o) => {
    const matchSearch =
      o.title.toLowerCase().includes(search.toLowerCase()) ||
      o.company.toLowerCase().includes(search.toLowerCase()) ||
      o.skills.some((s) => s.toLowerCase().includes(search.toLowerCase()));
    const matchCat = filterCategory === "All" || o.category === filterCategory;
    const matchType = filterType === "All" || o.type === filterType;
    return matchSearch && matchCat && matchType;
  });

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)" }}>
      {/* ── Navbar ── */}
      <nav style={{ background: "rgba(8,8,8,0.97)", backdropFilter: "blur(20px)", borderBottom: "1px solid var(--border)", position: "sticky", top: 0, zIndex: 40, padding: "0 24px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", height: 64, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#dc2626,#b91c1c)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, boxShadow: "0 4px 12px rgba(220,38,38,0.4)" }}>🚀</div>
            <span style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontWeight: 800, fontSize: 20, background: "linear-gradient(135deg,#dc2626,#f87171)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>InternHub</span>
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            <Link href="/track">
              <button className="btn-secondary" style={{ padding: "8px 16px", fontSize: 13 }}>📊 Track Status</button>
            </Link>
            <Link href="/admin">
              <button className="btn-primary" style={{ padding: "8px 16px", fontSize: 13 }}>🛡 Admin Panel</button>
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "60px 24px 40px", textAlign: "center" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(220,38,38,0.08)", border: "1px solid rgba(220,38,38,0.25)", borderRadius: 20, padding: "6px 16px", fontSize: 13, color: "#f87171", marginBottom: 24 }}>
          ✨ {opportunities.length} opportunities available
        </div>
        <h1 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: "clamp(36px,5vw,62px)", fontWeight: 800, lineHeight: 1.1, marginBottom: 20 }}>
          Launch Your Career with{" "}
          <span className="gradient-text">Top Opportunities</span>
        </h1>
        <p style={{ fontSize: 18, color: "var(--text-secondary)", maxWidth: 560, margin: "0 auto 40px" }}>
          Browse internships, placements & research fellowships. Apply in minutes and track your status in real time.
        </p>

        {/* Search + Filters */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center", maxWidth: 860, margin: "0 auto" }}>
          <input id="search-input" className="form-input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="🔍  Search roles, companies, skills…" style={{ maxWidth: 380, flex: "1 1 200px" }} />
          <select id="filter-category" className="form-input" value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} style={{ maxWidth: 220, flex: "0 1 200px" }}>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select id="filter-type" className="form-input" value={filterType} onChange={(e) => setFilterType(e.target.value)} style={{ maxWidth: 160, flex: "0 1 140px" }}>
            {types.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
      </div>

      {/* ── Category Pills ── */}
      <div style={{ maxWidth: 1200, margin: "0 auto 32px", padding: "0 24px", display: "flex", gap: 14 }}>
        {(["Internship", "Placement", "Research Fellowship"] as const).map((cat) => {
          const cc = categoryConfig[cat];
          const count = opportunities.filter((o) => o.category === cat).length;
          return (
            <button
              key={cat}
              onClick={() => setFilterCategory(filterCategory === cat ? "All" : cat)}
              style={{ flex: 1, background: filterCategory === cat ? cc.bg : "rgba(255,255,255,0.02)", border: `1px solid ${filterCategory === cat ? cc.border : "var(--border)"}`, borderRadius: 12, padding: "14px 16px", cursor: "pointer", transition: "all 0.2s", display: "flex", alignItems: "center", gap: 10 }}
            >
              <span style={{ fontSize: 22 }}>{cc.icon}</span>
              <div style={{ textAlign: "left" }}>
                <div style={{ fontWeight: 700, fontSize: 14, color: filterCategory === cat ? cc.color : "var(--text-primary)" }}>{cat}</div>
                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{count} openings</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* ── Stats Row ── */}
      <div style={{ maxWidth: 1200, margin: "0 auto 40px", padding: "0 24px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 14 }}>
        {[
          { label: "Open Roles", value: opportunities.length, icon: "💼" },
          { label: "Companies", value: new Set(opportunities.map((o) => o.company)).size, icon: "🏢" },
          { label: "Remote Roles", value: opportunities.filter((o) => o.type === "Remote").length, icon: "🌍" },
          { label: "Total Applicants", value: opportunities.reduce((a, o) => a + o.applicants, 0), icon: "👥" },
        ].map((s) => (
          <div className="stat-card" key={s.label}>
            <div style={{ fontSize: 26, marginBottom: 8 }}>{s.icon}</div>
            <div style={{ fontSize: 30, fontWeight: 800, background: "linear-gradient(135deg,#dc2626,#f87171)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{s.value}</div>
            <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* ── Opportunity Grid ── */}
      <div className="card-grid" style={{ maxWidth: 1200, margin: "0 auto", padding: "0 24px 80px", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 18 }}>
        {filtered.length === 0 && (
          <div style={{ gridColumn: "1/-1", textAlign: "center", padding: "60px", color: "var(--text-muted)" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
            <p>No opportunities match your filters.</p>
          </div>
        )}
        {filtered.map((opp) => <OpportunityCard key={opp.id} opp={opp} />)}
      </div>
    </div>
  );
}

function OpportunityCard({ opp }: { opp: Opportunity }) {
  const cc = categoryConfig[opp.category] || categoryConfig["Internship"];
  const daysLeft = Math.max(0, Math.ceil((new Date(opp.deadline).getTime() - Date.now()) / 86400000));

  return (
    <Link href={`/opportunity/${opp.id}`} style={{ textDecoration: "none" }}>
      <div className="glass-card animate-fade-up" style={{ padding: 24, cursor: "pointer", height: "100%", display: "flex", flexDirection: "column" }}>
        {/* Header */}
        <div style={{ display: "flex", gap: 14, alignItems: "flex-start", marginBottom: 14 }}>
          <div style={{ width: 50, height: 50, borderRadius: 14, background: LOGO_COLORS[opp.logo] || "linear-gradient(135deg,#dc2626,#b91c1c)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 15, color: "white", flexShrink: 0, boxShadow: "0 4px 12px rgba(220,38,38,0.25)" }}>
            {opp.logo || opp.company.slice(0, 2).toUpperCase()}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3 style={{ fontWeight: 700, fontSize: 15, color: "var(--text-primary)", marginBottom: 3, lineHeight: 1.3 }}>{opp.title}</h3>
            <p style={{ color: "var(--text-secondary)", fontSize: 13 }}>{opp.company}</p>
          </div>
          {/* Category badge */}
          <span className="badge" style={{ border: `1px solid ${cc.border}`, color: cc.color, background: cc.bg, flexShrink: 0, fontSize: 11 }}>
            {cc.icon} {opp.category}
          </span>
        </div>

        {/* Meta */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, fontSize: 13, color: "var(--text-secondary)", marginBottom: 12 }}>
          <span>📍 {opp.location}</span>
          <span>⏱ {opp.duration}</span>
          <span>💰 {opp.stipend}</span>
        </div>

        {/* Skills */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14, flex: 1 }}>
          {opp.skills.slice(0, 4).map((s) => (
            <span key={s} style={{ background: "rgba(220,38,38,0.08)", border: "1px solid rgba(220,38,38,0.2)", color: "#f87171", borderRadius: 6, padding: "3px 8px", fontSize: 12, fontWeight: 500 }}>{s}</span>
          ))}
          {opp.skills.length > 4 && <span style={{ color: "var(--text-muted)", fontSize: 12, padding: "3px 0" }}>+{opp.skills.length - 4} more</span>}
        </div>

        {/* Footer */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 12, borderTop: "1px solid var(--border)" }}>
          <div style={{ display: "flex", gap: 12, fontSize: 12, color: "var(--text-muted)" }}>
            <span>👥 {opp.applicants} applied</span>
            <span style={{ color: daysLeft <= 7 ? "#ef4444" : daysLeft <= 14 ? "#f59e0b" : "var(--text-muted)", fontWeight: daysLeft <= 7 ? 600 : 400 }}>⏳ {daysLeft}d left</span>
          </div>
          <span style={{
            background: opp.type === "Remote" ? "rgba(16,185,129,0.12)" : opp.type === "Hybrid" ? "rgba(220,38,38,0.1)" : "rgba(245,158,11,0.12)",
            color: opp.type === "Remote" ? "#34d399" : opp.type === "Hybrid" ? "#f87171" : "#fbbf24",
            border: `1px solid ${opp.type === "Remote" ? "rgba(16,185,129,0.3)" : opp.type === "Hybrid" ? "rgba(220,38,38,0.25)" : "rgba(245,158,11,0.3)"}`,
            borderRadius: 6, padding: "4px 10px", fontSize: 11, fontWeight: 600,
          }}>
            {opp.type}
          </span>
        </div>
      </div>
    </Link>
  );
}
