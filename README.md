# HRMS & Payroll SaaS Platform

Multi-tenant Human Resource Management & Payroll SaaS platform targeting Indian SMEs, startups, agencies, and enterprises.

## Stack
- **Frontend**: Angular 22 (standalone components, Signals, lazy-loaded routes)
- **Backend**: Java 17 + Spring Boot 3 (Modular Monolith, Spring Security, JPA, Flyway, Redis)
- **Database**: MySQL 8.4 (`tenant_id`-isolated shared schema)
- **Infrastructure**: Docker Compose, Nginx, Redis

## Structure
- `backend/` — Spring Boot REST API (`/api/v1`) & Flyway migrations (`V1__...`, `V2__...`)
- `frontend/` — Angular 22 SPA with Super Admin, Company Admin, and Employee Self-Service portals
- `docker/` — Nginx reverse proxy configuration
- `docker-compose.yml` — Full local container stack (MySQL, Redis, Backend, Frontend)

## Quick Start (Local)
1. Copy `.env.example` to `.env` and adjust credentials.
2. Start infrastructure & apps via Docker:
   ```bash
   docker compose up --build
   ```
3. Or run backend & frontend locally:
   - Backend: `cd backend && mvn spring-boot:run`
   - Frontend: `cd frontend && npm install && npm start`
