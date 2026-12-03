---
title: Rail Madad AI Triage API
emoji: 🚆
colorFrom: orange
colorTo: red
sdk: gradio
app_file: app.py
pinned: false
---

# Rail Madad AI · Real-Time Railway Grievance Triage & Operations Platform

[![Next.js 16.4](https://img.shields.io/badge/Next.js-16.4%20(Turbopack)-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict%205.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.165-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![SQLite WAL](https://img.shields.io/badge/SQLite3%20%2F%20PostgreSQL-WAL%20%2B%205%20B--Tree%20Indexes-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![Gemini 3.x](https://img.shields.io/badge/Gemini%203.x-3--Node%20Failover%20Cascade-FF5500?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)
[![Docker](https://img.shields.io/badge/Docker-Compose%20Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
[![PyTest](https://img.shields.io/badge/PyTest-8%2F8%20Passing-0A9EDC?style=for-the-badge&logo=pytest&logoColor=white)](https://docs.pytest.org/)

**Rail Madad AI** is a production-grade **AI-Powered Railway Grievance Triage & Divisional Operations Management Platform** designed for Indian Railways. It unifies **Multimodal AI Triage** (English, Hindi/Hinglish, Voice Dictation, and Image Vision), **Smart 10-Digit PNR Context Resolution**, an **Indexed Relational SQL Database Engine** with **5 Composite B-Tree Indexes**, **Automated Coach Incident Clustering & SLA Escalation**, and a **Role-Separated Next.js 16 + TypeScript Single-Page Application** with dedicated Passenger and Control Room Officer workspaces.

---

## System Architecture Flowcharts

### 1. End-to-End Multimodal Grievance Triage & Coach Incident Clustering

```mermaid
flowchart LR
    subgraph Input["Passenger Multimodal Inputs"]
        A1["Text & Hinglish Complaint"]
        A2["Browser Voice Dictation"]
        A3["Photo Evidence Upload"]
        A4["10-Digit PNR Lookup"]
    end

    subgraph AI["3-Node Multimodal Gemini Failover Cascade"]
        B1["Node 1: gemini-3.6-flash (15s)"]
        B2["Node 2: gemini-3.5-flash-lite (15s)"]
        B3["Node 3: gemini-3.8-flash (15s)"]
        B4["45s Circuit Breaker + Bilingual NLP & Vision Fallback"]
        B1 -->|Timeout / Quota| B2
        B2 -->|Timeout / Quota| B3
        B3 -->|Fallback| B4
    end

    subgraph Data["Indexed Relational SQL + Clustering Engine"]
        C1["Smart PNR Enrichment (Train, Coach, Berth, Next Halt)"]
        C2["Indexed Coach Cluster Check (idx_complaints_pnr_train_coach)"]
        C3["Duplicate Found? Link cluster_id + Increment upvotes + Auto-Escalate SLA"]
        C1 --> C2 --> C3
    end

    subgraph Ops["Divisional Railway Control Room"]
        D1["Priority-Sorted Queue (Critical 15m -> Low 120m)"]
        D2["Station Team Dispatch & Live Resolution Tracker"]
        D1 --> D2
    end

    A1 & A2 & A3 --> B1
    A4 --> C1
    B1 & B2 & B3 & B4 --> C1
    C3 --> D1
```

### 2. Relational SQL Schema & 5 Composite B-Tree Indexes (`0.12ms` Indexed Query Execution)

```mermaid
flowchart TD
    subgraph Tables["3 Normalized Relational Tables (SQLite3 WAL / PostgreSQL Compatible)"]
        T1["TABLE users\n(id PK, username, email UNIQUE, role, division, pnr, badge)"]
        T2["TABLE trains\n(pnr PK, train_number, train_name, coach, berth, next_station, eta_minutes)"]
        T3["TABLE complaints\n(complaint_id PK, ticket_code UNIQUE, user_id, pnr, train_number, coach,\ncategory_type, sub_type, severity, severity_rank 1..4, department,\nstatus 0..3, sla_minutes, cluster_id, upvotes, created_at)"]
    end

    subgraph Indexes["5 Explicit Composite B-Tree Indexes (Avg Query: 0.12ms)"]
        I1["idx_complaints_severity_status\n(status, severity_rank, created_at DESC)"]
        I2["idx_complaints_pnr_train_coach\n(train_number, coach, category_type)"]
        I3["idx_complaints_department\n(department, status)"]
        I4["idx_complaints_category\n(category_type, sub_type)"]
        I5["idx_complaints_search\n(ticket_code, pnr, passenger_name)"]
    end

    T1 -->|1:N user_id| T3
    T2 -->|1:N pnr context| T3
    T3 --- I1
    T3 --- I2
    T3 --- I3
    T3 --- I4
    T3 --- I5
```

### 3. Role-Separated Next.js 16 + TypeScript SPA Architecture

```mermaid
flowchart LR
    subgraph Shell["Persistent SPA Shell (Header + Warm Wave Canvas + Footer)"]
        L1["Public Editorial Landing Page\n(Full-Width Hero, 3D Solutions Carousel, Bento Analytics)"]
        L2["Sign In & 1-Click Demo Profile Switcher\n(4 Pre-Seeded Passengers + 2 Control Officers)"]
    end

    subgraph Passenger["Passenger Workspace (role = passenger)"]
        P1["Lodge Complaint\n(Auto-Loaded PNR, Voice/Photo, CustomSelect)"]
        P2["My Tickets & Status\n(Personal Ticket Scope + 4-Step Live Tracker)"]
    end

    subgraph Officer["Railway Control Room (role = admin)"]
        O1["Control Room Queue\n(Priority-Sorted Filter Bar + Inline Override & Dispatch)"]
        O2["Operations Analytics\n(Department Workload + Resolution Speed Charts)"]
    end

    L1 --> L2
    L2 -->|Passenger Login| P1
    P1 <--> P2
    L2 -->|Officer Login| O1
    O1 <--> O2
```

---

## 14 Official Indian Railways Categories & Department Routing Matrix

| # | Official Category (`categories.json`) | Subtypes | Routed Department (`department.json`) | Default Priority |
|---|---|---|---|---|
| 1 | **Medical Assistance** | Medical Assistance | `Medical` | Critical |
| 2 | **Security** | Theft/Snatching, Eve-Teasing, Smoking/Alcohol, Unauthorized Entry, Hawkers, Quarrelling, Missing Passenger, etc. (13) | `Security` | High / Critical |
| 3 | **Divyangjan Facilities** | Coach Unavailability, Toilet/Washbasin, Braille Signage, Others | `Divyangjan Facilities` | High |
| 4 | **Facilities for Women with Special needs** | Baby Food | `Women & Child Welfare` | Medium |
| 5 | **Electrical Equipment** | Air Conditioner, Fans, Lights, Charging Points, Others | `Electrical Engineering` | Medium |
| 6 | **Coach - Cleanliness** | Toilet, Washbasin, Cockroach/Rodents, Coach Interior, Coach Exterior, Others | `Cleaning Services` | Medium |
| 7 | **Punctuality** | NTES APP, Late Running, Others | `Operations` | Low |
| 8 | **Water Availability** | Packaged Drinking Water / Rail Neer, Toilet, Washbasin, Others | `Facilities Management` | Medium |
| 9 | **Coach - Maintenance** | Window/Seat Broken, Locking Problem, Tap Leaking, Toilet Fittings, Jerks/Sound, Others | `Mechanical Engineering` | Medium |
| 10 | **Catering & Vending Services** | Overcharging, Service Quality & Hygiene, Food Quality, E-Catering, Not Available, Others | `Catering` | Medium |
| 11 | **Staff Behaviour** | Staff Behaviour | `Human Resources` | Medium |
| 12 | **Corruption / Bribery** | Corruption / Bribery | `Integrity & Vigilance` | High |
| 13 | **Bed Roll** | Dirty/Torn, Overcharging, Non Availability, Others | `Services` | Low |
| 14 | **Miscellaneous** | Miscellaneous | `General Administration` | Low |

### Numeric Priority Rank & SLA Escalation Matrix

| Severity Level | Numeric `severity_rank` | Target SLA | Automated Cluster Escalation Rule |
|---|---|---|---|
| **Critical** | `1` | **15 mins** | Immediate medical/RPF rapid response dispatch at next halt |
| **High** | `2` | **30 mins** | Auto-escalated to **Critical (15m)** when coach cluster reports `>= 2` |
| **Medium** | `3` | **60 mins** | Auto-escalated to **High (30m)** when coach cluster reports `>= 2` |
| **Low** | `4` | **120 mins** | Auto-escalated to **Medium (60m)** when coach cluster reports `>= 2` |

---

## FastAPI REST API Reference

### Modern REST API (`/api/*`)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Service status, loaded taxonomy count, active SQL B-Tree index telemetry, and Gemini 3.x cascade status |
| `GET` | `/api/taxonomy` | Official 14 categories, 56 subtypes, 14 department mappings, and text/vision presets |
| `GET` | `/api/pnr/{pnr}` | Resolves any 10-digit PNR to Train Number, Train Name, Coach, Berth, Next Station, ETA, and Division |
| `POST` | `/api/triage/text` | Single-pass English & Hindi/Hinglish AI triage (`type`, `subtype`, `department`, `severity`, `sla_minutes`, `details`) |
| `POST` | `/api/triage/image` | Multimodal Vision triage supporting multipart photo upload or preset inspection |
| `POST` | `/api/complaints` | Creates a complaint with automatic PNR enrichment, AI triage, and Coach Incident Clustering |
| `GET` | `/api/complaints` | Indexed search & filter (`status`, `severity`, `department`, `category_type`, `user_id`, `email`, `search`) ordered by `severity_rank ASC, created_at DESC` |
| `PATCH` | `/api/complaints/{id}` | Control Room officer inline override for `status`, `severity`, `department`, `category_type`, and `admin_notes` |
| `GET` | `/api/analytics` | Operational telemetry, SLA compliance %, department load, coach clusters, and B-Tree index query latency |
| `GET` | `/api/auth/profiles` | Lists all 6 pre-seeded accounts (2 Control Room Officers + 4 Active Passengers) |
| `POST` | `/api/auth/login` | Authenticates by `profile_id` or `email` into the role-scoped workspace |

### Legacy Route Compatibility (`driver.py` Parity)
`POST /cat_text` · `POST /cat_img` · `POST /add_complaint` · `POST /status` · `POST /save_changes` · `GET /static/categories.json`

---

## Local Development & Verification

### Option A: Run Backend & Frontend Locally

**1. Start FastAPI Backend (`http://127.0.0.1:8000`)**
```bash
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn api.main:app --reload --port 8000
```

**2. Start Next.js 16 + TypeScript Frontend (`http://localhost:3000`)**
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

### Option B: Run Full Stack with Docker Compose
```bash
docker compose up --build
```
- Backend API: `http://localhost:8000`
- Frontend SPA: `http://localhost:3000`

### Automated Test & Build Verification
```bash
# Backend PyTest Verification (8/8 tests)
.\.venv\Scripts\python.exe -m pytest -v

# Frontend TypeScript & Turbopack Production Build
cd frontend && npm run build
```

---

## Cloud Deployment

### 1. Backend on Hugging Face Spaces (Free Tier · `sdk: gradio` + `app.py`)
1. Create a new Space on Hugging Face using **Gradio SDK** (free tier).
2. Push this repository — the YAML header in `README.md` launches `app.py` (which handles the ZeroGPU `_spaces_zero.startup()` handshake and runs Uvicorn serving `api.main:app` on port `7860`).
3. Add `GOOGLE_API_KEY` (or `GEMINI_API_KEY`) under **Space Settings → Variables and secrets**. The backend dynamically resolves keys without requiring a restart.

### 2. Frontend on Vercel (Next.js 16 + TypeScript)
1. Import this repository into Vercel and set **Root Directory** to `frontend`.
2. Add environment variable:
   - `NEXT_PUBLIC_API_URL=https://<your-hf-space>.hf.space`
3. Deploy — Next.js 16 (Turbopack) compiles cleanly with strict TypeScript verification and zero errors.
