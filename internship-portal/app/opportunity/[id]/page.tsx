"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
    getOpportunity,
    getApplications,
    saveApplication,
    hasApplied,
    categoryConfig,
    type Opportunity,
    type Application,
    statusConfig,
} from "@/lib/store";

export default function OpportunityPage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id as string;

    const [opp, setOpp] = useState<Opportunity | null>(null);
    const [showApply, setShowApply] = useState(false);
    const [applied, setApplied] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [userEmail, setUserEmail] = useState("");
    const [existingApp, setExistingApp] = useState<Application | null>(null);

    const [form, setForm] = useState({
        studentName: "",
        studentEmail: "",
        studentPhone: "",
        college: "",
        branch: "",
        year: "",
        cgpa: "",
        resumeText: "",
        coverLetter: "",
    });

    useEffect(() => {
        const o = getOpportunity(id);
        if (!o) { router.push("/"); return; }
        setOpp(o);
        const storedEmail = localStorage.getItem("student_email") || "";
        setUserEmail(storedEmail);
        if (storedEmail) {
            const alreadyApplied = hasApplied(id, storedEmail);
            setApplied(alreadyApplied);
            if (alreadyApplied) {
                const myApp = getApplications().find(
                    (a) => a.opportunityId === id && a.studentEmail === storedEmail
                );
                setExistingApp(myApp || null);
            }
        }
    }, [id, router]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.studentName || !form.studentEmail || !form.college) {
            alert("Please fill all required fields.");
            return;
        }
        setSubmitting(true);
        setTimeout(() => {
            const app: Application = {
                id: `app-${Date.now()}`,
                opportunityId: id,
                ...form,
                appliedAt: new Date().toISOString(),
                status: "pending",
            };
            saveApplication(app);
            localStorage.setItem("student_email", form.studentEmail);
            setApplied(true);
            setExistingApp(app);
            setSubmitting(false);
            setSuccess(true);
            setShowApply(false);
        }, 1200);
    };

    if (!opp) return (
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ color: "var(--text-muted)", fontSize: 18 }}>Loading…</div>
        </div>
    );

    const daysLeft = Math.max(0, Math.ceil((new Date(opp.deadline).getTime() - Date.now()) / 86400000));
    const sc = existingApp ? statusConfig[existingApp.status] : null;
    const cc = categoryConfig[opp.category] || categoryConfig["Internship"];

    return (
        <div style={{ minHeight: "100vh", background: "var(--bg-primary)" }}>
            {/* Navbar */}
            <nav style={{ background: "rgba(8,8,8,0.97)", backdropFilter: "blur(20px)", borderBottom: "1px solid var(--border)", padding: "0 24px", position: "sticky", top: 0, zIndex: 40 }}>
                <div style={{ maxWidth: 1100, margin: "0 auto", height: 64, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
                        <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#dc2626,#b91c1c)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, boxShadow: "0 4px 12px rgba(220,38,38,0.35)" }}>🚀</div>
                        <span style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontWeight: 800, fontSize: 20, background: "linear-gradient(135deg,#dc2626,#f87171)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>InternHub</span>
                    </Link>
                    <Link href="/">
                        <button className="btn-secondary" style={{ fontSize: 13, padding: "8px 14px" }}>← Back to Listings</button>
                    </Link>
                </div>
            </nav>

            <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 24px 80px", display: "grid", gridTemplateColumns: "1fr 340px", gap: 28 }}>

                {/* ── Left – Main Content ── */}
                <div>
                    {/* Company header */}
                    <div className="glass-card animate-fade-up" style={{ padding: 32, marginBottom: 20 }}>
                        <div style={{ display: "flex", gap: 20, alignItems: "flex-start" }}>
                            <div style={{ width: 72, height: 72, borderRadius: 18, background: "linear-gradient(135deg,#dc2626,#b91c1c)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 22, color: "white", flexShrink: 0, boxShadow: "0 6px 20px rgba(220,38,38,0.35)" }}>
                                {opp.logo || opp.company.slice(0, 2).toUpperCase()}
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8, flexWrap: "wrap" }}>
                                    <h1 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 26, fontWeight: 800 }}>{opp.title}</h1>
                                    <span className="badge" style={{ border: `1px solid ${cc.border}`, color: cc.color, background: cc.bg, fontSize: 12 }}>{cc.icon} {opp.category}</span>
                                </div>
                                <p style={{ fontSize: 16, color: "var(--text-secondary)", marginBottom: 14 }}>{opp.company}</p>
                                <div style={{ display: "flex", flexWrap: "wrap", gap: 12, fontSize: 14, color: "var(--text-secondary)" }}>
                                    <span>📍 {opp.location}</span>
                                    <span>⏱ {opp.duration}</span>
                                    <span>💰 {opp.stipend}</span>
                                    <span>🏢 {opp.type}</span>
                                    <span>🎯 {opp.openings} openings</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Success banner */}
                    {success && (
                        <div className="animate-fade-up" style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)", borderRadius: 14, padding: "20px 24px", marginBottom: 20, display: "flex", alignItems: "center", gap: 14 }}>
                            <span style={{ fontSize: 32 }}>🎉</span>
                            <div>
                                <p style={{ fontWeight: 700, color: "#34d399", marginBottom: 4 }}>Application Submitted!</p>
                                <p style={{ fontSize: 14, color: "var(--text-secondary)" }}>Track your status anytime. <Link href="/track" style={{ color: "#f87171" }}>Go to tracker →</Link></p>
                            </div>
                        </div>
                    )}

                    {/* Applied status banner */}
                    {applied && existingApp && !success && sc && (
                        <div style={{ background: sc.bg, border: `1px solid ${sc.color}40`, borderRadius: 14, padding: "20px 24px", marginBottom: 20 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                <span style={{ fontSize: 24 }}>{sc.icon}</span>
                                <div>
                                    <p style={{ fontWeight: 700, color: sc.color }}>You&apos;ve Applied – Status: {sc.label}</p>
                                    <p style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 4 }}>Applied on {new Date(existingApp.appliedAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>
                                </div>
                                <Link href="/track" style={{ marginLeft: "auto" }}>
                                    <button className="btn-secondary" style={{ fontSize: 12, padding: "6px 12px" }}>Track →</button>
                                </Link>
                            </div>
                        </div>
                    )}

                    {/* Description */}
                    <div className="glass-card animate-fade-up" style={{ padding: 28, marginBottom: 20 }}>
                        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 14 }}>About the Role</h2>
                        <p style={{ color: "var(--text-secondary)", lineHeight: 1.8, marginBottom: 20 }}>{opp.description}</p>

                        {opp.responsibilities.length > 0 && (
                            <>
                                <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>📋 Responsibilities</h3>
                                <ul style={{ paddingLeft: 0, listStyle: "none", marginBottom: 20 }}>
                                    {opp.responsibilities.map((r) => (
                                        <li key={r} style={{ display: "flex", gap: 10, color: "var(--text-secondary)", fontSize: 14, marginBottom: 8, lineHeight: 1.6 }}>
                                            <span style={{ color: "#dc2626", flexShrink: 0, marginTop: 2 }}>▸</span>{r}
                                        </li>
                                    ))}
                                </ul>
                            </>
                        )}

                        {opp.requirements.length > 0 && (
                            <>
                                <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>✅ Requirements</h3>
                                <ul style={{ paddingLeft: 0, listStyle: "none" }}>
                                    {opp.requirements.map((r) => (
                                        <li key={r} style={{ display: "flex", gap: 10, color: "var(--text-secondary)", fontSize: 14, marginBottom: 8, lineHeight: 1.6 }}>
                                            <span style={{ color: "#10b981", flexShrink: 0, marginTop: 2 }}>✓</span>{r}
                                        </li>
                                    ))}
                                </ul>
                            </>
                        )}
                    </div>

                    {/* Skills */}
                    {opp.skills.length > 0 && (
                        <div className="glass-card animate-fade-up" style={{ padding: 28 }}>
                            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 14 }}>🛠 Skills Required</h2>
                            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                                {opp.skills.map((s) => (
                                    <span key={s} style={{ background: "rgba(220,38,38,0.1)", border: "1px solid rgba(220,38,38,0.25)", color: "#f87171", borderRadius: 8, padding: "8px 16px", fontSize: 14, fontWeight: 500 }}>{s}</span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* ── Right – Sticky Apply Card ── */}
                <div>
                    <div className="glass-card" style={{ padding: 28, position: "sticky", top: 84 }}>
                        <div style={{ textAlign: "center", marginBottom: 20 }}>
                            <div style={{ fontSize: 36, marginBottom: 8 }}>💰</div>
                            <div style={{ fontWeight: 800, fontSize: 22, marginBottom: 4 }}>{opp.stipend}</div>
                            <div style={{ color: "var(--text-secondary)", fontSize: 13 }}>Stipend / CTC</div>
                        </div>

                        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
                            {[
                                { icon: "📅", label: "Deadline", value: new Date(opp.deadline).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) },
                                { icon: "⏳", label: "Days Left", value: `${daysLeft} days`, urgent: daysLeft <= 7 },
                                { icon: "👥", label: "Applicants", value: opp.applicants.toLocaleString() },
                                { icon: "🎯", label: "Openings", value: opp.openings },
                                { icon: "�", label: "Category", value: opp.category },
                            ].map((item) => (
                                <div key={item.label} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--border)", fontSize: 13 }}>
                                    <span style={{ color: "var(--text-muted)" }}>{item.icon} {item.label}</span>
                                    <span style={{ fontWeight: 600, color: (item as { urgent?: boolean }).urgent ? "#ef4444" : "var(--text-primary)" }}>{String(item.value)}</span>
                                </div>
                            ))}
                        </div>

                        {applied ? (
                            <div>
                                <div style={{ textAlign: "center", background: "rgba(220,38,38,0.08)", borderRadius: 10, padding: "12px", marginBottom: 12, fontSize: 14, color: "#f87171", fontWeight: 600 }}>✓ Already Applied</div>
                                <Link href="/track">
                                    <button className="btn-secondary" style={{ width: "100%", justifyContent: "center" }}>📊 Track My Application</button>
                                </Link>
                            </div>
                        ) : (
                            <button
                                id="apply-btn"
                                className="btn-primary animate-pulse-glow"
                                style={{ width: "100%", justifyContent: "center", padding: "14px", fontSize: 15 }}
                                onClick={() => setShowApply(true)}
                            >
                                🚀 Apply Now
                            </button>
                        )}
                        <p style={{ textAlign: "center", fontSize: 12, color: "var(--text-muted)", marginTop: 14 }}>Takes only 2 minutes 🕒</p>
                    </div>
                </div>
            </div>

            {/* ── Application Modal ── */}
            {showApply && (
                <div className="modal-overlay" onClick={() => setShowApply(false)}>
                    <div className="modal-box" onClick={(e) => e.stopPropagation()}>
                        <div style={{ padding: "28px 28px 0", borderBottom: "1px solid var(--border)", marginBottom: 24 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: 20 }}>
                                <div>
                                    <h2 style={{ fontWeight: 700, fontSize: 20 }}>Apply for {opp.title}</h2>
                                    <p style={{ color: "var(--text-secondary)", fontSize: 13, marginTop: 4 }}>{opp.company}</p>
                                </div>
                                <button onClick={() => setShowApply(false)} style={{ background: "none", border: "none", color: "var(--text-muted)", fontSize: 22, cursor: "pointer" }}>✕</button>
                            </div>
                        </div>
                        <form onSubmit={handleSubmit} style={{ padding: "0 28px 28px" }}>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
                                <div>
                                    <label className="form-label">Full Name *</label>
                                    <input id="form-name" className="form-input" required value={form.studentName} onChange={(e) => setForm({ ...form, studentName: e.target.value })} placeholder="Arjun Kumar" />
                                </div>
                                <div>
                                    <label className="form-label">Email *</label>
                                    <input id="form-email" className="form-input" type="email" required value={form.studentEmail} onChange={(e) => setForm({ ...form, studentEmail: e.target.value })} placeholder="arjun@college.edu" />
                                </div>
                                <div>
                                    <label className="form-label">Phone</label>
                                    <input id="form-phone" className="form-input" value={form.studentPhone} onChange={(e) => setForm({ ...form, studentPhone: e.target.value })} placeholder="+91 98765 43210" />
                                </div>
                                <div>
                                    <label className="form-label">College *</label>
                                    <input id="form-college" className="form-input" required value={form.college} onChange={(e) => setForm({ ...form, college: e.target.value })} placeholder="IIT Delhi" />
                                </div>
                                <div>
                                    <label className="form-label">Branch / Major</label>
                                    <input id="form-branch" className="form-input" value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })} placeholder="Computer Science" />
                                </div>
                                <div>
                                    <label className="form-label">Year of Study</label>
                                    <select id="form-year" className="form-input" value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })}>
                                        <option value="">Select year</option>
                                        <option>1st Year</option>
                                        <option>2nd Year</option>
                                        <option>3rd Year</option>
                                        <option>4th Year</option>
                                        <option>Masters / MBA</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="form-label">CGPA / GPA</label>
                                    <input id="form-cgpa" className="form-input" value={form.cgpa} onChange={(e) => setForm({ ...form, cgpa: e.target.value })} placeholder="8.5 / 10" />
                                </div>
                            </div>
                            <div style={{ marginBottom: 14 }}>
                                <label className="form-label">Resume Highlights / Summary *</label>
                                <textarea id="form-resume" className="form-input" rows={3} required value={form.resumeText} onChange={(e) => setForm({ ...form, resumeText: e.target.value })} placeholder="Brief description of your key skills, projects, and achievements…" style={{ resize: "vertical" }} />
                            </div>
                            <div style={{ marginBottom: 24 }}>
                                <label className="form-label">Cover Letter</label>
                                <textarea id="form-cover" className="form-input" rows={4} value={form.coverLetter} onChange={(e) => setForm({ ...form, coverLetter: e.target.value })} placeholder="Why are you excited about this role? What unique value do you bring?" style={{ resize: "vertical" }} />
                            </div>
                            <div style={{ display: "flex", gap: 12 }}>
                                <button type="button" className="btn-secondary" style={{ flex: 1, justifyContent: "center" }} onClick={() => setShowApply(false)}>Cancel</button>
                                <button id="submit-btn" type="submit" className="btn-primary" style={{ flex: 2, justifyContent: "center", padding: "14px" }} disabled={submitting}>
                                    {submitting ? "Submitting…" : "🚀 Submit Application"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
