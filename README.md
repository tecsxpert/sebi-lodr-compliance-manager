# SEBI LODR AI Service

AI microservice for the SEBI LODR Compliance Manager. Built with Flask 3.x and powered by Groq (LLaMA-3.3-70b). Provides three AI endpoints — describe, recommend, and generate-report — consumed by the Spring Boot backend.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    SEBI LODR Compliance Manager                  │
│                                                                   │
│   ┌──────────┐    REST     ┌──────────────┐    HTTP    ┌───────┐ │
│   │  React   │ ──────────► │ Spring Boot  │ ─────────► │ Flask │ │
│   │ Frontend │    :80      │   Backend    │   :5000    │  AI   │ │
│   └──────────┘             └──────┬───────┘            └───┬───┘ │
│                                   │                        │     │
│                            ┌──────▼───────┐        ┌──────▼───┐ │
│                            │  PostgreSQL  │        │  Groq    │ │
│                            │     :5432    │        │   API    │ │
│                            └──────────────┘        └──────────┘ │
│                                   │                        │     │
│                            ┌──────▼───────────────────────▼───┐ │
│                            │            Redis :6379            │ │
│                            │   (Spring cache + AI response     │ │
│                            │    cache + rate limiting)         │ │
│                            └───────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

---

## Prerequisites

| Tool | Version | Download |
|------|---------|----------|
| Python | 3.11+ | python.org |
| Docker | 24+ | docker.com |
| Docker Compose | 2.x | included with Docker Desktop |
| Groq API Key | Free | console.groq.com |

---

## Quick Start (Docker — Recommended)

### 1. Clone the repository
```bash
git clone <repository-url>
cd <project-folder>
```

### 2. Create your .env file
```bash
cp .env.example .env
```

Open `.env` and fill in your values:
```
GROQ_API_KEY=your_groq_api_key_here
DB_PASSWORD=your_strong_password
JWT_SECRET=your_long_random_secret_min_32_chars
```

### 3. Start all services
```bash
docker-compose up --build
```

### 4. Verify everything is running
```bash
curl http://localhost:5000/health
```

Expected response:
```json
{
  "status": "healthy",
  "service": "SEBI LODR AI Service",
  "model": "llama-3.3-70b-versatile",
  "uptime": "0d 0h 1m 4s"
}
```

---

## Local Development Setup (Without Docker)

### 1. Create virtual environment
```bash
cd ai-service
python -m venv venv

# Windows
venv\Scripts\activate

# macOS / Linux
source venv/bin/activate
```

### 2. Install dependencies
```bash
pip install -r requirements.txt
```

### 3. Create .env file
```bash
cp .env.example .env
# Fill in GROQ_API_KEY at minimum
```

### 4. Run the service
```bash
python app.py
```

Service starts at: `http://localhost:5000`

---

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `GROQ_API_KEY` | ✅ Yes | — | Free key from console.groq.com |
| `FLASK_ENV` | No | `production` | `development` enables debug mode |
| `PORT` | No | `5000` | Port the service listens on |
| `REDIS_URL` | No | `redis://localhost:6379` | Redis connection for caching |
| `CHROMA_DB_PATH` | No | `./chroma_data` | ChromaDB persistence directory |

---

## API Reference

### Base URL
- Local: `http://localhost:5000`
- Docker: `http://ai-service:5000` (internal network)

---

### GET /health

Returns service health, model info, uptime, and dependency status.

**Request**
```
GET /health
```

**Response 200**
```json
{
  "status": "healthy",
  "service": "SEBI LODR AI Service",
  "version": "1.0.0",
  "timestamp": "2025-04-30T10:00:00+00:00",
  "uptime": "0d 2h 15m 30s",
  "uptime_seconds": 8130,
  "model": "llama-3.3-70b-versatile",
  "avg_response_time_ms": 920.5,
  "total_requests_tracked": 47,
  "dependencies": {
    "groq_api": "configured",
    "redis": "connected",
    "chromadb": { "status": "connected", "document_count": 10 },
    "embeddings": { "model": "all-MiniLM-L6-v2", "status": "ready", "load_time_ms": 1240 }
  },
  "endpoints": [
    { "path": "/describe",        "method": "POST", "status": "active" },
    { "path": "/recommend",       "method": "POST", "status": "active" },
    { "path": "/generate-report", "method": "POST", "status": "active" },
    { "path": "/health",          "method": "GET",  "status": "active" }
  ]
}
```

---

### POST /describe

Analyzes a SEBI LODR compliance item and returns a structured description with risk assessment.

**Request**
```json
{
  "title": "Quarterly Financial Results Submission",
  "description": "Listed entity must submit quarterly results within 45 days of quarter end",
  "regulation_type": "Financial Reporting"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `title` | string | ✅ Yes | Name of the compliance item (max 3000 chars) |
| `description` | string | No | Detailed description |
| `regulation_type` | string | No | Type hint for the AI |

**Response 200**
```json
{
  "description": "This regulation mandates listed companies to submit quarterly financial results to stock exchanges within 45 days of quarter end, ensuring timely disclosure to investors.",
  "regulation_reference": "Regulation 33",
  "compliance_category": "Financial Reporting",
  "risk_level": "High",
  "risk_justification": "Non-submission attracts regulatory penalties and trading suspension.",
  "applicable_entities": "All Listed Companies",
  "key_obligations": [
    "Submit within 45 days of quarter end",
    "Board approval and MD/WTD signature required",
    "Publish in English national daily and regional newspaper",
    "Submit in XBRL format"
  ],
  "is_fallback": false,
  "generated_at": "2025-04-30T10:00:00+00:00",
  "response_time_ms": 850,
  "from_cache": false
}
```

**Response 400** — Missing or invalid input
```json
{ "error": "Missing required field: 'title'", "status": 400 }
```

---

### POST /recommend

Generates 3 actionable compliance recommendations based on the item's current status.

**Request**
```json
{
  "title": "Financial Results Not Submitted",
  "description": "Q3 results are overdue by 10 days",
  "compliance_status": "Non-Compliant",
  "risk_level": "High"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `title` | string | ✅ Yes | Compliance item name |
| `description` | string | No | Current situation details |
| `compliance_status` | string | No | Current status (Compliant / Non-Compliant / Pending) |
| `risk_level` | string | No | Current risk level |

**Response 200**
```json
{
  "recommendations": [
    {
      "action_type": "Immediate Action",
      "title": "Submit overdue financial results",
      "description": "File Q3 results with BSE/NSE immediately to avoid trading suspension. Prepare board resolution and MD signature.",
      "priority": "Critical",
      "timeline": "Within 24 hours",
      "regulation_reference": "Regulation 33"
    },
    {
      "action_type": "Process Improvement",
      "title": "Set up compliance calendar",
      "description": "Implement automated deadline reminders 15 days before each quarterly deadline.",
      "priority": "High",
      "timeline": "Within 7 days",
      "regulation_reference": "Regulation 33"
    },
    {
      "action_type": "Documentation",
      "title": "Maintain submission audit trail",
      "description": "Keep timestamped records of all exchange submissions for regulatory review.",
      "priority": "Medium",
      "timeline": "Within 30 days",
      "regulation_reference": "General Best Practice"
    }
  ],
  "overall_compliance_status": "Non-Compliant",
  "summary": "Immediate filing required to avoid regulatory action.",
  "is_fallback": false,
  "generated_at": "2025-04-30T10:00:00+00:00",
  "response_time_ms": 920
}
```

---

### POST /generate-report

Generates a comprehensive board-level SEBI LODR compliance report.

**Request**
```json
{
  "company_name": "ABC Limited",
  "period": "Q1 FY 2025-26",
  "compliance_items": [
    { "title": "Financial Results", "status": "Compliant",     "risk_level": "Low" },
    { "title": "Board Composition", "status": "Non-Compliant", "risk_level": "High" },
    { "title": "Related Party",     "status": "Pending",       "risk_level": "Medium" }
  ]
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `company_name` | string | ✅ Yes | Name of the listed entity |
| `period` | string | No | Reporting period |
| `compliance_items` | array | No | List of compliance records (max 20) |

**Response 200**
```json
{
  "title": "SEBI LODR Compliance Report — ABC Limited Q1 FY 2025-26",
  "report_date": "30-Apr-2025",
  "summary": "ABC Limited demonstrates satisfactory compliance with SEBI LODR regulations for Q1 FY 2025-26. One critical finding related to board composition requires immediate remediation.",
  "overview": {
    "total_items_reviewed": 3,
    "compliant_items": 1,
    "non_compliant_items": 1,
    "pending_items": 1,
    "overall_risk": "High"
  },
  "key_findings": [
    {
      "finding_id": "F001",
      "title": "Board Composition Non-Compliant",
      "description": "Independent directors comprise less than one-third of board strength.",
      "severity": "High",
      "regulation": "Regulation 17",
      "status": "Open"
    }
  ],
  "recommendations": [
    {
      "priority": "Immediate",
      "action": "Appoint additional independent director within 3 months",
      "owner": "Board / Nomination Committee",
      "timeline": "Within 90 days"
    }
  ],
  "conclusion": "The board is advised to prioritize remediation of board composition finding before next quarterly review.",
  "disclaimer": "This report is generated by an AI-assisted compliance tool and should be reviewed by a qualified Company Secretary or legal advisor before submission to regulatory authorities.",
  "is_fallback": false,
  "generated_at": "2025-04-30T10:00:00+00:00",
  "response_time_ms": 1350
}
```

---

## Running Tests

```bash
cd ai-service

# Run all tests
pytest tests/ -v

# Run with coverage report
pytest tests/ -v --tb=short

# Run a specific test file
pytest tests/test_security_health.py -v
```

Expected output:
```
tests/test_describe.py::TestDescribeEndpoint::test_describe_valid_input         PASSED
tests/test_describe.py::TestDescribeEndpoint::test_describe_missing_title_returns_400  PASSED
tests/test_describe.py::TestDescribeEndpoint::test_describe_fallback_on_groq_failure   PASSED
tests/test_recommend_report.py::TestRecommendEndpoint::test_recommend_returns_three_recommendations  PASSED
tests/test_recommend_report.py::TestRecommendEndpoint::test_recommend_fallback_on_groq_failure       PASSED
tests/test_recommend_report.py::TestGenerateReportEndpoint::test_generate_report_structure           PASSED
tests/test_recommend_report.py::TestGenerateReportEndpoint::test_generate_report_missing_company_name PASSED
tests/test_security_health.py::TestSecurityAndHealth::test_prompt_injection_rejected    PASSED
tests/test_security_health.py::TestSecurityAndHealth::test_empty_title_rejected         PASSED
tests/test_security_health.py::TestSecurityAndHealth::test_non_json_body_rejected       PASSED
tests/test_security_health.py::TestSecurityAndHealth::test_health_endpoint              PASSED
tests/test_security_health.py::TestSecurityAndHealth::test_unknown_route_returns_404    PASSED
tests/test_security_health.py::TestSecurityAndHealth::test_input_too_long_rejected      PASSED

13 passed in 3.42s
```

> **Note:** All tests mock the Groq API — no live network access required to run tests.

---

## Project Structure

```
ai-service/
├── app.py                        # Flask entry point, blueprints, startup tasks
├── Dockerfile                    # Container build
├── requirements.txt              # Exact pinned dependencies
├── .env.example                  # Environment variable template
│
├── routes/
│   ├── describe.py               # POST /describe
│   ├── recommend.py              # POST /recommend
│   ├── report.py                 # POST /generate-report
│   └── health.py                 # GET /health
│
├── services/
│   ├── groq_client.py            # Groq API client with retry + Redis cache
│   ├── sanitizer.py              # Input sanitization + injection detection
│   ├── chroma_service.py         # ChromaDB vector store client
│   ├── embeddings.py             # Sentence-transformers preloader
│   └── seed_chroma.py            # 10 SEBI LODR knowledge documents
│
├── prompts/
│   ├── describe_prompt.txt       # System prompt for /describe
│   ├── recommend_prompt.txt      # System prompt for /recommend
│   └── report_prompt.txt         # System prompt for /generate-report
│
└── tests/
    ├── conftest.py               # Fixtures and mocked Groq responses
    ├── test_describe.py          # Tests 1–3
    ├── test_recommend_report.py  # Tests 4–7
    └── test_security_health.py   # Tests 8a–8f
```

---

## Common Issues

**Groq API returns 401**
→ Check your `GROQ_API_KEY` in `.env`. Get a free key at console.groq.com.

**ChromaDB fails to start**
→ Ensure `CHROMA_DB_PATH` directory is writable. In Docker this is handled automatically via the `chroma_data` volume.

**sentence-transformers slow to load**
→ Model is downloaded on first run (~90MB). Subsequent starts use the cached model in the Docker layer.

**Redis connection refused**
→ Rate limiting and caching fall back gracefully — service still works without Redis.