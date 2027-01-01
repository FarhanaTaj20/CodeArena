# CodeArena System Architecture

## Project Identity

- Project: CodeArena
- Tagline: Code. Compete. Grow.
- Architecture: Modular Monolith
- Database: PostgreSQL
- Frontend: React + JavaScript
- Backend: Python + FastAPI

## 1. Frontend

- React
- JavaScript ES6+
- Tailwind CSS
- React Router
- Axios
- Framer Motion
- Monaco Editor
- Lucide React
- Recharts

## 2. Backend

- Python
- FastAPI
- Pydantic
- SQLAlchemy
- Alembic
- REST APIs
- JWT authentication
- OAuth 2.0 / OpenID Connect

## 3. Database

PostgreSQL is the primary relational database.

All permanent application records are stored in PostgreSQL.

## 4. Background Processing

- Redis for caching and task brokering.
- Celery for asynchronous background jobs.
- Celery Beat for scheduled operations.

## 5. Code Execution

Code submissions are processed by isolated execution workers.

The API application must never execute untrusted user code directly.

Execution architecture:

Frontend → FastAPI → Redis Queue → Execution Worker → Isolated Sandbox → Evaluation → PostgreSQL.

## 6. Major Business Modules

- Authentication
- User Management
- User Profiles
- Problem Management
- Online Judge
- Submission Management
- Code Execution
- Contest Management
- Leaderboards
- CodeArena AI
- Developer Community
- Notifications
- Analytics
- Administration
- Audit Logging

## 7. Infrastructure

- Docker
- Docker Compose
- Nginx
- GitHub Actions
- Pytest
- React Testing Library

## 8. Security

- Argon2 password hashing
- Secure authentication sessions
- Refresh token rotation
- RBAC
- CSRF protection
- Rate limiting
- Input validation
- Isolated code execution
- Audit logging

## 9. Architecture Principles

- Modular monolith initially.
- Clear separation of business domains.
- PostgreSQL as the source of truth.
- No unnecessary microservices.
- No direct execution of untrusted code inside FastAPI.
- Background processing for expensive operations.
- Security-first development.
- Automated testing.
- Maintainable and scalable implementation.

## 10. Project Status

Current phase: Phase 1 — Foundation

Completed:
- Initial repository.
- Initial folder structure.
- Git initialization.
- System architecture planning.

Next:
- Database architecture and relationship design.
