# Fake Resume Detector

A system that extracts structured data from an uploaded resume and verifies it against independent sources — catching inconsistencies, fabricated credentials, and unverifiable claims, instead of just trusting whatever the resume says.

## Problem

Resumes are self-reported and easy to embellish — inflated roles, unverifiable certifications, projects that don't exist, education details that don't check out. Recruiters have no fast, automated way to sanity-check a resume beyond manual cross-verification. This project builds that check: upload a resume, get back a structured breakdown of what could and couldn't be verified.

## How it works

1. **Upload** — a resume (PDF or scanned image) is submitted through the frontend.
2. **Extraction** — the backend routes the file to a dedicated Python OCR/parsing service, which pulls out structured fields (name, college, passing year, experience, projects, skills) as JSON.
3. **Verification** — each extracted field is checked against an independent source using rule-based logic (not ML):
   - **Education** — checked against an APAAR-style dummy institutional database.
   - **Identity/contact** — verified via a token-based email confirmation flow.
   - **Skills & projects** — cross-checked against the candidate's public GitHub activity via the GitHub API.
4. **Scoring** — the backend aggregates the verification results into a confidence/consistency score per field and overall.

## Architecture

```
React Frontend  --->  Node/Express Backend  --->  Python FastAPI (OCR service)
  (Vercel)              (orchestrator, API,            (Tesseract + Poppler,
                         verification logic)             text/field extraction)
                              |
                              v
                          MongoDB
                      (resumes, results)
```

The Node backend is the single entry point for the frontend and orchestrates everything else — it never exposes the Python service directly. The Python service's only job is OCR/extraction; verification logic and scoring live in Node.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React |
| Backend / Orchestrator | Node.js, Express |
| OCR / Extraction service | Python, FastAPI, Tesseract, Poppler |
| Database | MongoDB |
| Email verification | Nodemailer (token-based confirmation) |
| External verification | GitHub API |

## Project Structure

```
fake-resume-detector/
├── frontend/          # React app — upload UI, results dashboard
├── backend/           # Express API — orchestration, verification logic, DB
├── ocr-service/       # FastAPI service — resume text/field extraction
└── README.md
```

## Status

- [x] GitHub repo structured into frontend / backend / ocr-service
- [x] FastAPI OCR endpoint built and tested (Tesseract + Poppler), verified via Postman
- [ ] Node backend orchestration layer connecting to OCR service
- [ ] Rule-based verification logic (education, email, GitHub checks)
- [ ] Frontend upload + results UI
- [ ] End-to-end integration and deployment

## Setup

### OCR service
```bash
cd ocr-service
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### Backend
```bash
cd backend
npm install
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

> Note: the backend expects the OCR service URL via an environment variable (e.g. `PYTHON_SERVICE_URL`) rather than a hardcoded address — see `.env.example` in each service folder.

## Why this project

Most student resume-checker projects stop at parsing. This one goes further by actually verifying claims against independent sources — the harder, more realistic version of the problem, and the part that makes it more than a CRUD app.

## Authors

- Nikunj Malviya — CSE, LNCT Bhopal
- Nandani — CSE, LNCT Bhopal
