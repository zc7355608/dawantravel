# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Dawan Travel** — A Greater Bay Area (大湾区) tourism recommendation system. The core feature is a **hybrid collaborative filtering recommender** (User-CF + Item-CF) on top of a Spring Boot + MySQL + Redis backend, with a React 19 + Vite frontend.

The full functional / data-model / API spec lives in `README.md` at the repo root. **Read it before any non-trivial change** — it defines the 7-table schema, the `/api/...` REST surface, the recommendation strategy, and the stage-by-stage build order.

## Repository Layout

This is a **monorepo with two sibling git repos** (each has its own `.git/`). Do not treat them as submodules — they are independent projects that share this README as their product spec.

```
dawantravel/
├── README.md              # Product spec, DB schema, API surface, algorithm details
├── CLAUDE.md              # This file
├── dawantravel-end/       # Spring Boot backend (Java + MyBatis-Plus + MySQL + Redis)
└── dawantravel-front/     # React 19 + Vite + TS + Tailwind + shadcn/ui frontend
```

Both subdirectories are currently empty scaffolding (no `pom.xml`, no `package.json`, no source yet). All work in either one is a from-scratch build.

## Tech Stack

**Backend** (`dawantravel-end/`)
- Spring Boot 3.x, Java 17+
- MyBatis-Plus (ORM)
- MySQL 8.0 (7+1 tables — see README §四)
- Redis 7+ (recommendation result cache — see README §7.3 for key patterns)
- JWT for auth (BCrypt for passwords)
- Apache Commons Math for similarity calculations (Pearson / cosine / Jaccard)
- `@Scheduled` for nightly offline recompute (~02:00)

**Frontend** (`dawantravel-front/`)
- React 19 + TypeScript + Vite
- Tailwind CSS + shadcn/ui (Radix under the hood)
- TanStack Router (file-based) + TanStack Query (server state)
- Zustand (client state: user session, current city filter)
- ECharts (admin dashboard charts)
- Embla Carousel or Swiper (spot detail image carousel)

## Key Architectural Decisions

### Backend module shape
Follow standard Spring Boot layering under `src/main/java/com/dawantravel/...`:
- `controller/` — REST endpoints, thin
- `service/` — business logic; **recommender lives here** as a dedicated `RecommendService` (not scattered across controllers)
- `mapper/` — MyBatis-Plus mappers
- `entity/`, `dto/`, `vo/`, `common/`, `config/`, `exception/`, `security/`, `util/`
- `task/` — `@Scheduled` jobs (nightly recommender recompute)

### Recommendation pipeline (the core feature)
Per README §7 and §4.4:
1. **Build user-item rating matrix** from `user_rating` (treat favorites as implicit ≥4 score).
2. **User-CF**: Pearson correlation, K=10 neighbours, similarity threshold > 0.2.
3. **Item-CF**: Jaccard on `spot_tag` intersection/union.
4. **Hybrid merge**: weighted 6:4 (User-CF : Item-CF), dedupe, enforce diversity (≤3 per city/category).
5. **Cold start**: ratings < 3 → fall back to global hot list + same-city spots.
6. **Cache** results in Redis with the key patterns in README §7.3 (`rec:personal:{userId}`, `rec:hot`, `rec:similar:{spotId}`, etc.).
7. **Recompute offline nightly**, serve from Redis online.

Do not compute recommendations synchronously in the request path — read Redis, fall back to DB only on cache miss.

### Frontend routing & state
- TanStack Router file-based routes under `src/routes/`. Page list is in README §六 — match it exactly.
- **Server state** (lists, details, recommendations) → TanStack Query, keyed by URL + filters.
- **Client state** (auth user, selected city filter, theme) → Zustand stores under `src/stores/`.
- API layer should be a thin typed client under `src/api/` that injects the JWT from the auth store into every request.

### Auth flow
- Backend issues JWT on `/api/auth/login`, validates via a Spring filter on protected routes.
- Frontend stores token (Zustand + `localStorage`), sends as `Authorization: Bearer <token>`.
- Preseed admin account: `admin / admin123` (change in production — README §三 note).

## Common Commands

Both subprojects are not yet bootstrapped. When you scaffold them, the expected commands will be:

**Backend** (once `pom.xml` exists):
```bash
cd dawantravel-end
./mvnw spring-boot:run          # dev server
./mvnw test                     # all tests
./mvnw test -Dtest=ClassName    # single test class
./mvnw package                  # build jar
```

**Frontend** (once `package.json` exists):
```bash
cd dawantravel-front
npm install
npm run dev                     # Vite dev server
npm run build                   # production build
npm run lint                    # ESLint
npm run test                    # if Vitest is added
```

**Database**: MySQL 8.0 at the connection string in `application.yml`; preseed cities (11 大湾区 cities), tags, ~60–80 spots, and 3–5 test users with ratings. SQL seed scripts are not yet present — when added, place them under `dawantravel-end/src/main/resources/db/`.

**Redis**: required for the recommender cache. If it's not running, recommendation endpoints will degrade to direct DB computation.

## Conventions Specific To This Project

- **Package root for backend**: `com.dawantravel` (or close variant — match the Maven `groupId`).
- **API base path**: all routes prefixed `/api` (see README §五 for the full table).
- **Response envelope**: keep it consistent across endpoints (the README does not pin one — pick a `{code, message, data}` shape and apply it everywhere).
- **i18n**: product copy and field labels are Simplified Chinese; comments and code identifiers in English.
- **Diverse recommendations**: the recommender must enforce ≤3 spots per city and per category in any single response. This is a stated product requirement (R-17), not optional.
- **Recommendation similarity threshold > 0.2** — also a hard product rule (R-15). Do not lower it.
- **Two-collab split (6:4 User:Item) for the hybrid merge** (R-07). Make the weights constants in one place so they're easy to tune.

## Where To Start

Per README §九, the intended build order is: schema + auth backend → spot/city CRUD + ratings/favorites → frontend listing/detail/search → recommender → frontend recommendation UI + profile → admin → (optional) travel planner + polish. Follow that order; the recommender and its Redis cache are the most fragile piece, so land it before building the UI that depends on it.
