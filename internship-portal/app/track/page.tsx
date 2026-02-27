"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
    getApplicationsByEmail,
    getOpportunity,
    statusConfig,
    type Application,
    type Opportunity,
    type ApplicationStatus,
} from "@/lib/store";

const STATUS_STEPS: ApplicationStatus[] = [
    "pending",
    "under_review",
    "interview_scheduled",
    "selected",
];

export default function TrackPage() {
    const [email, setEmail] = useState("");
    const [inputEmail, setInputEmail] = useState("");
    const [applications, setApplications] = useState<Application[]>([]);
    const [opps, setOpps] = useState<Record<string, Opportunity>>({});
    const [searched, setSearched] = useState(false);

    const loadApps = useCallback((e: string) => {
        const apps = getApplicationsByEmail(e);
        setApplications(apps);
        const oppMap: Record<string, Opportunity> = {};
        apps.forEach((a) => {
            const o = getOpportunity(a.opportunityId);
            if (o) oppMap[a.opportunityId] = o;
        });
        setOpps(oppMap);
        setSearched(true);
    }, []);

    useEffect(() => {
        const stored = localStorage.getItem("student_email") || "";
        if (stored) {
            setEmail(stored);
            setInputEmail(stored);
            loadApps(stored);
        }
    }, [loadApps]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        setEmail(inputEmail);
        loadApps(inputEmail);
    };

    return (
        <div style={{ minHeight: "100vh", background: "var(--bg-primary)" }}>
            {/* Navbar */}
            <nav style={{ background: "rgba(10,10,20,0.95)", backdropFilter: "blur(20px)", borderBottom: "1px solid var(--border)", padding: "0 24px", position: "sticky", top: 0, zIndex: 40 }}>
                <div style={{ maxWidth: 1000, margin: "0 auto", height: 64, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
                        <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#dc2626,#b91c1c)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, boxShadow: "0 4px 12px rgba(220,38,38,0.35)" }}>🚀</div>
                        <span style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontWeight: 800, fontSize: 20, background: "linear-gradient(135deg,#dc2626,#f87171)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>InternHub</span>
                    </Link>
                    <Link href="/">
                        <button className="btn-secondary" style={{ fontSize: 13, padding: "8px 14px" }}>← Browse Opportunities</button>
                    </Link>
                </div>
            </nav>

            <div style={{ maxWidth: 900, margin: "0 auto", padding: "48px 24px 80px" }}>
                {/* Header */}
                <div style={{ textAlign: "center", marginBottom: 40 }}>
                    <div style={{ fontSize: 48, marginBottom: 16 }}>📊</div>
                    <h1 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 36, fontWeight: 800, marginBottom: 12 }}>
                        Track Your <span className="gradient-text">Applications</span>
                    </h1>
                    <p style={{ color: "var(--text-secondary)", fontSize: 16 }}>Enter your email to see all your application statuses</p>
                </div>

                {/* Search */}
                <form onSubmit={handleSearch} className="glass-card" style={{ padding: 24, display: "flex", gap: 12, marginBottom: 36 }}>
                    <input
                        id="track-email"
                        className="form-input"
                        type="email"
                        value={inputEmail}
                        onChange={(e) => setInputEmail(e.target.value)}
                        placeholder="Enter your registered email…"
                        required
                        style={{ flex: 1 }}
                    />
                    <button id="track-search-btn" type="submit" className="btn-primary">🔍 Search</button>
                </form>

                {/* Results */}
                {searched && applications.length === 0 && (
                    <div style={{ textAlign: "center", padding: "60px 24px", color: "var(--text-muted)" }}>
                        <div style={{ fontSize: 48, marginBottom: 16 }}>📭</div>
                        <p style={{ fontSize: 18, marginBottom: 8 }}>No applications found</p>
                        <p style={{ fontSize: 14 }}>No applications found for <strong style={{ color: "#f87171" }}>{email}</strong></p>
                        <Link href="/">
                            <button className="btn-primary" style={{ marginTop: 20 }}>Browse Opportunities</button>
                        </Link>
                    </div>
                )}

                {applications.length > 0 && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
                            Showing <strong style={{ color: "var(--text-primary)" }}>{applications.length}</strong> application(s) for <strong style={{ color: "#f87171" }}>{email}</strong>
                        </p>
                        {applications.map((app) => (
                            <ApplicationCard key={app.id} app={app} opp={opps[app.opportunityId]} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

function ApplicationCard({ app, opp }: { app: Application; opp?: Opportunity }) {
    const sc = statusConfig[app.status];
    const isRejected = app.status === "rejected";

    const currentStep = isRejected ? -1 : STATUS_STEPS.indexOf(app.status);

    return (
        <div className="glass-card animate-fade-up" style={{ padding: 28, overflow: "hidden" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
                <div>
                    <h3 style={{ fontWeight: 700, fontSize: 18, marginBottom: 4 }}>{opp?.title || "Position"}</h3>
                    <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>{opp?.company} • Applied {new Date(app.appliedAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>
                </div>
                <span style={{ background: sc.bg, color: sc.color, padding: "6px 14px", borderRadius: 20, fontSize: 13, fontWeight: 700, display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                    {sc.icon} {sc.label}
                </span>
            </div>

            {/* Timeline */}
            {!isRejected ? (
                <div style={{ background: "rgba(255,255,255,0.02)", borderRadius: 12, padding: "20px 16px", marginBottom: 20 }}>
                    <div style={{ display: "flex", alignItems: "flex-start", position: "relative" }}>
                        {STATUS_STEPS.map((step, i) => {
                            const isDone = i < currentStep;
                            const isActive = i === currentStep;
                            const s = statusConfig[step];
                            return (
                                <div key={step} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", position: "relative" }}>
                                    {/* Connector line */}
                                    {i < STATUS_STEPS.length - 1 && (
                                        <div style={{ position: "absolute", top: 16, left: "50%", width: "100%", height: 2, background: isDone ? "linear-gradient(90deg,#dc2626,#f87171)" : "var(--border)", zIndex: 0, transition: "all 0.5s ease" }} />
                                    )}
                                    {/* Dot */}
                                    <div style={{ width: 32, height: 32, borderRadius: "50%", background: isDone ? "#dc2626" : isActive ? "#dc2626" : "var(--bg-card)", border: `2px solid ${isDone || isActive ? "#dc2626" : "var(--border)"}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, position: "relative", zIndex: 1, boxShadow: isActive ? "0 0 15px rgba(220,38,38,0.5)" : "none", transition: "all 0.3s ease" }}>
                                        {isDone ? "✓" : isActive ? s.icon : "○"}
                                    </div>
                                    <span style={{ fontSize: 11, marginTop: 8, color: isDone || isActive ? "var(--text-primary)" : "var(--text-muted)", fontWeight: isActive ? 700 : 400, textAlign: "center", maxWidth: 80 }}>
                                        {s.label}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            ) : (
                <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 12, padding: "16px 20px", marginBottom: 20 }}>
                    <p style={{ color: "#ef4444", fontWeight: 600, fontSize: 14 }}>❌ Your application was not selected this time. Keep applying!</p>
                </div>
            )}

            {/* Interview date */}
            {app.interviewDate && (
                <div style={{ background: "rgba(220,38,38,0.1)", border: "1px solid rgba(220,38,38,0.3)", borderRadius: 10, padding: "12px 16px", marginBottom: 16, display: "flex", gap: 10, alignItems: "center" }}>
                    <span style={{ fontSize: 20 }}>📅</span>
                    <div>
                        <p style={{ fontWeight: 600, fontSize: 14, color: "#f87171" }}>Interview Scheduled</p>
                        <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>{new Date(app.interviewDate).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
                    </div>
                </div>
            )}

            {/* Admin notes */}
            {app.adminNotes && (
                <div style={{ background: "rgba(255,255,255,0.02)", borderRadius: 10, padding: "12px 16px", fontSize: 14, color: "var(--text-secondary)", borderLeft: "3px solid #dc2626" }}>
                    <strong style={{ color: "var(--text-primary)" }}>Note from Admin: </strong>{app.adminNotes}
                </div>
            )}

            {/* Details */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 16, marginTop: 16, paddingTop: 16, borderTop: "1px solid var(--border)", fontSize: 13, color: "var(--text-muted)" }}>
                {opp && <span>⏱ {opp.duration}</span>}
                {opp && <span>💰 {opp.stipend}</span>}
                {opp && <span>📍 {opp.location}</span>}
                <span>🆔 Ref: {app.id}</span>
            </div>
        </div>
    );
}
