# Fake Resume Detector

**Automated, multi-source resume verification — catching what a human reviewer would have to manually cross-check.**

[![Status](https://img.shields.io/badge/status-deployed-brightgreen)]()
[![Backend](https://img.shields.io/badge/backend-Node.js%20%7C%20Express-339933)]()
[![OCR Service](https://img.shields.io/badge/OCR%20service-Python%20%7C%20FastAPI-3776AB)]()
[![Database](https://img.shields.io/badge/database-MongoDB-47A248)]()

🔗 **[Live Demo](#)** · 📄 **[API Reference](#)** · 🐛 **[Report an Issue](#)**

---

## The Problem

Resumes are self-reported, and nothing stops embellishment — inflated job titles, fabricated certifications, projects that were never built, education details that don't hold up. Recruiters either trust the document at face value or spend time manually cross-checking it — there's no fast, automated middle ground.

**Fake Resume Detector** closes that gap: upload a resume, and the system independently verifies the claims inside it against real external sources, returning a structured confidence report instead of a single pass/fail guess.

## What Makes This Different

Most student "resume parser" projects stop at extracting text into fields and calling it done. This project treats extraction as step one, not the deliverable:

| | Typical resume parser projects | Fake Resume Detector |
|---|---|---|
| Extracts fields (name, education, skills) | ✅ | ✅ |
| Verifies those fields against real sources | ❌ | ✅ — education DB, email confirmation, GitHub API |
| Produces a confidence score, not just raw data | ❌ | ✅ |
| Multi-service architecture (not a single monolith) | ❌ | ✅ — separate OCR microservice, independently deployable |
| Explainable logic (every flag traceable to a rule) | ❌ (often ML black-box or nothing) | ✅ — rule-based, auditable, no opaque scoring |

The verification layer is the actual engineering problem here — extraction is table stakes.

## How It Works

```
 1. Upload           2. Extraction              3. Verification                4. Score
┌──────────┐      ┌──────────────────┐      ┌─────────────────────────┐    ┌───────────┐
│  Resume   │ ───▶ │  OCR Service      │ ───▶ │  Rule-based checks:      │ ─▶ │ Confidence │
│ (PDF/img) │      │  (FastAPI +       │      │  • Education records     │    │  report    │
└──────────┘      │   Tesseract)      │      │  • Email ownership       │    │  per field │
                   │  → structured JSON│      │  • GitHub activity       │    └───────────┘
                   └──────────────────┘      └─────────────────────────┘
```

1. **Upload** — a resume (PDF or scanned image) is submitted through the React frontend.
2. **Extraction** — the Node backend routes the file to a dedicated Python/FastAPI OCR service, which returns structured fields (name, college, passing year, experience, projects, skills) as JSON.
3. **Verification** — each field is checked against an independent source, with fully rule-based (non-ML) logic, so every result is traceable to a specific check:
   - **Education** — cross-checked against an APAAR-style institutional database.
   - **Identity** — confirmed via a token-based email verification flow.
   - **Skills & projects** — validated against the candidate's public GitHub activity via the GitHub API.
4. **Scoring** — results are aggregated into a per-field and overall confidence score, surfaced on the frontend dashboard.

## Architecture

```
┌─────────────────┐       ┌──────────────────────┐       ┌───────────────────────┐
│  React Frontend  │──────▶│  Node / Express API   │──────▶│  Python FastAPI        │
│     (Vercel)      │       │  (orchestration,      │       │  (OCR + extraction,    │
│                   │◀──────│   verification logic) │◀──────│   Tesseract + Poppler) │
└─────────────────┘       └──────────┬───────────┘       └───────────────────────┘
                                       │
                                       ▼
                                 ┌───────────┐
                                 │  MongoDB   │
                                 │ (resumes,  │
                                 │  results)  │
                                 └───────────┘
```

The Node backend is the sole entry point for the frontend and the only service that talks to the OCR microservice — the Python service is never exposed directly. This separation means the OCR layer can be scaled, redeployed, or swapped independently of the core API, and verification logic stays centralized and auditable in one place.

## Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Frontend | React | Component-driven upload + results UI |
| Backend / Orchestrator | Node.js, Express | Single source of truth for API, verification logic, and DB access |
| OCR / Extraction service | Python, FastAPI, Tesseract, Poppler | Python's document-parsing ecosystem is materially stronger than JS's for this task |
| Database | MongoDB | Flexible schema for varied resume formats and verification results |
| Identity verification | Nodemailer (token-based flow) | Confirms a real, owned email rather than a free-text field |
| Skills verification | GitHub API | Validates claimed projects/skills against real public activity |

## Project Structure

```
fake-resume-detector/
├── frontend/          # React app — upload UI, results dashboard
├── backend/           # Express API — orchestration, verification logic, DB
├── ocr-service/       # FastAPI service — resume text/field extraction
└── README.md
```

## Getting Started

### Prerequisites
- Node.js ≥ 18
- Python ≥ 3.10
- MongoDB instance (local or Atlas)
- Tesseract OCR + Poppler installed locally (for the OCR service)

### 1. OCR Service
```bash
cd ocr-service
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 2. Backend
```bash
cd backend
npm install
npm run dev
```
Set `PYTHON_SERVICE_URL` and `MONGODB_URI` in `backend/.env` (see `.env.example`).

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```

## Roadmap

- [ ] ML-assisted anomaly detection as an optional layer on top of the rule-based core
- [ ] Support for additional institutional/education data sources beyond the current dummy DB
- [ ] Batch verification for recruiters processing multiple resumes at once
- [ ] Public API for third-party integration

## Status

Core system is built and deployed end-to-end: OCR extraction, rule-based verification (education, email, GitHub), scoring, and the frontend dashboard are all live and integrated.

## Authors

- **Nikunj Malviya** — CSE, LNCT Bhopal
- **Nandani** — CSE, LNCT Bhopal
