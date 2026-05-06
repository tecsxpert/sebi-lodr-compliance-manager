# Fresh Machine Setup and Verification Guide (JD2)

This document provides step-by-step instructions to set up the **Tool-117 SEBI LODR Compliance Manager** project on a brand new machine.

## 1. Prerequisites
Ensure the following are installed on your system:
- **Java 17 JDK** (e.g., Amazon Corretto, Eclipse Temurin)
- **Node.js 18+** (LTS recommended)
- **Python 3.11+**
- **Docker Desktop** (Ensure it is running)
- **Git**

## 2. Clone the Repository
Open your terminal and run:
```bash
git clone <your-repository-url>
cd sebi-lodr-compliance-manager
```

## 3. Environment Setup
Create a `.env` file from the provided example:
```bash
cp .env.example .env
```
Open `.env` and ensure the following variables are defined:
- `POSTGRES_DB`: e.g., `sebi_db`
- `POSTGRES_USER`: e.g., `admin`
- `POSTGRES_PASSWORD`: e.g., `secret123`
- `DB_URL`: `jdbc:postgresql://postgres:5432/sebi_db`
- `DB_USERNAME`: (Same as `POSTGRES_USER`)
- `DB_PASSWORD`: (Same as `POSTGRES_PASSWORD`)
- `REDIS_HOST`: `redis`
- `REDIS_PORT`: `6379`
- `JWT_SECRET`: (A long random string)
- `JWT_EXPIRY_MS`: `86400000`
- `GROQ_API_KEY`: (Your valid Groq API key)

## 4. Launch the Application
Run the full stack using Docker Compose:
```bash
docker-compose up --build
```
Wait for all containers (`postgres`, `redis`, `backend`, `ai-service`, `frontend`) to reach a "healthy" or "running" state.

## 5. Verify Service Health
Check each service individually:
- **Backend API**: Navigate to `http://localhost:8080/swagger-ui.html`. You should see the Swagger UI documentation.
- **AI Service**: Navigate to `http://localhost:5000/health`. It should return `{"status": "healthy"}`.
- **Frontend App**: Navigate to `http://localhost`. The login page should appear.
- **PostgreSQL**: Access the container and verify data:
  ```bash
  docker exec -it sebi-postgres psql -U admin -d sebi_db -c "SELECT count(*) FROM compliance_items;"
  ```
  *Result should be 30.*
- **Redis**: Verify it is responding:
  ```bash
  docker exec -it sebi-redis redis-cli ping
  ```
  *Result should be PONG.*

## 6. Smoke Test
Perform these actions to confirm basic functionality:
1. **Login**: Use username `admin` and password `Admin@123`.
2. **Create Record**: Go to "Compliance Registry" -> "Add New". Fill the form and save.
3. **AI Analysis**: Open the details page of the newly created item and click "Generate AI Report". Verify insights appear.

## 7. Troubleshooting
- **Port Conflicts**: If 8080, 80, or 5432 are in use, stop existing services or change mappings in `docker-compose.yml`.
- **.env Missing**: If services fail to start due to missing vars, double-check the `.env` file existence and values.
- **Docker Not Running**: Ensure Docker Desktop is active and "Expose daemon on tcp://localhost:2375" is checked if on Windows.
- **Groq Key Invalid**: If AI Analysis fails, check logs for `ai-service` (`docker logs sebi-ai-service`) for 401 errors.
