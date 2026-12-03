# Clipo — URL Shortener & Link Analytics Platform

Clipo is a full-stack SaaS URL management, QR code generation, campaign organization, and click analytics platform built with **React**, **Tailwind CSS**, **Recharts**, **Java 21**, **Spring Boot 3**, **Spring Security + JWT**, **MySQL**, **Flyway**, **ZXing**, and optional **Redis**.

## Project Structure

- `backend/` — Java 21 / Spring Boot 3.3.5 REST API, Flyway migrations, JUnit 5 & Mockito test suites
- `frontend/` — React 18 + Vite + Tailwind CSS + Recharts SPA
- `docs/` — Architecture notes (`ARCHITECTURE.md`) and REST API reference (`API.md`)
- `postman/` — Importable Postman collection (`Clipo_API_Collection.json`)
- `docker-compose.yml` — Full containerized stack (MySQL 8, Redis 7, Spring Boot backend, Nginx frontend)

## Prerequisites

- **Java 21** & **Maven 3.9+**
- **Node.js 20+** & **npm**
- **MySQL 8.0+** (or **Docker Desktop** to run the full stack)

## Quick Start with Docker

1. Copy the environment template:
   ```bash
   cp .env.example .env
   ```
2. Start all services:
   ```bash
   docker compose up --build -d
   ```
3. Access the application:
   - Frontend: `http://localhost:3000`
   - Backend API & Short Link Redirects: `http://localhost:8080`

## Local Development Setup

### 1. Database (MySQL)
Ensure MySQL 8 is running on `localhost:3306` and create the database/user (or let `createDatabaseIfNotExist=true` create `clipo_db` for a privileged user):
```sql
CREATE DATABASE IF NOT EXISTS clipo_db;
CREATE USER IF NOT EXISTS 'clipo_user'@'localhost' IDENTIFIED BY 'clipo_secret_password';
GRANT ALL PRIVILEGES ON clipo_db.* TO 'clipo_user'@'localhost';
FLUSH PRIVILEGES;
```
Flyway automatically applies `V1__init_schema.sql` and `V2__add_password_reset_tokens.sql` on backend startup.

### 2. Backend (Spring Boot)
```bash
cd backend
.\mvnw.cmd spring-boot:run
```
(Or `mvn spring-boot:run` if Maven is installed globally.)
Backend runs on `http://localhost:8080`.
To enable Redis caching locally, start Redis on `localhost:6379` and set `REDIS_ENABLED=true`.

### 3. Frontend (React + Vite)
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Frontend runs on `http://localhost:5173`.

## Running Tests & Builds

### Backend Unit & Integration Tests (H2 MySQL-mode)
```bash
cd backend
.\mvnw.cmd test
```

### Frontend Production Build & Lint
```bash
cd frontend
npm run lint
npm run build
```
