// lib/store.ts – Central data store with localStorage persistence

export type ApplicationStatus =
    | "pending"
    | "under_review"
    | "interview_scheduled"
    | "selected"
    | "rejected";

export type OpportunityCategory = "Internship" | "Placement" | "Research Fellowship";

export interface Opportunity {
    id: string;
    category: OpportunityCategory;
    title: string;
    company: string;
    logo: string;
    location: string;
    type: "Remote" | "On-site" | "Hybrid";
    duration: string;
    stipend: string;
    domain: string;
    skills: string[];
    description: string;
    responsibilities: string[];
    requirements: string[];
    openings: number;
    deadline: string;
    postedDate: string;
    applicants: number;
}

export interface Application {
    id: string;
    opportunityId: string;
    studentName: string;
    studentEmail: string;
    studentPhone: string;
    college: string;
    branch: string;
    year: string;
    cgpa: string;
    resumeText: string;
    coverLetter: string;
    appliedAt: string;
    status: ApplicationStatus;
    interviewDate?: string;
    adminNotes?: string;
}

// ── Default seed data ────────────────────────────────────────────────────────

const defaultOpportunities: Opportunity[] = [
    {
        id: "opp-1",
        category: "Internship",
        title: "Frontend Developer Intern",
        company: "TechNova Inc.",
        logo: "TN",
        location: "Bangalore, India",
        type: "Hybrid",
        duration: "3 Months",
        stipend: "₹15,000/month",
        domain: "Engineering",
        skills: ["React", "TypeScript", "Tailwind CSS", "REST APIs"],
        description:
            "Join our dynamic frontend team and work on cutting-edge web applications used by millions. You'll collaborate with designers and backend engineers to build stunning user interfaces.",
        responsibilities: [
            "Develop and maintain React-based web applications",
            "Collaborate with UX/UI designers to implement designs",
            "Write clean, maintainable TypeScript code",
            "Participate in code reviews and agile ceremonies",
            "Optimize web apps for performance",
        ],
        requirements: [
            "Proficiency in React.js and JavaScript/TypeScript",
            "Understanding of HTML, CSS, and responsive design",
            "Familiarity with REST APIs and async programming",
            "Currently pursuing B.Tech/B.E in CS or related field",
            "Strong problem-solving skills",
        ],
        openings: 5,
        deadline: "2026-03-30",
        postedDate: "2026-02-15",
        applicants: 142,
    },
    {
        id: "opp-2",
        category: "Research Fellowship",
        title: "Data Science Research Fellow",
        company: "DataMind Analytics",
        logo: "DM",
        location: "Remote",
        type: "Remote",
        duration: "6 Months",
        stipend: "₹20,000/month",
        domain: "Data Science",
        skills: ["Python", "Machine Learning", "Pandas", "SQL", "TensorFlow"],
        description:
            "Work alongside our data science team to build ML models that power real business decisions. You'll get hands-on experience with large datasets and production ML pipelines.",
        responsibilities: [
            "Build and evaluate machine learning models",
            "Perform exploratory data analysis (EDA)",
            "Create data visualizations and dashboards",
            "Work with production data pipelines",
            "Present findings to stakeholders",
        ],
        requirements: [
            "Strong Python programming skills",
            "Knowledge of ML algorithms and statistics",
            "Experience with pandas, numpy, scikit-learn",
            "SQL proficiency",
            "Currently pursuing MSc/B.Tech in CS, Math, or Statistics",
        ],
        openings: 3,
        deadline: "2026-04-15",
        postedDate: "2026-02-18",
        applicants: 98,
    },
    {
        id: "opp-3",
        category: "Placement",
        title: "Product Manager – Full Time",
        company: "GrowthStack",
        logo: "GS",
        location: "Mumbai, India",
        type: "On-site",
        duration: "Full Time",
        stipend: "₹12 LPA",
        domain: "Product",
        skills: ["Market Research", "Figma", "Agile", "Analytics", "Roadmapping"],
        description:
            "Step into a PM role and shape the future of our SaaS product. You'll work directly with the CEO and product team to define strategy, gather user insights, and ship features.",
        responsibilities: [
            "Define product requirements and user stories",
            "Conduct user interviews and market research",
            "Work with engineering and design teams",
            "Track product metrics and KPIs",
            "Create product roadmaps and prioritization frameworks",
        ],
        requirements: [
            "Strong analytical and communication skills",
            "Basic knowledge of UX and product thinking",
            "Familiarity with agile methodologies",
            "Ability to work cross-functionally",
            "MBA or B.Tech graduates preferred",
        ],
        openings: 2,
        deadline: "2026-03-20",
        postedDate: "2026-02-20",
        applicants: 76,
    },
    {
        id: "opp-4",
        category: "Internship",
        title: "Backend Developer Intern",
        company: "CloudBase Systems",
        logo: "CB",
        location: "Hyderabad, India",
        type: "Hybrid",
        duration: "3 Months",
        stipend: "₹18,000/month",
        domain: "Engineering",
        skills: ["Node.js", "Express", "PostgreSQL", "Docker", "AWS"],
        description:
            "Build scalable backend systems that power our enterprise cloud products. Work with senior engineers to design APIs, optimize databases, and deploy on AWS.",
        responsibilities: [
            "Design and build RESTful APIs with Node.js",
            "Work with PostgreSQL and Redis databases",
            "Containerize services using Docker",
            "Implement authentication and security features",
            "Write unit and integration tests",
        ],
        requirements: [
            "Strong knowledge of Node.js / Express",
            "Database design and SQL knowledge",
            "Understanding of REST API principles",
            "Basic cloud (AWS/GCP) exposure is a plus",
            "Currently pursuing B.Tech in CS or related",
        ],
        openings: 4,
        deadline: "2026-04-01",
        postedDate: "2026-02-22",
        applicants: 115,
    },
    {
        id: "opp-5",
        category: "Internship",
        title: "UI/UX Design Intern",
        company: "PixelCraft Studio",
        logo: "PC",
        location: "Remote",
        type: "Remote",
        duration: "2 Months",
        stipend: "₹12,000/month",
        domain: "Design",
        skills: ["Figma", "Adobe XD", "Prototyping", "User Research", "Design Systems"],
        description:
            "Create beautiful, human-centered designs for our clients across fintech, healthtech, and edtech. Be part of a creative team that values craft and innovation.",
        responsibilities: [
            "Design wireframes, mockups, and prototypes",
            "Conduct user research and usability testing",
            "Build and maintain design systems",
            "Collaborate with developers for implementation",
            "Present design concepts to clients",
        ],
        requirements: [
            "Proficiency in Figma and Adobe Creative Suite",
            "Portfolio demonstrating UI/UX projects",
            "Understanding of design principles and typography",
            "Excellent visual and communication skills",
            "Currently pursuing B.Des/B.Tech or related",
        ],
        openings: 3,
        deadline: "2026-03-25",
        postedDate: "2026-02-25",
        applicants: 63,
    },
    {
        id: "opp-6",
        category: "Placement",
        title: "DevOps Engineer – Full Time",
        company: "InfraScale",
        logo: "IS",
        location: "Pune, India",
        type: "On-site",
        duration: "Full Time",
        stipend: "₹10 LPA",
        domain: "Infrastructure",
        skills: ["Kubernetes", "Terraform", "CI/CD", "Linux", "Prometheus"],
        description:
            "Get real-world cloud infrastructure experience at scale. Work on Kubernetes clusters, build CI/CD pipelines, and manage infrastructure as code for enterprise clients.",
        responsibilities: [
            "Manage Kubernetes clusters and deployments",
            "Build and maintain CI/CD pipelines",
            "Write Terraform infrastructure as code",
            "Monitor systems with Prometheus & Grafana",
            "Incident response and on-call rotation",
        ],
        requirements: [
            "Linux system administration basics",
            "Knowledge of containers and Docker",
            "Understanding of CI/CD concepts",
            "Scripting (Bash/Python) skills",
            "B.Tech graduates in CS/IT",
        ],
        openings: 2,
        deadline: "2026-04-10",
        postedDate: "2026-02-26",
        applicants: 49,
    },
];

// ── Storage helpers ─────────────────────────────────────────────────────────

const OPPS_KEY = "ip_opportunities";
const APPS_KEY = "ip_applications";

function isServer() {
    return typeof window === "undefined";
}

export function getOpportunities(): Opportunity[] {
    if (isServer()) return defaultOpportunities;
    const raw = localStorage.getItem(OPPS_KEY);
    if (!raw) {
        localStorage.setItem(OPPS_KEY, JSON.stringify(defaultOpportunities));
        return defaultOpportunities;
    }
    const parsed: Opportunity[] = JSON.parse(raw);
    // ── Migration: reseed if any entry is missing `category` (old schema) ──
    if (parsed.some((o) => !o.category)) {
        localStorage.setItem(OPPS_KEY, JSON.stringify(defaultOpportunities));
        return defaultOpportunities;
    }
    return parsed;
}

export function getOpportunity(id: string): Opportunity | undefined {
    return getOpportunities().find((o) => o.id === id);
}

export function saveOpportunity(opp: Opportunity): void {
    if (isServer()) return;
    const opps = getOpportunities();
    const idx = opps.findIndex((o) => o.id === opp.id);
    if (idx >= 0) opps[idx] = opp;
    else opps.push(opp);
    localStorage.setItem(OPPS_KEY, JSON.stringify(opps));
}

export function deleteOpportunity(id: string): void {
    if (isServer()) return;
    const opps = getOpportunities().filter((o) => o.id !== id);
    localStorage.setItem(OPPS_KEY, JSON.stringify(opps));
}

export function getApplications(): Application[] {
    if (isServer()) return [];
    const raw = localStorage.getItem(APPS_KEY);
    return raw ? JSON.parse(raw) : [];
}

export function getApplicationsByOpportunity(oppId: string): Application[] {
    return getApplications().filter((a) => a.opportunityId === oppId);
}

export function getApplicationsByEmail(email: string): Application[] {
    return getApplications().filter((a) => a.studentEmail === email);
}

export function saveApplication(app: Application): void {
    if (isServer()) return;
    const apps = getApplications();
    const idx = apps.findIndex((a) => a.id === app.id);
    if (idx >= 0) apps[idx] = app;
    else apps.push(app);
    localStorage.setItem(APPS_KEY, JSON.stringify(apps));
}

export function updateApplicationStatus(
    id: string,
    status: ApplicationStatus,
    interviewDate?: string,
    adminNotes?: string
): void {
    const apps = getApplications();
    const app = apps.find((a) => a.id === id);
    if (!app) return;
    app.status = status;
    if (interviewDate) app.interviewDate = interviewDate;
    if (adminNotes !== undefined) app.adminNotes = adminNotes;
    localStorage.setItem(APPS_KEY, JSON.stringify(apps));
}

export function hasApplied(opportunityId: string, email: string): boolean {
    return getApplications().some(
        (a) => a.opportunityId === opportunityId && a.studentEmail === email
    );
}

// ── Config maps ─────────────────────────────────────────────────────────────

export const statusConfig: Record<
    ApplicationStatus,
    { label: string; color: string; bg: string; icon: string }
> = {
    pending: {
        label: "Pending Review",
        color: "#f59e0b",
        bg: "rgba(245,158,11,0.15)",
        icon: "⏳",
    },
    under_review: {
        label: "Under Review",
        color: "#e05757",
        bg: "rgba(224,87,87,0.12)",
        icon: "🔍",
    },
    interview_scheduled: {
        label: "Interview Scheduled",
        color: "#f87171",
        bg: "rgba(248,113,113,0.12)",
        icon: "📅",
    },
    selected: {
        label: "Selected ✓",
        color: "#10b981",
        bg: "rgba(16,185,129,0.12)",
        icon: "🎉",
    },
    rejected: {
        label: "Not Selected",
        color: "#ef4444",
        bg: "rgba(239,68,68,0.12)",
        icon: "❌",
    },
};

export const categoryConfig: Record<
    OpportunityCategory,
    { icon: string; color: string; border: string; bg: string }
> = {
    Internship: {
        icon: "🧑‍💻",
        color: "#f87171",
        border: "rgba(248,113,113,0.35)",
        bg: "rgba(248,113,113,0.08)",
    },
    Placement: {
        icon: "🏢",
        color: "#e05757",
        border: "rgba(224,87,87,0.35)",
        bg: "rgba(224,87,87,0.08)",
    },
    "Research Fellowship": {
        icon: "🔬",
        color: "#fca5a5",
        border: "rgba(252,165,165,0.35)",
        bg: "rgba(252,165,165,0.08)",
    },
};
