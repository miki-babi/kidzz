# Lifeline Kids — Developer Guide

Practical handover for developers taking ownership of this codebase. For deep flow diagrams and the shading product spec, use the linked docs instead of duplicating them here.

---

## Table of contents

1. [Overview & mental model](#1-overview--mental-model)
2. [Stack & versions](#2-stack--versions)
3. [Day-one setup](#3-day-one-setup)
4. [Repository map](#4-repository-map)
5. [Auth, roles & middleware](#5-auth-roles--middleware)
6. [Domain & data model](#6-domain--data-model)
7. [How features are wired](#7-how-features-are-wired)
8. [Local-first mobile architecture](#8-local-first-mobile-architecture)
9. [Frontend conventions](#9-frontend-conventions)
10. [Testing, quality & CI](#10-testing-quality--ci)
11. [Ops & gotchas](#11-ops--gotchas)
12. [Common tasks cheat sheet](#12-common-tasks-cheat-sheet)
13. [Documentation index](#13-documentation-index)

---



## 1. Overview & mental model

**Lifeline Kids** is an adaptive skill-practice app for children (speech / learning support). After auth and an onboarding wizard, kids play catalog games; the server adjusts skill scores and rebuilds a ranked recommendation queue. The same account also opens a parent progress surface. Admins manage content in Filament and can author shading games in a Konva builder.

**Important:** there is no separate kid vs parent account type. One authenticated `User` uses both the play surface and parent reporting.

### Surfaces


| Surface                    | Who                           | Entry                           |
| -------------------------- | ----------------------------- | ------------------------------- |
| Inertia app (kid + parent) | End users                     | `/`, `/dashboard`, `/parents`   |
| Filament admin             | `is_admin` users              | `/admin`                        |
| Shading game builder       | Admins (`GamePolicy::manage`) | `/games/{game}/shading-builder` |




### High-level flow

```mermaid
flowchart TD
    Landing["/"] --> Auth[Fortify or Google OAuth]
    Auth --> Verify[Email verification]
    Verify --> OnboardGate{user.onboarded?}
    OnboardGate -->|No| Onboarding["/onboarding"]
    Onboarding --> Dashboard["/dashboard"]
    OnboardGate -->|Yes| Dashboard
    Dashboard --> Play["/games/{routePath}"]
    Play --> Result["POST /games/{game}/result"]
    Result --> Skills[Skill awards or regressions]
    Skills --> Queue[Rebuild user_game_queues]
    Dashboard --> Parents["/parents"]
    Dashboard --> Admin["/admin Filament"]
```



Full kid / parent / admin / scoring diagrams: [FLOW-DIAGRAMS.md](./FLOW-DIAGRAMS.md).

---



## 2. Stack & versions


| Layer    | Technology                                                     |
| -------- | -------------------------------------------------------------- |
| Backend  | PHP 8.4, Laravel 13, Fortify, Socialite, Wayfinder, Filament 5 |
| Frontend | Inertia React 3, React 19, Tailwind CSS 4, Vite                |
| Games    | Konva / react-konva (shading), dnd-kit, GSAP, Zustand          |
| i18n     | i18next (`en`, Amharic `am`)                                   |
| Quality  | PHPUnit 12, Larastan / PHPStan, Pint, ESLint, Prettier, Vitest |


Local development in this workspace is **Herd-oriented** (`boost.json` has `"sail": false`). Sail is available as a Composer require-dev package if you prefer Docker, but it is not the default path here.

`.env.example` defaults to **SQLite**. This project may also run on **MySQL** (Herd); set `DB_`* accordingly.

---



## 3. Day-one setup



### Prerequisites

- PHP 8.3+ (8.4 recommended), Composer, Node.js / npm
- Laravel Herd (or use `composer dev` which runs `artisan serve` + Vite + queue + Pail)



### Bootstrap

```bash
composer setup
# installs deps, copies .env if missing, key:generate, migrate, npm install, npm run build
```

Or manually:

```bash
composer install
cp .env.example .env   # Windows: copy .env.example .env
php artisan key:generate
php artisan migrate
npm install
npm run build
```



### Environment highlights

From `[.env.example](../.env.example)`:


| Variable                                                          | Purpose                                                      |
| ----------------------------------------------------------------- | ------------------------------------------------------------ |
| `DB_CONNECTION` / `DB_*`                                          | Default `sqlite`; switch to MySQL as needed                  |
| `SESSION_DRIVER`, `QUEUE_CONNECTION`, `CACHE_STORE`               | Default `database`                                           |
| `MAIL_MAILER`                                                     | Default `log` (verification emails appear in `storage/logs`) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` | Google OAuth (optional for local password login)             |
| `APP_URL`                                                         | Must match your Herd / serve URL for OAuth redirects         |
| `VITE_APP_NAME`                                                   | Exposed to the frontend                                      |




### Seed demo data

`DatabaseSeeder` calls `FullAppSeeder`, which seeds skills, games, onboarding questions, admin, shading demo, and demo parent users.

```bash
php artisan db:seed
# or: php artisan migrate:fresh --seed
```

**Seeded accounts** (local only):


| Email                        | Password   | Notes                                            |
| ---------------------------- | ---------- | ------------------------------------------------ |
| `admin@mail.com`             | `12345678` | `is_admin` — Filament `/admin` + shading builder |
| `parent.premium@example.com` | `password` | Onboarded, premium tracking, sample play history |
| `parent.free@example.com`    | `password` | Not onboarded; free plan tracking                |
| `test@example.com`           | `password` | Not onboarded                                    |




### Run the app

**Herd:** point the site at this directory and open the Herd URL. Still run Vite for HMR:

```bash
npm run dev
```

**Without Herd:**

```bash
composer dev
# concurrently: artisan serve, queue:listen, pail, vite
```

Queue workers matter for queued jobs; the scheduler command for stale shading attempts runs hourly when the scheduler is active (`routes/console.php`).

### Key URLs


| Path                            | Purpose                                     |
| ------------------------------- | ------------------------------------------- |
| `/`                             | Landing                                     |
| `/login`, `/register`           | Fortify auth (Inertia pages)                |
| `/onboarding`                   | Post-verify wizard (`EnsureOnboarded` gate) |
| `/dashboard`                    | Kid home / recommended games                |
| `/games`, `/games/{routePath}`  | Catalog and play                            |
| `/games/results`                | Session history                             |
| `/parents`, `/parents/controls` | Parent progress + parental controls         |
| `/pay`                          | Demo payment flow                           |
| `/admin`                        | Filament panel                              |
| `/settings/profile`             | Profile / security / appearance             |


---



## 4. Repository map


| Path                   | Purpose                                                             |
| ---------------------- | ------------------------------------------------------------------- |
| `app/Actions`          | Fortify / domain actions (+ `Actions/Sync` event appliers)          |
| `app/Enums`            | Game engines, statuses, queue, shading attempt state, etc.          |
| `app/Filament`         | Admin resources (Games, Skills, Scores, OnboardingQuestions)        |
| `app/Http/Controllers` | Web + shading builder/attempt controllers                           |
| `app/Http/Middleware`  | e.g. `EnsureOnboarded`                                              |
| `app/Models`           | Eloquent models                                                     |
| `app/Policies`         | e.g. `GamePolicy` (admin manage/publish)                            |
| `app/Providers`        | App, Fortify, Filament `AdminPanelProvider`                         |
| `app/Services`         | Core domain logic (see below)                                       |
| `app/Support`          | Presenters / helpers (e.g. shading config)                          |
| `bootstrap/`           | App bootstrap; registers web routes + Inertia middleware            |
| `database/`            | Migrations, factories, seeders                                      |
| `docs/`                | Product and handover docs                                           |
| `resources/js/`        | Inertia React app                                                   |
| `routes/web.php`       | Main app routes                                                     |
| `routes/settings.php`  | Profile / security / appearance                                     |
| `routes/console.php`   | Schedule + artisan closures                                         |
| `tests/`               | PHPUnit Feature + Unit                                              |
| `.cursor/skills/`      | Agent skills (Fortify, Inertia React, Laravel, Tailwind, Wayfinder) |
| `AGENTS.md`            | Laravel Boost coding guidelines for AI agents                       |




### Domain services (`app/Services/`)


| Service                            | Role                                                |
| ---------------------------------- | --------------------------------------------------- |
| `OnboardingScoreCalculator`        | Baseline skill scores from onboarding answers       |
| `SkillScoreService`                | Awards / regressions, history, sync from onboarding |
| `GameRecommendationEngine`         | Rank eligible games for a user (web + legacy mobile — the Flutter app ranks on-device) |
| `UserGameQueueService`             | Persist / rebuild / complete queue rows (web + legacy mobile) |
| `PlayerProgressService`            | Parent progress aggregates                          |
| `ParentalControlService`           | Schedule windows + daily limits                     |
| `ShadingMaskInspector`             | Mask / coverage inspection                          |
| `ShadingDifficultyCalculator`      | Difficulty from region masks                        |
| `ShadingPerformanceProfileService` | Shading performance profiling                       |




### Frontend map (`resources/js/`)


| Area                                | Contents                                                                                                 |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `pages/`                            | Inertia pages: landing, auth, onboarding, dashboard, games, parents, payments, settings, shading builder |
| `layouts/`                          | Landing, kid, dashboard, auth, settings layouts                                                          |
| `components/game/`                  | Shells (matching / emotions / tracing), concrete games, shading runtime, rewards                         |
| `components/game-builder/`          | Shading builder UI                                                                                       |
| `components/ui/`                    | Shared Radix / shadcn-style primitives                                                                   |
| `actions/`, `routes/`               | **Wayfinder-generated** typed clients — do not hand-edit                                                 |
| `locales/`, `i18n.js`               | English + Amharic                                                                                        |
| `hooks/`, `lib/`, `types/`, `data/` | Shared frontend utilities                                                                                |


---



## 5. Auth, roles & middleware



### Authentication

- **Laravel Fortify** — registration, login, password reset, email verification, 2FA (confirm + password), passkeys
- Home after login: `/dashboard` (`config/fortify.php`)
- Inertia auth pages: `resources/js/pages/auth/`
- **Google OAuth** — `GoogleAuthController` via `auth/google/redirect` and `callback` (Socialite)
- **Mobile Google login** — `POST /api/auth/google` with `{ id_token, device_name? }`; verifies the ID token against `GOOGLE_CLIENT_ID`, reuses `AuthenticateGoogleUser`, returns Sanctum token via `AuthTokenResource` (same shape as password login)
- **Guest provisioning** — `POST /api/auth/guest` with `{ device_id, device_name? }`; creates (or reuses, idempotent on `device_id`) a guest `User` with a placeholder email (`guest-{uuid}@guest.local`), no password, `is_guest = true`. Re-provisioning after the guest links an account returns the linked user — identity never forks
- **Account linking** — `POST /api/auth/link` (authenticated guest) with `mode=register` (`name`, `email`, `password`) or `mode=google` (`id_token`); converts the guest row in place — same `users.id`, all synced history preserved. `409` with `merge_required` when the email/Google identity already belongs to another account (the client then offers plain sign-in; device progress merges through the sync outbox)

Settings (profile, password, 2FA, appearance): `routes/settings.php`.

### Authorization

- No Spatie roles/permissions package
- Boolean `users.is_admin`:
  - `User::canAccessPanel()` gates Filament `/admin`
  - `GamePolicy` gates shading builder manage / publish
- `EnsureOnboarded` middleware: authenticated + verified users without `onboarded` are redirected to `/onboarding` for protected app routes

---



## 6. Domain & data model



### Score terminology


| Concept         | Table / model                             | Purpose                                                              |
| --------------- | ----------------------------------------- | -------------------------------------------------------------------- |
| **Game score**  | `game_scores`                             | Best session result (0–100) per user/game                            |
| **Skill score** | `scores`                                  | Cumulative skill points — drives recommendations and parent progress |
| **Queue**       | `user_game_queues`                        | Ranked pending recommended games                                     |
| **History**     | `game_histories`, `skill_score_histories` | Per-session / skill-event audit                                      |


Details and diagrams: [FLOW-DIAGRAMS.md](./FLOW-DIAGRAMS.md).

### Core models


| Model                                                                                            | Represents                                                          |
| ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------- |
| `User`                                                                                           | Account; `onboarded`, `is_admin`, Google ID, 2FA / passkeys         |
| `UserProfile`                                                                                    | Child profile from onboarding                                       |
| `Diagnosis`                                                                                      | Linked diagnoses                                                    |
| `Skill`                                                                                          | Skill taxonomy                                                      |
| `Score`                                                                                          | Cumulative skill points per user/skill                              |
| `SkillScoreHistory`                                                                              | Skill score event audit                                             |
| `OnboardingQuestion` / `OnboardingQuestionChoice` / `OnboardingChoiceScore` / `OnboardingAnswer` | Wizard content + answers                                            |
| `Game`                                                                                           | Catalog entry; `engine`, `routePath`, awards / regressions, configs |
| `GameVersion`                                                                                    | Draft / published shading content                                   |
| `GameRegion`                                                                                     | Shading region + mask for a version                                 |
| `GameAttempt` / `GameAttemptCheck` / `RegionResult`                                              | Shading play session + checks                                       |
| `GameScore`                                                                                      | Best performance (0–100) per user/game                              |
| `GameHistory`                                                                                    | Per-session play history                                            |
| `UserGameQueue`                                                                                  | Recommended pending games                                           |
| `ParentalControl`                                                                                | Schedule + daily time limit                                         |
| `PaymentTracking`                                                                                | Demo premium / plan tracking                                        |




### Enums (`app/Enums/`)


| Enum                     | Use                                        |
| ------------------------ | ------------------------------------------ |
| `GameEngine`             | `react`, `matching`, `emotions`, `shading`, `tracing` |
| `GameStatus`             | Catalog / recommendation active filter     |
| `GameLevel`              | Difficulty label                           |
| `GameVersionState`       | Shading draft vs published                 |
| `GameAttemptStatus`      | Shading attempt lifecycle                  |
| `GameQueueStatus`        | Queue row state (e.g. pending)             |
| `SkillScoreEventType`    | Skill history event kinds                  |
| `OnboardingQuestionType` | Question UI types                          |


Shading DB / builder design: [drawing.md](./drawing.md).

---



## 7. How features are wired



### Routes

- Main app: `[routes/web.php](../routes/web.php)`
- Settings: `[routes/settings.php](../routes/settings.php)`
- Filament: `[app/Providers/Filament/AdminPanelProvider.php](../app/Providers/Filament/AdminPanelProvider.php)` at path `admin`
- Schedule: `[routes/console.php](../routes/console.php)` — hourly `games:abandon-stale-shading-attempts`



### Game play & engines

1. Admin (or seeder) creates a `Game` with `engine` + `routePath`.
2. Kid opens `GET /games/{game}` (`Game` uses `routePath` as route key) → `GameController@show` → `games/show.tsx`.
3. Frontend resolution (`resources/js/pages/games/show.tsx`):
  - `engine === matching|emotions|shading` → dynamic shell components
  - else if `engine === tracing` → `DynamicTracingGame` (published version from tracing builder)
  - else `GAME_COMPONENTS[routePath]` (`cause-effect`)
  - missing registration → **"Game Not Found"**

Concrete React games live under `resources/js/components/game/games/`.

### Result pipeline

`POST /games/{game}/result` → `GameController@storeResult` (transaction roughly):

1. Adjust / upsert `game_scores` + `game_histories`
2. `SkillScoreService` awards / regressions → `scores` + `skill_score_histories`
3. `UserGameQueueService::markCompleted` + `generateQueue` (via `GameRecommendationEngine`)



### Onboarding

- Questions managed in Filament; choices can map to skill baselines via `OnboardingChoiceScore`
- `POST /onboarding` writes answers, profile, diagnoses, baseline scores, initial queue, sets `onboarded = true`



### Parent & payments

- `/parents` — progress via `ParentsController` + `PlayerProgressService` (some UI widgets still use demo data; see limitations)
- `/parents/controls` — parental schedule / daily limits
- `/pay`, `/payment-trackings` — **demo** payment / plan tracking (catalog is not hard-locked by free tier)



### Shading (builder + runtime)

Three logical pieces: **Builder** (admin Konva editor), **Runtime** (kid shades regions), **Validation** (mask coverage / color checks). Spec, DB shape, and MVP phases: [drawing.md](./drawing.md).

Key backend: `ShadingBuilderController`, artwork / draft / publish controllers, `ShadingAttemptController`, mask/difficulty services.

### Filament admin

Resources under `app/Filament/Resources/`:

- Games (engine config, matching/emotions payloads, link to shading builder)
- Skills
- Scores (manual edits bypass skill history audit — see limitations)
- Onboarding questions

---



## 8. Local-first mobile architecture

The Flutter app (`kidz_app`, separate repo) is **local-first**: children play as guests with no account, and scoring / recommendations / queues / parental controls all compute on-device in SQLite. The server's role for mobile is **content distribution + sync backup** — the same domain logic is ported to Dart engines and runs offline. Web play is unchanged and fully server-side.

### Mental model

```mermaid
flowchart LR
    subgraph Device
        Engines[Dart engines<br/>scoring / queue / controls]
        SQLite[(SQLite<br/>progress + catalog cache<br/>+ event ledger)]
        SyncEngine[SyncEngine<br/>outbox flush / state pull]
    end
    subgraph Server
        CatalogAPI["GET /api/sync/catalog"]
        EventsAPI["POST /api/sync/events"]
        StateAPI["GET /api/sync/state"]
        Apply[ApplySyncEvent<br/>idempotent appliers]
    end
    Engines --> SQLite
    SQLite --> SyncEngine
    SyncEngine -->|push outbox events| EventsAPI
    EventsAPI --> Apply
    SyncEngine -->|content diff by version| CatalogAPI
    SyncEngine -->|foreign events + controls| StateAPI
```

- **Events are the only truth.** Every gameplay mutation (game result, onboarding completion, shading result, controls update) is a ledger row with a stable `client_event_id` (UUID). Device applies locally first; the outbox flushes when online. Replays are free — both sides dedupe on `client_event_id` (`synced_events` table).
- **IDs never cross the wire as identity.** Events reference games by `routePath`, onboarding by `profile_key`/choice value, skills by server id resolved from the synced catalog. The server resolves them at ingest (`ApplySyncEvent`).
- **The device is authoritative for play data.** `/api/sync/state` streams back foreign-originated events (web play, second device) which the device applies locally too — convergence is event-sourced on both sides. Drift (server projection vs local fold) is logged in diagnostics, not auto-repaired.

### Sync endpoints (none are onboarding-gated)

| Endpoint | Purpose |
| -------- | ------- |
| `GET /api/sync/catalog?since_version=` | Full content bundle: games with scoring config (`target_skills`, `skill_awards`, `skill_regressions`, penalties), skills, `onboarding_map` (question/choice ids + per-choice skill weights keyed by `profile_key`/`value`), audio config. `unchanged: true` when `content_versions` row hasn't moved |
| `POST /api/sync/events` | Batch outbox ingest (max 200). Per-event ack: `applied` / `duplicate` / `error`. Types: `game_result`, `onboarding_completed`, `shading_result`, `controls_updated` |
| `GET /api/sync/state?since_event_id=` | Paged foreign events since cursor, `parental_controls` payload (with `updated_at` + `exists` for the conflict rule), server-projected `skill_scores` (drift comparison), `has_active_premium` |

Content versioning: Eloquent observers on catalog-relevant models bump a singleton `content_versions` row; the catalog endpoint diffs on it.

### Conflict & convergence rules

- **Parental controls**: server copy wins only when the account is linked (non-guest) *and* `updated_at` is newer than the local write — controls can be edited from web. Guests are device-authoritative. Device writes carry `controls_updated` events upstream.
- **Game scores / skill scores**: last-write-wins per event ordering; both sides fold the same event stream so they converge exactly after a full flush+pull.
- **Onboarding**: the client resolves server question/choice ids from `onboarding_map` and includes the legacy `answers` shape in the event payload, so server-side `CompleteOnboarding` runs unchanged at ingest. `affects_scoring = false` questions (age/gender/name/sensory) carry no skill weights — local and server scoring converge exactly.

### Offline gameplay coverage

- **Fully offline**: matching, emotions, tracing, cause-effect, story — results record locally with final scores. Shading too: validation is client-side (rasterized strokes vs masks); passed checks complete the session locally with coverage/accuracy metrics.
- **Online-only**: speech/voice-verification games — inherently server-side (voice verify endpoint). The engine gates at launch with a reactive connectivity message.
- **First launch**: requires connectivity once for the initial catalog sync (friendly gate screen); every later launch works offline.

### What the server still computes for mobile clients

`user_game_queues` / `GameRecommendationEngine` / the `Recommended` stamp on `GET /api/games` are **web + legacy-mobile only** — pre-local-first app builds still consume them, and web play writes server-side events directly. New mobile never calls `/api/games`; it reads `/api/sync/catalog` exclusively and ranks on-device. Keep those paths working; don't invest in them for mobile.

### Known limitations (accepted, v1)

- **Single-primary-device usage**: cross-device event ordering is approximate (device clocks), and a second device can't merge-link an existing account — `409 merge_required` directs the parent to plain sign-in, after which the device outbox flushes into the account anyway.
- **Cross-device onboarding clobbering**: if account onboarding completed elsewhere *after* this device's local onboarding, this device's older `onboarding_completed` event still rewrites answers at ingest (server `CompleteOnboarding` replaces wholesale). Rare in the single-device pattern.
- **Uninstall before linking loses data.** The guest token and device id both live in secure storage, so a reinstall generates a fresh identity and cannot reattach to the orphaned server-side guest backup. Mitigation is the Settings backup upsell (link early).
- **Audio narration** streams through the audio engine and is not prefetched; images are warmed into the cache on catalog sync. Sound effects are bundled assets.

---

## 9. Frontend conventions

- Pages: `resources/js/pages` rendered via `Inertia::render()`
- Prefer **Wayfinder** imports from `@/actions/` (controllers) and `@/routes/` (named routes) — avoid hardcoded URLs
- Styling: Tailwind CSS v4; reuse `components/ui` before inventing new primitives
- Layouts: pick the existing kid / dashboard / landing / settings layout that matches the surface
- i18n: `i18next` with `resources/js/locales/`
- After adding PHP routes/controllers, regenerate Wayfinder as your Vite plugin / build already does in this project
- If the UI does not reflect frontend changes, run `npm run dev` or `npm run build`

Agent conventions for this stack: [AGENTS.md](../AGENTS.md) and skills under `.cursor/skills/`.

---



## 10. Testing, quality & CI



### Backend

```bash
php artisan test --compact
php artisan test --compact --filter=SomeTest
php artisan test --compact tests/Feature/ExampleTest.php
composer test          # pint --test + phpstan + artisan test
composer types:check   # phpstan analyse
composer lint          # pint fix
```

Feature coverage includes auth, onboarding, games/scoring, parents, payments, Filament resources, shading builder/publish, seeders. Unit: recommendation engine, onboarding score calculator.

### Frontend

```bash
npm run test:unit
npm run test:browser   # Vitest + Playwright browser config
npm run lint:check
npm run format:check
npm run types:check
```



### Full local gate (mirrors CI intent)

```bash
composer ci:check
```



### CI

- `[.github/workflows/tests.yml](../.github/workflows/tests.yml)` — PHP matrix, npm build, phpstan, `artisan test`
- `[.github/workflows/lint.yml](../.github/workflows/lint.yml)` — Pint + Prettier + ESLint
- Dependabot: `.github/dependabot.yml`

PHP style: run `vendor/bin/pint --dirty` (or `composer lint`) before finishing PHP changes.

---



## 11. Ops & gotchas


| Topic          | Detail                                                                                                               |
| -------------- | -------------------------------------------------------------------------------------------------------------------- |
| Scheduler      | `games:abandon-stale-shading-attempts` hourly (`routes/console.php`) — needs `schedule:work` / cron in non-Herd prod |
| Vite manifest  | `Unable to locate file in Vite manifest` → `npm run build` or `npm run dev`                                          |
| Utility routes | `GET /clear` and `GET /storage` in `web.php` are ops conveniences — **do not expose carelessly in production**       |
| Logs           | `storage/logs/laravel.log`; mail with `MAIL_MAILER=log` also lands in logs                                           |
| Laravel Boost  | MCP tools (`search-docs`, `database-schema`, etc.) available for agent-assisted work                                 |
| Deploy         | No in-repo host-specific runbook; Laravel Cloud is a viable Laravel deploy option                                    |




### Known product limitations

Summarized from [FLOW-DIAGRAMS.md § Assumptions & Limitations](./FLOW-DIAGRAMS.md):

1. Single user model (shared kid/parent session)
2. Two score systems (game % vs skill totals) — do not conflate them
3. Full ranked pending queue rebuilt after sessions
4. Production games typically send binary win score (`100`)
5. No free-tier lock on catalog (demo paywall still exists)
6. `GameStatus::Active` filters recommendations, not necessarily the full catalog UI
7. Admin `routePath` / engine must match a registered React path or engine shell
8. Parents page mixes server data with some hardcoded demo widgets
9. Manual Filament score edits skip `skill_score_histories`
10. Client XP in localStorage is cosmetic only

---



## 12. Common tasks cheat sheet



### Run locally (Herd)

```bash
composer install && npm install
php artisan migrate --seed
npm run dev
# open Herd site URL → login as admin@mail.com / 12345678 for /admin
```



### Seed only admin

```bash
php artisan db:seed --class=AdminUserSeeder
```



### Add a dynamic matching / emotions game

1. Create/edit via Filament Games (`engine` = matching or emotions, configure payload)
2. Ensure `GameStatus` allows it into recommendations if desired
3. Play via `/games/{routePath}` — no new React file required for dynamic engines



### Add a bespoke React game (`engine` = react)

1. Add component under `resources/js/components/game/games/`
2. Register `routePath` in `GAME_COMPONENTS` in `resources/js/pages/games/show.tsx`
3. Create Filament/seeder `Game` with matching `routePath` and skill awards/regressions
4. Cover with a Feature test hitting show + result if scoring should change



### Change scoring / recommendations

- Awards/regressions on `Game` + `SkillScoreService`
- Ranking: `GameRecommendationEngine`
- Queue persistence: `UserGameQueueService`
- Run related tests under `tests/Feature` / `tests/Unit/GameRecommendationEngineTest.php`



### Work on Filament admin

- Resources: `app/Filament/Resources/*`
- Access: seeded admin or set `users.is_admin = true`
- Panel config: `AdminPanelProvider`



### Work on shading builder / runtime

1. Read [drawing.md](./drawing.md)
2. Builder UI: `resources/js/pages/game-builder/shading/edit.tsx` + `components/game-builder/`
3. Runtime: `components/game/shading/`
4. Backend: `app/Http/Controllers/Shading/*`, shading services
5. Seed demo: `ShadingDemoSeeder` (via `FullAppSeeder`)



### Run the smallest useful test set

```bash
php artisan test --compact --filter=Onboarding
php artisan test --compact --filter=Shading
php artisan test --compact tests/Unit/GameRecommendationEngineTest.php
```

---



## 13. Documentation index


| Doc                                              | Audience                 | Contents                                                     |
| ------------------------------------------------ | ------------------------ | ------------------------------------------------------------ |
| [README.md](../README.md)                        | Everyone                 | Quick start + links here                                     |
| [DEVELOPER-HANDOVER.md](./DEVELOPER-HANDOVER.md) | Developers               | This guide                                                   |
| [FLOW-DIAGRAMS.md](./FLOW-DIAGRAMS.md)           | Developers               | Kid / parent / admin / scoring flows (code-backed)           |
| [drawing.md](./drawing.md)                       | Developers               | Shading builder, masks, validation, DB design                |
| [AGENTS.md](../AGENTS.md)                        | AI agents / contributors | Laravel Boost conventions, package versions, test/Pint rules |


---

*Handover doc generated from the current codebase. Prefer updating this file when architecture or day-one setup changes; keep deep specs in FLOW-DIAGRAMS and drawing.md.*