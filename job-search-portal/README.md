# AI Agents Job Search Portal

> **A comprehensive job search dashboard built with Next.js 15, React 19, and TypeScript** — featuring AI-powered resume optimization, job matching, application tracking, interview prep, networking management, and salary negotiation tools.

[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

## 🌟 Overview

This portal is the **visual dashboard** for the **AI Agents Job Search Ecosystem** — a suite of specialized AI agents that automate and optimize every stage of your job search. While the agents run in your terminal (Claude Code), this portal provides a beautiful, interactive UI to view, manage, and act on the data they generate.

### 🤖 The Agent Ecosystem

| Agent | Purpose |
|-------|---------|
| **Job Search Orchestrator** | Master coordinator — runs full workflow: resume analysis → job search → matching → applications → tracking → interview prep |
| **Job Searcher** | Searches LinkedIn, Indeed, Glassdoor, Wellfound, Dice, company career pages |
| **Job Matcher** | Ranks jobs by fit score, identifies gaps, prioritizes applications |
| **Resume Analyzer** | ATS compatibility, keyword optimization, formatting scoring |
| **Cover Letter Writer** | Generates tailored cover letters per application |
| **Application Tracker** | Manages pipeline, follow-ups, documents, analytics |
| **Interview Prep** | Company-specific packs: coding, system design, behavioral |
| **Networking Agent** | Finds referral paths, identifies hiring managers, crafts outreach |
| **Salary Negotiator** | Benchmarks compensation, generates scripts, counter-offer strategy |
| **Job Search Scheduler** | Autonomous daily searches, weekly optimization, deadline tracking |

---

## ✨ Features

### 📊 Dashboard
- Pipeline overview with key metrics (applications, interviews, offers)
- Action items requiring attention
- Quick stats: match rate, response rate, time-to-offer

### 🎯 Job Matches
- Filterable, sortable table with tier badges (🔥 Hot, ✨ Strong, 📋 Good, 👀 Explore)
- Fit score breakdown: skills, experience, location, compensation, culture
- One-click apply with auto-generated cover letter

### 📋 Applications (Kanban Board)
- Drag-and-drop stages: **Applied → Screening → Technical → Onsite → Offer**
- Per-application notes, documents, follow-up reminders
- Timeline view with status history

### 🎓 Interview Prep
- Company-specific preparation packs
- Tabbed sections: **Focus Areas, Coding, System Design, Behavioral, Questions**
- AI-generated practice questions tailored to role/company

### 🤝 Networking
- Referral pipeline tracking (Contacted → Referred → Interviewing)
- Outreach message templates with personalization variables
- Hiring manager identification and LinkedIn profile enrichment

### 💰 Negotiation
- Offer analysis with total compensation breakdown
- Market benchmarking (levels.fyi, Glassdoor, Paysa data)
- Counter-offer scripts with psychological framing
- Equity vs. cash trade-off calculator

### 📈 Analytics
- Pipeline funnel visualization
- Source effectiveness (job boards, referrals, direct, recruiter)
- Timeline analytics (time in stage, velocity)
- Resume A/B test results
- Skill gap heatmap

### ⚙️ Settings
- Candidate profile management
- Search preferences (roles, locations, salary, remote)
- Notification configuration
- Data export/import (JSON, CSV)
- Theme: Light / Dark / System

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    AI AGENTS (Claude Code)                      │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐           │
│  │ Orchestr │ │  Search  │ │  Match   │ │ Resume   │ ...       │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘           │
│       │            │            │            │                  │
│       ▼            ▼            ▼            ▼                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                  .job-search/ (JSON/MD files)             │  │
│  └────────────────────────────┬──────────────────────────────┘  │
└───────────────────────────────│─────────────────────────────────┘
                                │ File System Watch / Polling
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                   JOB SEARCH PORTAL (Next.js)                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  Dashboard   │  │   Jobs       │  │ Applications │ ...      │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  src/lib/data.ts — File-system data loader (reactive)    │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js 18+** (recommend Node 20 LTS)
- **npm 9+** or **pnpm 8+**
- The **AI Agents Ecosystem** running (generates `.job-search/` data)

### Installation

```bash
# Clone the repository
git clone https://github.com/agrim1989/ai-agents-job.git
cd ai-agents-job/job-search-portal

# Install dependencies
npm install
# or
pnpm install
```

### Development

```bash
# Start dev server with Turbopack
npm run dev

# Open http://localhost:3000
```

### Production Build

```bash
npm run build
npm start
```

### Run Tests

```bash
# Unit tests with Vitest
npm run test

# Watch mode
npm run test:watch

# Coverage
npm run test:coverage
```

---

## 📁 Project Structure

```
job-search-portal/
├── public/                      # Static assets
├── src/
│   ├── app/                     # Next.js App Router pages
│   │   ├── page.tsx            # Dashboard (landing)
│   │   ├── jobs/               # Job matches table
│   │   ├── applications/       # Kanban board
│   │   ├── prep/               # Interview prep packs
│   │   ├── networking/         # Referral pipeline
│   │   ├── negotiation/        # Offer analysis
│   │   ├── analytics/          # Charts & insights
│   │   ├── resume/
│   │   │   ├── page.tsx        # Resume overview
│   │   │   └── editor/         # AI resume editor
│   │   ├── settings/           # Configuration
│   │   ├── workflow/           # Guided workflow view
│   │   ├── layout.tsx          # Root layout
│   │   ├── globals.css         # Global styles + CSS variables
│   │   └── providers.tsx       # Theme, context providers
│   ├── components/
│   │   ├── ui/                 # shadcn/ui components (20+)
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── table.tsx
│   │   │   ├── tabs.tsx
│   │   │   ├── select.tsx
│   │   │   ├── dropdown-menu.tsx
│   │   │   ├── progress.tsx
│   │   │   ├── stepper.tsx
│   │   │   └── ...
│   │   ├── layout/
│   │   │   ├── header.tsx      # Top bar with theme toggle
│   │   │   └── sidebar.tsx     # Navigation sidebar
│   │   └── workflow/           # AI workflow components
│   │       ├── ai-resume-editor.tsx
│   │       ├── application-tracker.tsx
│   │       ├── ats-score-display.tsx
│   │       ├── interview-prep-panel.tsx
│   │       ├── job-search-panel.tsx
│   │       ├── negotiation-panel.tsx
│   │       └── resume-upload.tsx
│   ├── lib/
│   │   ├── data.ts             # File-system data loader
│   │   ├── mock-data.ts        # Development mock data
│   │   ├── resume-context.tsx  # Resume state management
│   │   └── utils.ts            # Helpers (cn, formatting, etc.)
│   └── types/
│       └── index.ts            # TypeScript definitions
├── __tests__/                   # Vitest + React Testing Library
│   ├── portal.test.ts
│   ├── resume.test.ts
│   └── setup.tsx
├── .eslintrc.json
├── next.config.js
├── package.json
├── postcss.config.js
├── tailwind.config.ts
├── tsconfig.json
└── vitest.config.ts
```

---

## 🔧 Configuration

### Environment Variables

Create `.env.local` in `job-search-portal/`:

```env
# Optional: Custom data directory (default: ../.job-search)
JOB_SEARCH_DATA_DIR=../.job-search

# Optional: Enable mock data in development
USE_MOCK_DATA=true

# Optional: Analytics
NEXT_PUBLIC_GA_ID=
```

### Tailwind Customization

Edit `tailwind.config.ts` for:
- Color palette (brand colors in CSS variables)
- Spacing/typography scales
- Component variants

### Data Loading

The portal reads from `../.job-search/` (relative to portal). Modify `src/lib/data.ts` to:
- Change file paths
- Add caching layer
- Transform data formats
- Add API fallback

---

## 🎨 UI Components

Built on **shadcn/ui** (Radix UI + Tailwind) — fully accessible, customizable components:

| Component | Description |
|-----------|-------------|
| `Button` | Variants: default, destructive, outline, secondary, ghost, link |
| `Card` | Header, Content, Footer — flexible containers |
| `Table` | Sortable, selectable, with pagination |
| `Tabs` | Keyboard-navigable tab panels |
| `Select` | Searchable, multi-select support |
| `DropdownMenu` | Nested menus, shortcuts, separators |
| `Progress` | Circular, linear, indeterminate |
| `Stepper` | Multi-step workflows with validation |
| `Badge` | Status indicators with variants |
| `Input` / `Textarea` | Form controls with validation states |
| `Switch` | Toggle with label positioning |
| `Tooltip` | Hover/focus tooltips |

---

## 📊 Data Schema

### Core Types (`src/types/index.ts`)

```typescript
// Candidate profile
interface Profile {
  basics: { name, email, phone, location, links[] }
  summary: string
  skills: Skill[]
  experience: Experience[]
  education: Education[]
  projects: Project[]
}

// Job match with fit scoring
interface JobMatch {
  id: string
  title: string
  company: string
  location: string
  salary: { min, max, currency }
  fitScore: number           // 0-100
  fitBreakdown: {            // Weighted components
    skills: number
    experience: number
    location: number
    compensation: number
    culture: number
  }
  tier: 'hot' | 'strong' | 'good' | 'explore'
  matchedAt: string
  source: string
}

// Application pipeline
interface Application {
  id: string
  jobId: string
  status: 'applied' | 'screening' | 'technical' | 'onsite' | 'offer' | 'rejected' | 'withdrawn'
  appliedAt: string
  stageHistory: StageTransition[]
  documents: Document[]
  notes: string
  followUpDate?: string
}
```

---

## 🔌 Integration with Agents

The portal is **read-only** — it displays data generated by CLI agents.

### Running Agents (in Claude Code)

```bash
# Full workflow: resume → search → match → apply → track → prep
orchestrator start --resume resume.pdf --interactive

# Autonomous scheduler (daily searches, follow-ups)
scheduler start

# Individual agents
job-searcher search --role "Senior Engineer" --location "SF"
resume-analyzer analyze --resume resume.pdf
cover-letter-writer generate --job job.json --profile profile.json
interview-prep prepare --company "Google" --role "SWE"
salary-negotiator analyze --offer offer.json
```

### Data Flow

1. Agents write JSON/Markdown to `../.job-search/`
2. Portal's `data.ts` watches for changes (dev) or loads on request
3. UI updates reactively — no manual refresh needed in dev mode

---

## 🧪 Testing

```bash
# Run all tests
npm run test

# Watch mode for development
npm run test:watch

# Coverage report
npm run test:coverage

# Type checking
npm run typecheck

# Linting
npm run lint
```

### Test Stack
- **Vitest** — Fast unit/integration tests
- **React Testing Library** — Component testing
- **@testing-library/user-event** — User interaction simulation
- **jsdom** — DOM environment

---

## 📦 Deployment

### Vercel (Recommended)

```bash
npm i -g vercel
vercel
```

- Auto-detects Next.js
- Configures build/output automatically
- Preview deployments on PRs

### Docker

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
EXPOSE 3000
CMD ["node", "server.js"]
```

```bash
docker build -t job-search-portal .
docker run -p 3000:3000 job-search-portal
```

### Static Export (if no server components)

```javascript
// next.config.js
module.exports = { output: 'export' }
```

---

## 🛠️ Development Workflow

### Adding a New Page

1. Create `src/app/new-page/page.tsx`
2. Add to navigation in `src/components/layout/sidebar.tsx`
3. Import icon from `lucide-react`

```tsx
// sidebar.tsx
const navigation = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/new-page', label: 'New Page', icon: YourIcon },
  // ...
]
```

### Adding a UI Component

```bash
# Using shadcn/ui CLI
npx shadcn@latest add dialog
```

Or create manually in `src/components/ui/`

### Modifying Data Loading

Edit `src/lib/data.ts` — the single source of truth for file-system reads.

---

## 📝 Scripts Reference

| Script | Description |
|--------|-------------|
| `npm run dev` | Start dev server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript compile check |
| `npm run test` | Vitest run |
| `npm run test:watch` | Vitest watch mode |
| `npm run test:coverage` | Coverage report |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Code Style
- **TypeScript strict mode** — no `any`, explicit returns
- **ESLint + Prettier** — run `npm run lint` before commit
- **Component-first** — small, reusable, typed components
- **Accessibility** — semantic HTML, ARIA labels, keyboard nav

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

## 🙏 Acknowledgments

- **shadcn/ui** — Beautiful, accessible component library
- **Radix UI** — Unstyled, accessible primitives
- **Tailwind CSS** — Utility-first styling
- **Lucide React** — Clean, consistent icons
- **Recharts** — Composable charting
- **Next.js Team** — The React framework for production

---

## 🔗 Related Repositories

- **AI Agents Core** — The CLI agent ecosystem (private)
- **Resume Templates** — ATS-optimized LaTeX/Typst templates

---

> **Built with ❤️ for job seekers everywhere** — making the search smarter, not harder.