"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
    getOpportunities,
    getApplications,
    getApplicationsByOpportunity,
    saveOpportunity,
    deleteOpportunity,
    updateApplicationStatus,
    statusConfig,
    categoryConfig,
    type Opportunity,
    type OpportunityCategory,
    type Application,
    type ApplicationStatus,
} from "@/lib/store";

type AdminView = "dashboard" | "post" | "applications" | "detail";

// ── blank form ───────────────────────────────────────────────────────────────
const blankOpp = (): Partial<Opportunity> => ({
    category: "Internship",
    title: "",
    company: "",
    logo: "",
    location: "",
    type: "Remote",
    duration: "",
    stipend: "",
    domain: "",
    skills: [],
    description: "",
    responsibilities: [],
    requirements: [],
    openings: 1,
    deadline: "",
    postedDate: new Date().toISOString().slice(0, 10),
    applicants: 0,
});

export default function AdminPage() {
    const [authed, setAuthed] = useState(false);
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [view, setView] = useState<AdminView>("dashboard");
    const [selectedOppId, setSelectedOppId] = useState<string | null>(null);
    const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
    const [allApplications, setAllApplications] = useState<Application[]>([]);
    const [selectedApp, setSelectedApp] = useState<Application | null>(null);
    const [filterStatus, setFilterStatus] = useState("all");
    const [statusNote, setStatusNote] = useState("");
    const [interviewDate, setInterviewDate] = useState("");

    // Post form state
    const [postForm, setPostForm] = useState<Partial<Opportunity>>(blankOpp());
    const [skillInput, setSkillInput] = useState("");
    const [respInput, setRespInput] = useState("");
    const [reqInput, setReqInput] = useState("");
    const [editingOppId, setEditingOppId] = useState<string | null>(null);
    const [postSuccess, setPostSuccess] = useState(false);

    const refresh = useCallback(() => {
        setOpportunities(getOpportunities());
        setAllApplications(getApplications());
    }, []);

    useEffect(() => { if (authed) refresh(); }, [authed, refresh]);

    // ── Login ─────────────────────────────────────────────────────────────────
    const login = (e: React.FormEvent) => {
        e.preventDefault();
        if (password === "admin123") { setAuthed(true); setError(""); }
        else setError("Invalid password. Hint: admin123");
    };

    if (!authed) {
        return (
            <div style={{ minHeight: "100vh", background: "var(--bg-primary)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
                <div className="glass-card animate-fade-up" style={{ width: "100%", maxWidth: 420, padding: 44 }}>
                    <div style={{ textAlign: "center", marginBottom: 32 }}>
                        <div style={{ width: 64, height: 64, borderRadius: 18, background: "linear-gradient(135deg,#dc2626,#b91c1c)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, margin: "0 auto 16px" }}>🛡</div>
                        <h1 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 26, fontWeight: 800, marginBottom: 6 }}>Admin Portal</h1>
                        <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>Authorized personnel only</p>
                    </div>
                    <form onSubmit={login}>
                        <div style={{ marginBottom: 16 }}>
                            <label className="form-label">Password</label>
                            <input id="admin-password" className="form-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter admin password" autoFocus />
                        </div>
                        {error && <p style={{ color: "#f87171", fontSize: 13, marginBottom: 12 }}>{error}</p>}
                        <button id="admin-login-btn" type="submit" className="btn-primary" style={{ width: "100%", justifyContent: "center", padding: "13px" }}>🔐 Login</button>
                    </form>
                    <div style={{ marginTop: 16, padding: "10px 14px", background: "rgba(220,38,38,0.06)", borderRadius: 8, fontSize: 12, color: "var(--text-muted)", textAlign: "center" }}>
                        Demo password: <code style={{ color: "#f87171" }}>admin123</code>
                    </div>
                    <div style={{ marginTop: 18, textAlign: "center" }}>
                        <Link href="/" style={{ color: "var(--text-muted)", fontSize: 13, textDecoration: "none" }}>← Back to Student View</Link>
                    </div>
                </div>
            </div>
        );
    }

    // ── Stat summary ──────────────────────────────────────────────────────────
    const totalApps = allApplications.length;
    const pending = allApplications.filter((a) => a.status === "pending").length;
    const selected = allApplications.filter((a) => a.status === "selected").length;
    const interviews = allApplications.filter((a) => a.status === "interview_scheduled").length;

    const updateStatus = (id: string, status: ApplicationStatus) => {
        updateApplicationStatus(id, status, interviewDate || undefined, statusNote || undefined);
        refresh();
        if (selectedApp?.id === id) {
            setSelectedApp((prev) => prev ? { ...prev, status, interviewDate: interviewDate || prev.interviewDate, adminNotes: statusNote || prev.adminNotes } : null);
        }
    };

    // ── Post helpers ──────────────────────────────────────────────────────────
    const startEdit = (opp: Opportunity) => {
        setPostForm({ ...opp });
        setEditingOppId(opp.id);
        setSkillInput("");
        setRespInput("");
        setReqInput("");
        setPostSuccess(false);
        setView("post");
    };

    const submitPost = (e: React.FormEvent) => {
        e.preventDefault();
        if (!postForm.title || !postForm.company || !postForm.description) {
            alert("Please fill Title, Company, and Description.");
            return;
        }
        const opp: Opportunity = {
            id: editingOppId || `opp-${Date.now()}`,
            category: (postForm.category as OpportunityCategory) || "Internship",
            title: postForm.title!,
            company: postForm.company!,
            logo: postForm.logo || postForm.company!.slice(0, 2).toUpperCase(),
            location: postForm.location || "India",
            type: (postForm.type as Opportunity["type"]) || "Remote",
            duration: postForm.duration || "3 Months",
            stipend: postForm.stipend || "Unpaid",
            domain: postForm.domain || "General",
            skills: postForm.skills || [],
            description: postForm.description!,
            responsibilities: postForm.responsibilities || [],
            requirements: postForm.requirements || [],
            openings: postForm.openings || 1,
            deadline: postForm.deadline || new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
            postedDate: postForm.postedDate || new Date().toISOString().slice(0, 10),
            applicants: postForm.applicants ?? 0,
        };
        saveOpportunity(opp);
        refresh();
        setEditingOppId(null);
        setPostForm(blankOpp());
        setPostSuccess(true);
        setTimeout(() => setPostSuccess(false), 3000);
    };

    const handleDeleteOpp = (id: string) => {
        if (!confirm("Delete this opportunity? This cannot be undone.")) return;
        deleteOpportunity(id);
        refresh();
    };

    // ── Pill-list helpers ─────────────────────────────────────────────────────
    const addToList = (field: "skills" | "responsibilities" | "requirements", value: string) => {
        if (!value.trim()) return;
        setPostForm((f) => ({ ...f, [field]: [...(f[field] as string[] || []), value.trim()] }));
    };
    const removeFromList = (field: "skills" | "responsibilities" | "requirements", idx: number) => {
        setPostForm((f) => ({ ...f, [field]: (f[field] as string[]).filter((_, i) => i !== idx) }));
    };

    return (
        <div style={{ minHeight: "100vh", background: "var(--bg-primary)", display: "flex" }}>
            {/* ── Sidebar ── */}
            <aside style={{ width: 240, background: "rgba(8,8,8,0.98)", borderRight: "1px solid var(--border)", padding: "24px 12px", display: "flex", flexDirection: "column", position: "sticky", top: 0, height: "100vh", flexShrink: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 8px 24px", borderBottom: "1px solid var(--border)", marginBottom: 16 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#dc2626,#b91c1c)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, boxShadow: "0 4px 12px rgba(220,38,38,0.35)" }}>🛡</div>
                    <div>
                        <div style={{ fontWeight: 800, fontSize: 15 }}>Admin</div>
                        <div style={{ fontSize: 11, color: "var(--text-muted)" }}>InternHub Panel</div>
                    </div>
                </div>

                <nav style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1 }}>
                    <button id="nav-dashboard" className={`nav-link ${view === "dashboard" ? "active" : ""}`} onClick={() => { setView("dashboard"); setSelectedApp(null); }}>📊 Dashboard</button>
                    <button id="nav-post" className={`nav-link ${view === "post" ? "active" : ""}`} onClick={() => { setEditingOppId(null); setPostForm(blankOpp()); setView("post"); }}>➕ Post Opening</button>
                    <button id="nav-applications" className={`nav-link ${view === "applications" || view === "detail" ? "active" : ""}`} onClick={() => { setView("applications"); setSelectedOppId(null); setSelectedApp(null); }}>📋 Applications</button>
                </nav>

                <div style={{ paddingTop: 16, borderTop: "1px solid var(--border)" }}>
                    <Link href="/" style={{ textDecoration: "none" }}>
                        <button className="nav-link" style={{ color: "var(--text-muted)" }}>🔗 Student View</button>
                    </Link>
                    <button className="nav-link" style={{ color: "#f87171" }} onClick={() => setAuthed(false)}>🚪 Logout</button>
                </div>
            </aside>

            {/* ── Main ── */}
            <main style={{ flex: 1, padding: "32px 28px", overflowY: "auto", minHeight: "100vh" }}>

                {/* ════ DASHBOARD ════ */}
                {view === "dashboard" && (
                    <div>
                        <div style={{ marginBottom: 28 }}>
                            <h2 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 26, fontWeight: 800, marginBottom: 6 }}>Dashboard Overview</h2>
                            <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>Manage all internship, placement & fellowship openings.</p>
                        </div>

                        {/* Stats */}
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 14, marginBottom: 32 }}>
                            {[
                                { label: "Openings Posted", value: opportunities.length, icon: "📌", color: "#f87171" },
                                { label: "Total Applications", value: totalApps, icon: "📋", color: "#dc2626" },
                                { label: "Pending Review", value: pending, icon: "⏳", color: "#f59e0b" },
                                { label: "Interviews Set", value: interviews, icon: "📅", color: "#e05757" },
                                { label: "Selected", value: selected, icon: "🎉", color: "#10b981" },
                            ].map((s) => (
                                <div className="stat-card" key={s.label}>
                                    <div style={{ fontSize: 26, marginBottom: 10 }}>{s.icon}</div>
                                    <div style={{ fontSize: 32, fontWeight: 800, color: s.color, marginBottom: 4 }}>{s.value}</div>
                                    <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>{s.label}</div>
                                </div>
                            ))}
                        </div>

                        {/* Category breakdown */}
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14, marginBottom: 28 }}>
                            {(["Internship", "Placement", "Research Fellowship"] as OpportunityCategory[]).map((cat) => {
                                const cc = categoryConfig[cat];
                                const count = opportunities.filter((o) => o.category === cat).length;
                                return (
                                    <div key={cat} style={{ background: cc.bg, border: `1px solid ${cc.border}`, borderRadius: 14, padding: "18px 20px" }}>
                                        <div style={{ fontSize: 24, marginBottom: 8 }}>{cc.icon}</div>
                                        <div style={{ fontSize: 26, fontWeight: 800, color: cc.color }}>{count}</div>
                                        <div style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 4 }}>{cat}</div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Opportunities table */}
                        <div className="glass-card" style={{ padding: 24 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                                <h3 style={{ fontSize: 17, fontWeight: 700 }}>📌 All Openings</h3>
                                <button className="btn-primary" style={{ fontSize: 12, padding: "7px 14px" }} onClick={() => { setEditingOppId(null); setPostForm(blankOpp()); setView("post"); }}>➕ Post New</button>
                            </div>
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Role</th><th>Category</th><th>Company</th><th>Apps</th><th>Selected</th><th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {opportunities.map((opp) => {
                                        const apps = getApplicationsByOpportunity(opp.id);
                                        const oppSelected = apps.filter((a) => a.status === "selected").length;
                                        const cc = categoryConfig[opp.category] ?? categoryConfig["Internship"];
                                        return (
                                            <tr key={opp.id}>
                                                <td style={{ fontWeight: 600 }}>{opp.title}</td>
                                                <td>
                                                    <span style={{ background: cc.bg, color: cc.color, border: `1px solid ${cc.border}`, padding: "3px 9px", borderRadius: 12, fontSize: 12, fontWeight: 600 }}>{cc.icon} {opp.category}</span>
                                                </td>
                                                <td style={{ color: "var(--text-secondary)" }}>{opp.company}</td>
                                                <td><span style={{ background: "rgba(220,38,38,0.08)", color: "#f87171", padding: "3px 10px", borderRadius: 12, fontSize: 13, fontWeight: 600 }}>{apps.length}</span></td>
                                                <td><span style={{ color: oppSelected ? "#10b981" : "var(--text-muted)", fontWeight: 600 }}>{oppSelected}</span></td>
                                                <td>
                                                    <div style={{ display: "flex", gap: 6 }}>
                                                        <button className="btn-secondary" style={{ fontSize: 11, padding: "5px 10px" }} onClick={() => { setSelectedOppId(opp.id); setView("applications"); }}>Apps →</button>
                                                        <button className="btn-secondary" style={{ fontSize: 11, padding: "5px 10px" }} onClick={() => startEdit(opp)}>✏️ Edit</button>
                                                        <button className="btn-danger" style={{ fontSize: 11, padding: "5px 8px" }} onClick={() => handleDeleteOpp(opp.id)}>🗑</button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* ════ POST NEW OPENING ════ */}
                {view === "post" && (
                    <div>
                        <div style={{ marginBottom: 28 }}>
                            <h2 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 26, fontWeight: 800, marginBottom: 6 }}>
                                {editingOppId ? "✏️ Edit Opening" : "➕ Post New Opening"}
                            </h2>
                            <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>Fill in the details — students will see this on the board.</p>
                        </div>

                        {postSuccess && (
                            <div className="animate-fade-up" style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)", borderRadius: 12, padding: "14px 20px", marginBottom: 20, display: "flex", gap: 12, alignItems: "center" }}>
                                <span style={{ fontSize: 22 }}>🎉</span>
                                <span style={{ color: "#34d399", fontWeight: 600 }}>Opening {editingOppId ? "updated" : "posted"} successfully!</span>
                            </div>
                        )}

                        <form onSubmit={submitPost}>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>

                                {/* Left column */}
                                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                                    {/* Category selector */}
                                    <div className="glass-card" style={{ padding: 22 }}>
                                        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14, color: "var(--text-secondary)" }}>📂 CATEGORY</h3>
                                        <div style={{ display: "flex", gap: 10 }}>
                                            {(["Internship", "Placement", "Research Fellowship"] as OpportunityCategory[]).map((cat) => {
                                                const cc = categoryConfig[cat];
                                                const active = postForm.category === cat;
                                                return (
                                                    <button
                                                        key={cat}
                                                        type="button"
                                                        onClick={() => setPostForm((f) => ({ ...f, category: cat }))}
                                                        style={{ flex: 1, padding: "12px 8px", borderRadius: 10, border: `2px solid ${active ? cc.color : "var(--border)"}`, background: active ? cc.bg : "transparent", color: active ? cc.color : "var(--text-muted)", fontSize: 12, fontWeight: 700, cursor: "pointer", transition: "all 0.2s", display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}
                                                    >
                                                        <span style={{ fontSize: 18 }}>{cc.icon}</span>{cat}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Basic info */}
                                    <div className="glass-card" style={{ padding: 22, display: "flex", flexDirection: "column", gap: 14 }}>
                                        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 2, color: "var(--text-secondary)" }}>📝 BASIC INFO</h3>
                                        <div>
                                            <label className="form-label">Job Title *</label>
                                            <input id="post-title" className="form-input" required value={postForm.title || ""} onChange={(e) => setPostForm((f) => ({ ...f, title: e.target.value }))} placeholder="e.g. Frontend Developer Intern" />
                                        </div>
                                        <div>
                                            <label className="form-label">Company Name *</label>
                                            <input id="post-company" className="form-input" required value={postForm.company || ""} onChange={(e) => setPostForm((f) => ({ ...f, company: e.target.value }))} placeholder="e.g. TechNova Inc." />
                                        </div>
                                        <div>
                                            <label className="form-label">Logo Abbrev. (2 letters)</label>
                                            <input id="post-logo" className="form-input" maxLength={2} value={postForm.logo || ""} onChange={(e) => setPostForm((f) => ({ ...f, logo: e.target.value.toUpperCase() }))} placeholder="TN" style={{ textTransform: "uppercase" }} />
                                        </div>
                                        <div>
                                            <label className="form-label">Domain / Field</label>
                                            <input id="post-domain" className="form-input" value={postForm.domain || ""} onChange={(e) => setPostForm((f) => ({ ...f, domain: e.target.value }))} placeholder="e.g. Engineering, Finance, Research…" />
                                        </div>
                                    </div>

                                    {/* Logistics */}
                                    <div className="glass-card" style={{ padding: 22, display: "flex", flexDirection: "column", gap: 14 }}>
                                        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 2, color: "var(--text-secondary)" }}>📍 LOGISTICS</h3>
                                        <div>
                                            <label className="form-label">Location</label>
                                            <input id="post-location" className="form-input" value={postForm.location || ""} onChange={(e) => setPostForm((f) => ({ ...f, location: e.target.value }))} placeholder="e.g. Bangalore, India / Remote" />
                                        </div>
                                        <div>
                                            <label className="form-label">Work Type</label>
                                            <select id="post-type" className="form-input" value={postForm.type || "Remote"} onChange={(e) => setPostForm((f) => ({ ...f, type: e.target.value as Opportunity["type"] }))}>
                                                <option>Remote</option><option>On-site</option><option>Hybrid</option>
                                            </select>
                                        </div>
                                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                                            <div>
                                                <label className="form-label">Duration</label>
                                                <input id="post-duration" className="form-input" value={postForm.duration || ""} onChange={(e) => setPostForm((f) => ({ ...f, duration: e.target.value }))} placeholder="3 Months" />
                                            </div>
                                            <div>
                                                <label className="form-label">Openings</label>
                                                <input id="post-openings" className="form-input" type="number" min={1} value={postForm.openings || 1} onChange={(e) => setPostForm((f) => ({ ...f, openings: parseInt(e.target.value) || 1 }))} />
                                            </div>
                                        </div>
                                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                                            <div>
                                                <label className="form-label">Stipend / CTC</label>
                                                <input id="post-stipend" className="form-input" value={postForm.stipend || ""} onChange={(e) => setPostForm((f) => ({ ...f, stipend: e.target.value }))} placeholder="₹15,000/month" />
                                            </div>
                                            <div>
                                                <label className="form-label">Application Deadline</label>
                                                <input id="post-deadline" className="form-input" type="date" value={postForm.deadline || ""} onChange={(e) => setPostForm((f) => ({ ...f, deadline: e.target.value }))} />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Right column */}
                                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

                                    {/* Description */}
                                    <div className="glass-card" style={{ padding: 22 }}>
                                        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14, color: "var(--text-secondary)" }}>📄 DESCRIPTION</h3>
                                        <textarea id="post-description" className="form-input" rows={5} required value={postForm.description || ""} onChange={(e) => setPostForm((f) => ({ ...f, description: e.target.value }))} placeholder="Describe what students will do, learn, and achieve…" style={{ resize: "vertical" }} />
                                    </div>

                                    {/* Skills */}
                                    <PillInput
                                        id="post-skills"
                                        title="🛠 SKILLS REQUIRED"
                                        items={postForm.skills || []}
                                        inputValue={skillInput}
                                        setInputValue={setSkillInput}
                                        onAdd={() => { addToList("skills", skillInput); setSkillInput(""); }}
                                        onRemove={(i) => removeFromList("skills", i)}
                                        placeholder="e.g. Python, React, SQL…"
                                    />

                                    {/* Responsibilities */}
                                    <PillInput
                                        id="post-resp"
                                        title="📋 RESPONSIBILITIES"
                                        items={postForm.responsibilities || []}
                                        inputValue={respInput}
                                        setInputValue={setRespInput}
                                        onAdd={() => { addToList("responsibilities", respInput); setRespInput(""); }}
                                        onRemove={(i) => removeFromList("responsibilities", i)}
                                        placeholder="Add a responsibility…"
                                    />

                                    {/* Requirements */}
                                    <PillInput
                                        id="post-req"
                                        title="✅ REQUIREMENTS"
                                        items={postForm.requirements || []}
                                        inputValue={reqInput}
                                        setInputValue={setReqInput}
                                        onAdd={() => { addToList("requirements", reqInput); setReqInput(""); }}
                                        onRemove={(i) => removeFromList("requirements", i)}
                                        placeholder="Add a requirement…"
                                    />
                                </div>
                            </div>

                            {/* Submit */}
                            <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
                                <button type="button" className="btn-secondary" style={{ padding: "13px 24px" }} onClick={() => setView("dashboard")}>Cancel</button>
                                <button id="post-submit-btn" type="submit" className="btn-primary" style={{ flex: 1, justifyContent: "center", padding: "13px" }}>
                                    {editingOppId ? "💾 Save Changes" : "🚀 Publish Opening"}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* ════ APPLICATIONS LIST ════ */}
                {(view === "applications") && !selectedApp && (
                    <ApplicationsList
                        opportunities={opportunities}
                        allApplications={allApplications}
                        selectedOppId={selectedOppId}
                        filterStatus={filterStatus}
                        setFilterStatus={setFilterStatus}
                        setSelectedOppId={setSelectedOppId}
                        onSelectApp={(app) => {
                            setSelectedApp(app);
                            setStatusNote(app.adminNotes || "");
                            setInterviewDate(app.interviewDate || "");
                            setView("detail");
                        }}
                        updateStatus={updateStatus}
                    />
                )}

                {/* ════ APPLICATION DETAIL ════ */}
                {view === "detail" && selectedApp && (
                    <ApplicationDetail
                        app={selectedApp}
                        opp={opportunities.find((o) => o.id === selectedApp.opportunityId)}
                        statusNote={statusNote}
                        setStatusNote={setStatusNote}
                        interviewDate={interviewDate}
                        setInterviewDate={setInterviewDate}
                        onBack={() => { setSelectedApp(null); setView("applications"); }}
                        onUpdateStatus={(status) => updateStatus(selectedApp.id, status)}
                    />
                )}
            </main>
        </div>
    );
}

// ── Pill Input Sub-component ──────────────────────────────────────────────────
function PillInput({
    id, title, items, inputValue, setInputValue, onAdd, onRemove, placeholder,
}: {
    id: string; title: string; items: string[]; inputValue: string;
    setInputValue: (v: string) => void; onAdd: () => void;
    onRemove: (i: number) => void; placeholder: string;
}) {
    return (
        <div className="glass-card" style={{ padding: 22 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14, color: "var(--text-secondary)" }}>{title}</h3>
            <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
                <input
                    id={id}
                    className="form-input"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); onAdd(); } }}
                    placeholder={placeholder}
                    style={{ flex: 1 }}
                />
                <button type="button" className="btn-primary" style={{ padding: "8px 16px", flexShrink: 0 }} onClick={onAdd}>+ Add</button>
            </div>
            {items.length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {items.map((item, i) => (
                        <span key={i} style={{ background: "rgba(220,38,38,0.1)", border: "1px solid rgba(220,38,38,0.3)", color: "#f87171", borderRadius: 8, padding: "4px 10px", fontSize: 12, fontWeight: 500, display: "flex", alignItems: "center", gap: 6 }}>
                            {item}
                            <button type="button" onClick={() => onRemove(i)} style={{ background: "none", border: "none", color: "#f87171", cursor: "pointer", fontSize: 14, lineHeight: 1, padding: 0 }}>×</button>
                        </span>
                    ))}
                </div>
            )}
        </div>
    );
}

// ── Applications List ─────────────────────────────────────────────────────────
function ApplicationsList({
    opportunities, allApplications, selectedOppId, filterStatus,
    setFilterStatus, setSelectedOppId, onSelectApp, updateStatus,
}: {
    opportunities: Opportunity[]; allApplications: Application[];
    selectedOppId: string | null; filterStatus: string;
    setFilterStatus: (s: string) => void; setSelectedOppId: (id: string | null) => void;
    onSelectApp: (app: Application) => void;
    updateStatus: (id: string, status: ApplicationStatus) => void;
}) {
    const displayApps = (selectedOppId
        ? allApplications.filter((a) => a.opportunityId === selectedOppId)
        : allApplications
    ).filter((a) => filterStatus === "all" || a.status === filterStatus);

    const currentOpp = selectedOppId ? opportunities.find((o) => o.id === selectedOppId) : null;

    return (
        <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
                <div>
                    <h2 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 24, fontWeight: 800, marginBottom: 4 }}>
                        {currentOpp ? currentOpp.title : "All Applications"}
                    </h2>
                    <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
                        {currentOpp ? `${currentOpp.company} · ` : ""}{displayApps.length} application(s)
                    </p>
                </div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                    {currentOpp && <button className="btn-secondary" style={{ fontSize: 12 }} onClick={() => setSelectedOppId(null)}>← All</button>}
                    <select id="filter-app-status" className="form-input" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={{ width: 190, padding: "8px 12px", fontSize: 13 }}>
                        <option value="all">All Statuses</option>
                        <option value="pending">Pending</option>
                        <option value="under_review">Under Review</option>
                        <option value="interview_scheduled">Interview Scheduled</option>
                        <option value="selected">Selected</option>
                        <option value="rejected">Rejected</option>
                    </select>
                </div>
            </div>

            {displayApps.length === 0 && (
                <div style={{ textAlign: "center", padding: "60px", color: "var(--text-muted)" }}>
                    <div style={{ fontSize: 40, marginBottom: 12 }}>📭</div>
                    <p>No applications match this filter.</p>
                </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {displayApps.map((app) => {
                    const opp = opportunities.find((o) => o.id === app.opportunityId);
                    const sc = statusConfig[app.status];
                    return (
                        <div key={app.id} className="glass-card" style={{ padding: "18px 20px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                                <div style={{ width: 44, height: 44, borderRadius: 12, background: `linear-gradient(135deg, hsl(${app.studentName.charCodeAt(0) * 2 % 360},60%,40%), hsl(${app.studentName.charCodeAt(1) * 3 % 360},60%,30%))`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 16, color: "white", flexShrink: 0 }}>
                                    {app.studentName.charAt(0)}
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 2 }}>{app.studentName}</div>
                                    <div style={{ color: "var(--text-secondary)", fontSize: 13 }}>{app.studentEmail} · {app.college}</div>
                                    {!selectedOppId && opp && <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>Applied for: {opp.title}</div>}
                                </div>
                                <span style={{ background: sc.bg, color: sc.color, border: `1px solid ${sc.color}40`, padding: "4px 12px", borderRadius: 16, fontSize: 12, fontWeight: 600, flexShrink: 0 }}>
                                    {sc.icon} {sc.label}
                                </span>
                                <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                                    <button className="btn-success" style={{ fontSize: 11, padding: "5px 10px" }} onClick={(e) => { e.stopPropagation(); updateStatus(app.id, "selected"); }}>✓ Select</button>
                                    <button className="btn-danger" style={{ fontSize: 11, padding: "5px 10px" }} onClick={(e) => { e.stopPropagation(); updateStatus(app.id, "rejected"); }}>✕ Reject</button>
                                    <button className="btn-secondary" style={{ fontSize: 11, padding: "5px 10px" }} onClick={() => onSelectApp(app)}>Details →</button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

// ── Application Detail ────────────────────────────────────────────────────────
function ApplicationDetail({
    app, opp, statusNote, setStatusNote, interviewDate, setInterviewDate, onBack, onUpdateStatus,
}: {
    app: Application; opp?: Opportunity; statusNote: string; setStatusNote: (s: string) => void;
    interviewDate: string; setInterviewDate: (s: string) => void;
    onBack: () => void; onUpdateStatus: (status: ApplicationStatus) => void;
}) {
    const sc = statusConfig[app.status];
    const actions: { label: string; status: ApplicationStatus; cls: string }[] = [
        { label: "🔍 Mark Under Review", status: "under_review", cls: "btn-secondary" },
        { label: "📅 Schedule Interview", status: "interview_scheduled", cls: "btn-secondary" },
        { label: "🎉 Select Candidate", status: "selected", cls: "btn-success" },
        { label: "❌ Reject Application", status: "rejected", cls: "btn-danger" },
    ];

    return (
        <div>
            <button className="btn-secondary" style={{ marginBottom: 24, fontSize: 13 }} onClick={onBack}>← Back to List</button>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 20, alignItems: "start" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                    <div className="glass-card" style={{ padding: 28 }}>
                        <div style={{ display: "flex", gap: 16, marginBottom: 24, alignItems: "center" }}>
                            <div style={{ width: 60, height: 60, borderRadius: 16, background: "linear-gradient(135deg,#dc2626,#b91c1c)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 22, color: "white" }}>
                                {app.studentName.charAt(0)}
                            </div>
                            <div>
                                <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 6 }}>{app.studentName}</h2>
                                <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                                    <span style={{ background: sc.bg, color: sc.color, border: `1px solid ${sc.color}40`, padding: "4px 12px", borderRadius: 16, fontSize: 12, fontWeight: 600 }}>{sc.icon} {sc.label}</span>
                                    <span style={{ fontSize: 13, color: "var(--text-muted)" }}>Applied {new Date(app.appliedAt).toLocaleDateString("en-IN")}</span>
                                </div>
                            </div>
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                            {[
                                { label: "📧 Email", value: app.studentEmail },
                                { label: "📱 Phone", value: app.studentPhone || "—" },
                                { label: "🎓 College", value: app.college },
                                { label: "📚 Branch", value: app.branch || "—" },
                                { label: "📅 Year", value: app.year || "—" },
                                { label: "🏆 CGPA", value: app.cgpa || "—" },
                            ].map((item) => (
                                <div key={item.label} style={{ background: "rgba(255,255,255,0.02)", borderRadius: 10, padding: "12px 14px" }}>
                                    <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>{item.label}</div>
                                    <div style={{ fontWeight: 600, fontSize: 14 }}>{item.value}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="glass-card" style={{ padding: 28 }}>
                        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 12 }}>📄 Resume Summary</h3>
                        <p style={{ color: "var(--text-secondary)", fontSize: 14, lineHeight: 1.8, background: "rgba(255,255,255,0.02)", borderRadius: 10, padding: 14, marginBottom: 20 }}>{app.resumeText || "Not provided"}</p>
                        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 12 }}>✉️ Cover Letter</h3>
                        <p style={{ color: "var(--text-secondary)", fontSize: 14, lineHeight: 1.8, background: "rgba(255,255,255,0.02)", borderRadius: 10, padding: 14 }}>{app.coverLetter || "Not provided"}</p>
                    </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 16, position: "sticky", top: 24 }}>
                    {opp && (
                        <div className="glass-card" style={{ padding: 20 }}>
                            <h4 style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", marginBottom: 12, textTransform: "uppercase", letterSpacing: "0.5px" }}>Applied For</h4>
                            <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>{opp.title}</div>
                            <div style={{ color: "var(--text-secondary)", fontSize: 13, marginBottom: 6 }}>{opp.company}</div>
                            <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{opp.location} · {opp.stipend} · {opp.category}</div>
                        </div>
                    )}
                    <div className="glass-card" style={{ padding: 24 }}>
                        <h4 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>⚡ Update Status</h4>
                        <div style={{ marginBottom: 14 }}>
                            <label className="form-label">Interview Date</label>
                            <input id="interview-date-input" className="form-input" type="date" value={interviewDate} onChange={(e) => setInterviewDate(e.target.value)} />
                        </div>
                        <div style={{ marginBottom: 18 }}>
                            <label className="form-label">Note for Student</label>
                            <textarea id="admin-note-input" className="form-input" rows={3} value={statusNote} onChange={(e) => setStatusNote(e.target.value)} placeholder="Add a note visible to the student…" style={{ resize: "vertical" }} />
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            {actions.map((a) => (
                                <button key={a.status} id={`action-${a.status}`} className={a.cls}
                                    style={{ justifyContent: "flex-start", width: "100%", opacity: app.status === a.status ? 0.4 : 1, cursor: app.status === a.status ? "default" : "pointer" }}
                                    onClick={() => { if (app.status !== a.status) onUpdateStatus(a.status); }}
                                    disabled={app.status === a.status}
                                >
                                    {a.label}{app.status === a.status ? " (current)" : ""}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
