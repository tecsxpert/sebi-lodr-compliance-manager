# SEBI LODR Compliance Manager

A comprehensive regulatory compliance management system for monitoring SEBI (Securities and Exchange Board of India) Listing Obligations and Disclosure Requirements.

## Architecture Diagram

```text
                                  +--------------------------+
                                  |         Browser          |
                                  +------------+-------------+
                                               |
                                               | Port 80 (HTTP)
                                               v
                                  +------------+-------------+
                                  |    Frontend (Nginx)      |
                                  +------------+-------------+
                                               |
                                               | API Proxy (/api)
                                               v
                                  +------------+-------------+      +------------------+
                                  |    Backend (Java/Spring) +----->+   AI Service     |
                                  +------+-------------+-----+      | (Python/FastAPI) |
                                         |             |            +--------+---------+
                                         |             |                     |
                                         v             v                     | Port 5000
                                  +------+-----+ +-----+-------+             v
                                  | PostgreSQL | |    Redis    |      +------+---------+
                                  | (Port 5432)| | (Port 6379) |      |    Groq API    |
                                  +------------+ +-------------+      +----------------+
```

## Tech Stack

| Technology | Version | Purpose |
| :--- | :--- | :--- |
| Java | 17 | Backend runtime |
| Spring Boot | 3.2.x | Application framework |
| React | 18 | Frontend library |
| Tailwind CSS | 3 | UI Styling |
| PostgreSQL | 15 | Relational database |
| Redis | 7 | Caching & Rate limiting |
| Docker | 20+ | Containerization |
| Groq | Cloud | AI Analysis (Llama 3) |

## Prerequisites

- Java 17
- Node 18
- Docker
- Docker Compose

## Setup Steps

1. Clone the repository:
   ```bash
   git clone <repo-url>
   cd sebi-lodr-compliance-manager
   ```
2. Prepare environment variables:
   ```bash
   cp .env.example .env
   ```
3. Fill in the values in `.env` (especially `GROQ_API_KEY`).
4. Build and run the containers:
   ```bash
   docker-compose up --build
   ```

## Environment Variables (.env)

| Variable | Description | Example Value |
| :--- | :--- | :--- |
| POSTGRES_DB | Database name | sebi_db |
| POSTGRES_USER | Database username | admin |
| POSTGRES_PASSWORD | Database password | secret123 |
| DB_URL | JDBC connection string | jdbc:postgresql://postgres:5432/sebi_db |
| DB_USERNAME | DB username for backend | admin |
| DB_PASSWORD | DB password for backend | secret123 |
| REDIS_HOST | Redis host address | redis |
| REDIS_PORT | Redis port | 6379 |
| JWT_SECRET | Secret for JWT signing | a-very-long-and-secure-secret-key |
| JWT_EXPIRY_MS | Token validity in ms | 86400000 |
| GROQ_API_KEY | API Key for Groq AI | gsk_... |

## API Endpoints

| Method | Path | Auth Required | Description |
| :--- | :--- | :--- | :--- |
| POST | /api/auth/login | No | Authenticate user and get JWT |
| GET | /api/compliance | Yes | List paginated compliance items |
| POST | /api/compliance | Yes (ADMIN) | Create new compliance record |
| GET | /api/compliance/{id} | Yes | Get detailed record by ID |
| PUT | /api/compliance/{id} | Yes (ADMIN) | Update existing record |
| DELETE | /api/compliance/{id} | Yes (ADMIN) | Soft delete a record |
| GET | /api/compliance/stats | Yes | Get dashboard statistics |
| GET | /api/compliance/export | Yes | Download records as CSV |
| POST | /api/compliance/ai-analyze | Yes | Get AI insights for a record |

## Demo Credentials

- **Username**: `admin`
- **Password**: `Admin@123`

This is my first change