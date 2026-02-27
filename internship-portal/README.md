# 🚀 InternHub — Internship Management Platform

> A modern, full-featured internship & placement management platform built with **Next.js 15**, **TypeScript**, and a stunning dark crimson UI. Students can browse, preview, and apply for opportunities — admins can post openings and manage the entire pipeline.

![InternHub Banner](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4.x-38B2AC?style=for-the-badge&logo=tailwind-css)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

---

## 📸 Feature Overview

| Role | Features |
|------|----------|
| 🎓 **Student** | Browse opportunities, filter by category/type, preview full details, apply with resume & cover letter, track real-time application status |
| 🛡 **Admin** | Post new openings (Internship / Placement / Research Fellowship), edit & delete listings, view all applicants, mark selected/rejected, schedule interviews, add notes for students |

---

## 🛠 Tech Stack

### Core Framework
| Technology | Version | Purpose |
|-----------|---------|---------|
| **Next.js** | 15 (App Router) | Full-stack React framework with file-based routing |
| **React** | 19 | UI component library |
| **TypeScript** | 5.x | Static type safety across the entire codebase |

### Styling
| Technology | Version | Purpose |
|-----------|---------|---------|
| **Tailwind CSS** | 4.x | Utility-first CSS framework |
| **Custom CSS Variables** | — | Design system tokens (dark black + crimson red theme) |
| **Google Fonts** | — | *Inter* & *Plus Jakarta Sans* typography |
| **CSS Animations** | — | `fadeInUp`, `pulse-glow`, staggered card reveals |
| **Glassmorphism** | — | `backdrop-filter: blur()` card effects |

### Data & State
| Technology | Purpose |
|-----------|---------|
| **localStorage** | Client-side persistence (no backend required) |
| **React `useState` / `useEffect`** | Local component state management |
| **React `useCallback`** | Memoized data refresh functions |
| **Custom Store (`lib/store.ts`)** | Typed data access layer with auto-migration |

### Build & Tooling
| Technology | Purpose |
|-----------|---------|
| **Turbopack** | Next.js 15 bundler (fast HMR) |
| **ESLint** | Linting rules for Next.js projects |
| **PostCSS** | CSS processing pipeline for Tailwind |
| **npm** | Package manager |

---

## 📁 Project Structure

```
internship-portal/
├── app/                          # Next.js App Router
│   ├── globals.css               # Global design system & CSS variables
│   ├── layout.tsx                # Root layout with SEO metadata
│   ├── page.tsx                  # 🏠 Home — Browse & filter opportunities
│   ├── opportunity/
│   │   └── [id]/
│   │       └── page.tsx          # 📋 Opportunity detail + Apply modal
│   ├── track/
│   │   └── page.tsx              # 📊 Student application status tracker
│   └── admin/
│       └── page.tsx              # 🛡 Admin portal (login + full management)
├── lib/
│   └── store.ts                  # Typed data store with localStorage + migration
├── public/                       # Static assets
├── next.config.ts                # Next.js configuration
├── tailwind.config.ts            # Tailwind CSS configuration
├── tsconfig.json                 # TypeScript configuration
└── package.json                  # Dependencies & scripts
```

---

## ✨ Features In-Depth

### 🎓 Student Side

#### Browse Opportunities
- **Search** by role title, company, or skills
- **Filter** by Category (Internship / Placement / Research Fellowship)
- **Filter** by Work Type (Remote / On-site / Hybrid)
- **Category quick-pick pills** with live counts
- **Stats bar** — total openings, companies, remote roles, total applicants
- **Deadline urgency** — days remaining shown in red when ≤ 7 days

#### Opportunity Detail Page
- Full description, responsibilities, and requirements
- Skill tags with red pill styling
- Sticky **Apply Now** card with stipend, deadline, openings
- Shows **already applied** state with live status after submission

#### Application Form (Modal)
Fields collected:
- Full Name, Email, Phone
- College, Branch, Year of Study
- CGPA / GPA
- Resume Summary (free text)
- Cover Letter (optional)

#### Application Tracker (`/track`)
- Enter email to fetch all your applications
- **Visual status timeline** — animated progress dots through:
  `Pending Review → Under Review → Interview Scheduled → Selected`
- Rejected state shown with distinct banner
- Interview date & admin note displayed when set

---

### 🛡 Admin Side (Password: `admin123`)

#### Dashboard
- Live stat cards: Openings Posted, Total Applications, Pending, Interviews, Selected
- **Category breakdown** — Internship / Placement / Research Fellowship counts
- Full openings table with per-row: Edit ✏️, Delete 🗑, View Applications

#### Post New Opening (`➕ Post Opening`)
A rich form with:

| Section | Fields |
|---------|--------|
| **Category** | Toggle: Internship / Placement / Research Fellowship |
| **Basic Info** | Title, Company, Logo abbrev., Domain |
| **Logistics** | Location, Work Type, Duration, Openings, Stipend/CTC, Deadline |
| **Description** | Free-text about the role |
| **Skills** | Pill tag inputs (press Enter or click + Add) |
| **Responsibilities** | Same pill input UX |
| **Requirements** | Same pill input UX |

- **Publish** saves to localStorage immediately — students see it live
- **Edit** pre-fills the whole form for updating existing listings
- **Delete** removes from the board with confirmation

#### Application Management
- View **all applications** or filter by opportunity
- **Filter by status** dropdown
- **Quick actions** per row: ✓ Select / ✕ Reject without opening detail
- **Application detail view**:
  - Student info grid (name, email, phone, college, branch, year, CGPA)
  - Full resume summary & cover letter
  - Status update panel with:
    - Interview date picker
    - Note for student (shown on their tracker)
    - Action buttons: Under Review / Schedule Interview / Select / Reject

---

## 🎨 Design System

### Color Palette

| Token | Value | Usage |
|-------|-------|-------|
| `--bg-primary` | `#080808` | Page background |
| `--bg-card` | `#111111` | Card backgrounds |
| `--accent-primary` | `#dc2626` | Primary red accent |
| `--accent-secondary` | `#b91c1c` | Deeper red |
| `--accent-light` | `#f87171` | Soft red for text |
| `--accent-glow` | `rgba(220,38,38,0.28)` | Glow shadows |
| `--text-primary` | `#f5f5f5` | Main text |
| `--text-secondary` | `#a3a3a3` | Subtext |
| `--border` | `rgba(220,38,38,0.12)` | Default borders |

### Opportunity Category Colors

| Category | Icon | Color |
|----------|------|-------|
| Internship | 🧑‍💻 | `#f87171` (light red) |
| Placement | 🏢 | `#e05757` (medium red) |
| Research Fellowship | 🔬 | `#fca5a5` (soft pink-red) |

### Component Classes
```css
.glass-card      /* Glassmorphism card with hover glow */
.btn-primary     /* Red gradient button with pulse glow */
.btn-secondary   /* Outline ghost button */
.btn-success     /* Green tinted action (Select) */
.btn-danger      /* Red tinted action (Reject) */
.form-input      /* Dark styled input/select/textarea */
.nav-link        /* Sidebar navigation item */
.data-table      /* Borderless styled table */
.gradient-text   /* Animated red gradient text */
.animate-fade-up /* Entrance animation */
```

---

## ⚡ Getting Started

### Prerequisites
- **Node.js** v18 or higher
- **npm** v9 or higher

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/toxickboy/vieb-code.git
cd vieb-code/internship-portal

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Visit **http://localhost:3000** in your browser.

### Build for Production

```bash
npm run build
npm start
```

---

## 🔑 Demo Credentials

| Role | Access | Credential |
|------|--------|------------|
| **Admin** | `/admin` route | Password: `admin123` |
| **Student** | All public routes | No login required |

---

## 📋 Available Routes

| Route | Description |
|-------|-------------|
| `/` | Browse all opportunities with search & filters |
| `/opportunity/[id]` | Full detail page for a specific opportunity |
| `/track` | Student application status tracker |
| `/admin` | Admin portal (login required) |

---

## 🗄 Data Architecture

All data is persisted client-side in **localStorage** under two keys:

```
ip_opportunities  →  Opportunity[]   (seeded with 6 defaults on first load)
ip_applications   →  Application[]   (grows as students apply)
```

### Auto-migration
The store automatically detects and reseeds stale data — if any stored opportunity is missing the `category` field (from an older schema version), it resets to the current defaults. No manual browser clearing needed.

### Types

```typescript
type OpportunityCategory = "Internship" | "Placement" | "Research Fellowship";
type ApplicationStatus   = "pending" | "under_review" | "interview_scheduled" | "selected" | "rejected";

interface Opportunity {
  id, category, title, company, logo, location,
  type, duration, stipend, domain,
  skills[], description, responsibilities[], requirements[],
  openings, deadline, postedDate, applicants
}

interface Application {
  id, opportunityId, studentName, studentEmail, studentPhone,
  college, branch, year, cgpa, resumeText, coverLetter,
  appliedAt, status, interviewDate?, adminNotes?
}
```

---

## 🗺 Application Flow

```
Student Journey:
  Home (Browse) → Opportunity Detail → Apply Modal → Track Status

Admin Journey:
  Login → Dashboard → Post Opening / Edit / Delete
                   → Applications → Review / Select / Reject / Schedule Interview
                   → Student sees updated status on /track
```

---

## 📦 Dependencies

```json
{
  "dependencies": {
    "next": "^15.x",
    "react": "^19.x",
    "react-dom": "^19.x"
  },
  "devDependencies": {
    "typescript": "^5.x",
    "@types/node": "^22.x",
    "@types/react": "^19.x",
    "@types/react-dom": "^19.x",
    "tailwindcss": "^4.x",
    "postcss": "^8.x",
    "eslint": "^9.x",
    "eslint-config-next": "^15.x"
  }
}
```

---

## 🛣 Roadmap / Future Enhancements

- [ ] Backend API (Node.js / Express or Next.js API routes)
- [ ] Database integration (PostgreSQL / MongoDB)
- [ ] Authentication (NextAuth.js — student & admin roles)
- [ ] Email notifications (nodemailer / Resend)
- [ ] Resume PDF upload (Cloudinary / S3)
- [ ] Real-time updates (WebSockets / Pusher)
- [ ] Analytics dashboard with charts
- [ ] Mobile responsive layout improvements

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<div align="center">
  <strong>Built with ❤️ using Next.js 15 + TypeScript + Tailwind CSS</strong><br/>
  <em>Dark Black × Crimson Red Theme</em>
</div>
