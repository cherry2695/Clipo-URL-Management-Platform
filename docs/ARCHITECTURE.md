# Clipo — System Architecture & Implementation Overview

## 1. Architectural Pattern
Clipo uses a **layered monolithic backend** (Java 21 + Spring Boot 3.3.5) paired with a **modular React 18 SPA** (Vite + Tailwind CSS + Recharts + Axios).

- **Presentation Layer (Frontend):** React Router v6, reusable UI primitives (`Button`, `Input`, `Modal`, `DataTable`, `ConfirmationDialog`, `ToastNotification`, `LoadingSkeleton`, `EmptyState`), and Axios API service modules with JWT bearer interceptors.
- **API Layer (`controller`):** Stateless REST controllers under `/api/v1/*` and a public `RedirectController` at `GET /{shortCode}`. Zero business logic inside controllers.
- **Business Logic Layer (`service`):** Encapsulates Base62 generation with collision retry, custom alias enforcement, Redis read-through caching, privacy-preserving click tracking, ZXing QR rendering, campaign/tag management, and JWT lifecycle management.
- **Persistence Layer (`repository`, `entity`, Flyway):** MySQL 8 schema managed by Flyway (`V1__init_schema.sql`, `V2__add_password_reset_tokens.sql`) and Spring Data JPA (`ddl-auto: validate`).

## 2. Database Schema & Relationships
- `users` (1) ──< (N) `urls`
- `users` (1) ──< (N) `campaigns`
- `users` (1) ──< (N) `tags`
- `campaigns` (1) ──< (N) `urls` (nullable FK with `ON DELETE SET NULL`)
- `urls` (M) ──< `url_tags` >── (N) `tags`
- `urls` (1) ──< (N) `click_events`
- `urls` (1) ──< (N) `qr_codes`
- `users` (1) ──< (N) `password_reset_tokens`

## 3. Documented Assumptions & Design Choices
1. **Case-Sensitive Short Codes in MySQL:** `urls.short_code` explicitly uses `utf8mb4_bin` collation so Base62 mixed-case codes (`aB92xK` vs `Ab92xk`) remain distinct.
2. **Privacy-First Visitor Analytics:** Raw IP addresses are never persisted. Unique visitor counts are estimated using a salted SHA-256 hash (`visitor_hash`). Country attribution reads trusted reverse-proxy headers (`CF-IPCountry`, `X-Country-Code`, etc.) and defaults to `Unknown` when absent instead of fabricating locations.
3. **Optional Redis Integration:** Redis caching (`app.redis.enabled`) is configurable (`false` by default for local setups without Redis, `true` in `docker-compose.yml`). Cache failures gracefully fall back to MySQL.
4. **Password Reset Flow:** `POST /api/v1/auth/forgot-password` generates a SHA-256-hashed single-use reset token (30-minute TTL). Without an SMTP server configured, the token is logged server-side for local development and never exposed in the HTTP response.
5. **QR Code Storage:** ZXing generates PNG images stored in `qr_codes.image_data` (`LONGBLOB`) and exposed both as Base64 data URLs for preview and `image/png` binary download streams.
