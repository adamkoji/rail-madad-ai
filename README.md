<div align="center">

# 🚆 Rail Madad

### Next-Generation Multimodal Railway Grievance Triage, Live PNR Routing & Station Dispatch Platform

[![Live Full-Stack App](https://img.shields.io/badge/Live_Demo-rail--madad--ai.vercel.app-FF5500?style=for-the-badge&logo=vercel&logoColor=white)](https://rail-madad-ai-omega.vercel.app/)
[![Next.js 16.4](https://img.shields.io/badge/Next.js-16.4_(Turbopack)-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict_5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-Modern_Glass_UI-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
<br />
[![Python FastAPI](https://img.shields.io/badge/Python_FastAPI-Serverless_&_ASGI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![SQLite3 WAL](https://img.shields.io/badge/SQLite3_%2F_PostgreSQL-WAL_+_5_B--Tree_Indexes-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![Gemini 3.x](https://img.shields.io/badge/Gemini_3.x-Multimodal_Cascade-FF6B1A?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)
[![PyTest](https://img.shields.io/badge/PyTest-8%2F8_Passing-0A9EDC?style=for-the-badge&logo=pytest&logoColor=white)](https://docs.pytest.org/)
[![Docker](https://img.shields.io/badge/Docker-Compose_Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

<br />

**[🌐 Launch Live App](https://rail-madad-ai-omega.vercel.app/)** · **[📐 System Architecture](#interactive-system-architecture--workflows)** · **[🎭 1-Click Demo Profiles](#pre-seeded-demo-profiles-try-in-1-click)** · **[📡 API Reference](#api-endpoints-overview)** · **[🚀 Quickstart](#quickstart--deployment-guide)**

</div>

---

## Visual Product Showcase

<div align="center">
  <img src="docs/screenshots/landing-hero.png" alt="Rail Madad AI Hero" width="100%" />
  <p><em>Rail Madad AI — Full-width editorial landing experience with warm sunset-glass canvas and instant passenger & control room entry.</em></p>
</div>

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/solutions-bento.png" alt="Interactive Solutions Stage & Live Resolution Analytics" width="100%" />
      <br />
      <strong>Interactive Solutions Stage &amp; Live Analytics</strong>
      <br />
      <sub>3D perspective solutions carousel, warm-glass Bento analytics, and diagonal orange gradient footer.</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/quick-demo-login.png" alt="Role-Based Sign In & 1-Click Demo Switcher" width="100%" />
      <br />
      <strong>Role-Based Sign In &amp; 1-Click Demo Switcher</strong>
      <br />
      <sub>Instant switching across 4 pre-seeded passengers and 2 divisional control room officers.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/passenger-portal.png" alt="PNR-Scoped Passenger Portal" width="100%" />
      <br />
      <strong>PNR-Scoped Passenger Portal</strong>
      <br />
      <sub>Text, Voice, Hindi/Hinglish &amp; Photo reporting with live PNR context and 4-step SLA progress tracking.</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/officer-control-room.png" alt="Divisional Railway Control Room" width="100%" />
      <br />
      <strong>Divisional Railway Control Room</strong>
      <br />
      <sub>Priority-sorted triage queue, coach cluster escalation alerts, inline routing overrides, and station dispatch.</sub>
    </td>
  </tr>
</table>

---

## What Is Rail Madad AI?

### The Challenge
During long-distance train journeys across Indian Railways, thousands of passengers report onboard issues every hour — from broken air conditioners and empty washroom water tanks to urgent medical and security emergencies. Manual complaint sorting slows down dispatch, and when 10 passengers in the same coach report the same AC failure, control rooms get flooded with duplicate tickets instead of immediately spotting a coach-wide outage.

### How Rail Madad AI Solves It
1. **Multimodal 1-Click Reporting:** Passengers describe what happened by **Text**, **Voice Dictation**, **Hindi / Hinglish** (e.g., *"Mere B4 coach mein AC bilkul kaam nahi kar raha hai"*), or **Uploading a Photo**.
2. **Instant 10-Digit PNR Context:** Automatically resolves the passenger's **Train Number, Train Name, Coach, Berth**, and **Next Approaching Station + ETA** so station staff know exactly which coach to board.
3. **Smart AI Routing & SLA Timers:** Classifies every grievance across all **14 official Indian Railways categories and 54+ subtypes**, maps it to the right railway department, and assigns a numeric priority rank with an automated SLA countdown (`15m` Critical to `120m` Low).
4. **Automatic Coach Incident Clustering:** Uses a composite B-Tree SQL index (`idx_complaints_pnr_train_coach`) to detect duplicate reports from the same Train + Coach + Category, groups them into a single escalated cluster, and alerts the Divisional Control Room ahead of the next halt.

---

## Interactive System Architecture & Workflows

### 1. End-to-End Complaint Lifecycle (From Passenger Coach to Station Dispatch)

```mermaid
flowchart LR
    subgraph Input["1. Passenger Multimodal Input"]
        A1["Text / Hindi & Hinglish"]
        A2["Browser Voice Dictation"]
        A3["Photo Evidence Upload"]
        A4["10-Digit PNR Input"]
    end

    subgraph Context["2. Live PNR Resolver"]
        P1["Train Number & Name\nCoach, Berth & Next Halt + ETA"]
    end

    subgraph AI["3. 3-Node AI Triage Cascade"]
        B1["gemini-3.6-flash (15s)"]
        B2["gemini-3.5-flash-lite (15s)"]
        B3["gemini-3.8-flash (15s)"]
        B4["45s Circuit Breaker +\nBilingual NLP & Vision Fallback"]
        B1 -->|Failover| B2
        B2 -->|Failover| B3
        B3 -->|Fallback| B4
    end

    subgraph Storage["4. Indexed SQL & Clustering"]
        C1["Store in SQLite WAL Engine"]
        C2["Check Coach Cluster Index\n(train_number, coach, category)"]
        C3["Link cluster_id + Boost Priority\nwhen upvotes >= 2"]
        C1 --> C2 --> C3
    end

    subgraph Dispatch["5. Control Room & Live Tracking"]
        D1["Divisional Officer Queue\n(Sorted by severity_rank 1..4)"]
        D2["Station Team Dispatch &\n4-Step Passenger Live Tracker"]
        D1 --> D2
    end

    A1 & A2 & A3 --> B1
    A4 --> P1
    P1 --> C1
    B1 & B2 & B3 & B4 --> C1
    C3 --> D1
```

### 2. Role-Separated Single-Page Application (SPA) User Flow

```mermaid
flowchart TD
    Home["Public Editorial Landing Page\n(Full-Width Hero, 3D Solutions Carousel & Live Analytics)"]
    Login["Sign In & 1-Click Pre-Seeded Profile Switcher\n(Instant Role Handoff — No Page Reloads)"]

    Home --> Login

    subgraph PassengerWS["Passenger Workspace (role = passenger)"]
        P_Users["Aarav Sharma · Priya Nair · Rajesh Kulkarni · Kabir Verma"]
        P_Lodge["Lodge Complaint\n(Auto-Loaded PNR, Voice/Photo, CustomSelect)"]
        P_Track["My Tickets & Status\n(Personal Tickets + 4-Step Live Progress Bar)"]
        P_Users --> P_Lodge
        P_Lodge <--> P_Track
    end

    subgraph OfficerWS["Railway Control Room Workspace (role = admin)"]
        O_Users["Vikram Rathore (Chief Controller) · Ananya Deshmukh (Divisional Officer)"]
        O_Queue["Control Room Queue\n(Priority Filters, Coach Clusters, Inline Override & Dispatch)"]
        O_Ops["Operations Analytics\n(Department Workload, Resolution Speed & Coach Alerts)"]
        O_Users --> O_Queue
        O_Queue <--> O_Ops
    end

    Login -->|Passenger Profile| PassengerWS
    Login -->|Control Room Officer| OfficerWS
```

### 3. Relational Database Schema & 5 Composite B-Tree Indexes (`0.12ms` Lookup)

```mermaid
flowchart TD
    subgraph Tables["3 Normalized Relational Tables (SQLite3 WAL / PostgreSQL Ready)"]
        U["TABLE users\nid (PK), username, email (UNIQUE), role,\ntitle, badge, division, pnr, train_summary"]
        T["TABLE trains\npnr (PK), train_number, train_name, coach,\nberth, route, current_station, next_station, eta_minutes"]
        C["TABLE complaints\ncomplaint_id (PK), ticket_code (UNIQUE), user_id, pnr,\ntrain_number, coach, category_type, sub_type,\nseverity, severity_rank (1..4), department, status (0..3),\nsla_minutes, cluster_id, upvotes, created_at"]
    end

    subgraph Indexes["5 Explicit Composite B-Tree Indexes (0.12ms Avg Query)"]
        I1["idx_complaints_severity_status\n(status, severity_rank, created_at DESC)"]
        I2["idx_complaints_pnr_train_coach\n(train_number, coach, category_type)"]
        I3["idx_complaints_department\n(department, status)"]
        I4["idx_complaints_category\n(category_type, sub_type)"]
        I5["idx_complaints_search\n(ticket_code, pnr, passenger_name)"]
    end

    U -->|1:N user_id| C
    T -->|1:N pnr lookup| C
    C --- I1
    C --- I2
    C --- I3
    C --- I4
    C --- I5
```

---

## Pre-Seeded Demo Profiles (Try in 1 Click!)

Launch the app and click **Login** (or **Quick Demo**) to switch between any of these **6 pre-seeded accounts** with zero password friction:

| Account Name | Role | Assigned Train / Division | What This Profile Demonstrates |
|---|---|---|---|
| **Aarav Sharma** | `Passenger` | `12951 Rajdhani · Coach B4` (PNR `2458916302`) | Hinglish AC cooling failure cluster (`3 reports`) + coach washroom water depletion |
| **Priya Nair** | `Passenger` | `22436 Vande Bharat · Coach C7` (PNR `8642109573`) | Bio-toilet cleanliness vision report + pantry overcharging resolved ticket |
| **Rajesh Kulkarni** | `Passenger` | `12951 Rajdhani · Coach B4` (PNR `2458916302`) | **Critical (15m SLA)** cardiac medical emergency + onboard security snatching dispatch |
| **Kabir Verma** | `Passenger` | `12002 Shatabdi · Coach C3` (PNR `4190827364`) | Charging socket electrical issue + NTES punctuality delay report |
| **Vikram Rathore** | `Chief Controller` | `Northern Railway HQ` (`Ops Lead`) | Full network-wide Control Room triage board, inline routing overrides, and live operations analytics |
| **Ananya Deshmukh** | `Operations Officer` | `Western & Kota Division` (`Control Desk`) | Multi-passenger coach cluster monitoring, station team dispatch, and resolution verification |

---

## 14 Official Railway Categories, Department Routing & SLA Matrix

| # | Official Category | Example Subtypes | Mapped Department | Default Target SLA |
|---|---|---|---|---|
| 1 | **Medical Assistance** | Medical Assistance | `Medical` | **Critical · 15 mins** |
| 2 | **Security** | Theft/Snatching, Eve-Teasing, Smoking/Alcohol, Unauthorized Entry, Quarrelling, Missing Passenger | `Security` | **High · 30 mins** *(Critical 15m for severe threats)* |
| 3 | **Divyangjan Facilities** | Coach Unavailability, Divyangjan Toilet/Washbasin, Braille Signage | `Divyangjan Facilities` | **High · 30 mins** |
| 4 | **Facilities for Women with Special needs** | Baby Food | `Women & Child Welfare` | **Medium · 60 mins** |
| 5 | **Electrical Equipment** | Air Conditioner, Fans, Lights, Charging Points | `Electrical Engineering` | **Medium · 60 mins** *(Escalates to 30m on cluster)* |
| 6 | **Coach - Cleanliness** | Toilet, Washbasin, Cockroach/Rodents, Coach Interior, Coach Exterior | `Cleaning Services` | **Medium · 60 mins** |
| 7 | **Punctuality** | NTES APP, Late Running | `Operations` | **Low · 120 mins** |
| 8 | **Water Availability** | Packaged Drinking Water / Rail Neer, Toilet, Washbasin | `Facilities Management` | **Medium · 60 mins** |
| 9 | **Coach - Maintenance** | Window/Seat Broken, Door Locking, Tap Leaking, Toilet Fittings, Jerks/Sound | `Mechanical Engineering` | **Medium · 60 mins** |
| 10 | **Catering & Vending Services** | Overcharging, Service Quality & Hygiene, Food Quality, E-Catering | `Catering` | **Medium · 60 mins** |
| 11 | **Staff Behaviour** | Staff Behaviour | `Human Resources` | **Medium · 60 mins** |
| 12 | **Corruption / Bribery** | Corruption / Bribery | `Integrity & Vigilance` | **High · 30 mins** |
| 13 | **Bed Roll** | Dirty/Torn, Overcharging, Non Availability | `Services` | **Low · 120 mins** |
| 14 | **Miscellaneous** | Miscellaneous | `General Administration` | **Low · 120 mins** |

> **SLA Escalation Rule:** `Critical = 15 mins (Rank 1)` · `High = 30 mins (Rank 2)` · `Medium = 60 mins (Rank 3)` · `Low = 120 mins (Rank 4)`. Whenever `>= 2` open reports match the same `train_number + coach + category_type`, the cluster automatically escalates by one priority rank.

---

## API Endpoints Overview

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/health` | Service status, loaded taxonomy counts, 5 active B-Tree SQL indexes & Gemini cascade status |
| `GET` | `/api/auth/profiles` | Returns all 6 pre-seeded Passenger & Officer accounts with live ticket counts |
| `POST` | `/api/auth/login` | Authenticates by `profile_id` or `email` for role-separated workspace entry |
| `GET` | `/api/pnr/{pnr}` | Resolves any 10-digit PNR into Train, Coach, Berth, Next Station, ETA & Division |
| `POST` | `/api/triage/text` | Single-pass English & Hindi/Hinglish AI classification, department routing & SLA calculation |
| `POST` | `/api/triage/image` | Multimodal photo upload & vision preset classification across all 14 categories |
| `POST` | `/api/complaints` | Creates a grievance with automatic PNR enrichment, AI triage & Coach Incident Clustering |
| `GET` | `/api/complaints` | Indexed search & filtering (`status`, `severity`, `department`, `user_id`, `email`, `search`) |
| `PATCH` | `/api/complaints/{id}` | Control Room officer inline update for `status`, `severity`, `department`, `category_type` & `admin_notes` |
| `GET` | `/api/analytics` | Operational KPIs, department workload, active coach clusters & SQL B-Tree benchmark stats |

*100% backward-compatible legacy routes also supported:* `POST /cat_text`, `POST /cat_img`, `POST /add_complaint`, `POST /status`, `POST /save_changes`, `GET /static/categories.json`.

---

## Quickstart & Deployment Guide

### 1. Run Locally (Backend + Frontend)

**Backend (FastAPI on `http://127.0.0.1:8000`):**
```bash
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn api.main:app --reload --port 8000
```

**Frontend (Next.js 16 + TypeScript on `http://localhost:3000`):**
```bash
cd frontend
npm install
npm run dev
```

*(Optional)* Add `GOOGLE_API_KEY` to `.env` in the project root to activate the live 3-node Gemini cascade — if omitted or offline, the built-in bilingual NLP & vision fallback engine handles every request instantaneously.

### 2. Run Verification Tests & Production Build
```bash
# Run all 8 automated backend & database index tests
.\.venv\Scripts\python.exe -m pytest -v

# Verify strict TypeScript & Next.js 16 Turbopack build
cd frontend && npm run build
```

### 3. Cloud Deployment (Render Backend + Vercel Frontend)

#### A. Deploy Persistent FastAPI Backend on Render (Free Tier)
1. In **Render**, click **New → Blueprint** and connect this GitHub repository — `render.yaml` automatically configures the Python 3.11 web service (`uvicorn api.main:app --host 0.0.0.0 --port $PORT`, health check `/api/health`, `RAIL_DB_PATH=/tmp/rail_madad.db`).
2. *(Optional)* Add `GOOGLE_API_KEY` in Render Environment Variables to enable the live 3-node Gemini cascade.
3. Copy your deployed Render service URL (e.g., `https://rail-madad-api.onrender.com`).

#### B. Deploy Next.js 16 + TypeScript Frontend on Vercel
1. Import this repository in **Vercel** and set **Root Directory** to `frontend`.
2. Add environment variable:
   - `NEXT_PUBLIC_API_URL=https://rail-madad-api.onrender.com` *(your live Render URL)*
3. Click **Deploy** — live at [rail-madad-ai-omega.vercel.app](https://rail-madad-ai-omega.vercel.app/)!

### 4. Run via Docker Compose
```bash
docker compose up --build
```
