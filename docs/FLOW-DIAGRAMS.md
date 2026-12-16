# Role and Scoring Flow Diagrams

Code-backed flow maps for **Kids**, **Parents**, **Admin**, and **Scoring/Recommendation**.

> **Note:** There is no separate kid/parent account type. One authenticated `User` uses both the play surface and parent reporting.

---

## Terminology

| Concept | Table / Model | Purpose |
|---------|---------------|---------|
| **Game score** | `game_scores.score` | Best session result (0–100) per user/game |
| **Skill score** | `scores.score` | Cumulative skill points — drives recommendations and parent progress |
| **Queue** | `user_game_queues` | All eligible pending recommended games per user, ordered by rank |
| **History** | `game_histories` + `skill_score_histories` | Per-session audit trail |

---

## 1. Kid Flow

Primary path: auth → onboarding → catalog → game session → result → queue refresh.

```mermaid
flowchart TD
    Start[Landing /] --> AuthCheck{Authenticated?}
    AuthCheck -->|No| Auth[Fortify login/register or Google OAuth]
    Auth --> AuthCheck
    AuthCheck -->|Yes| Verified{Email verified?}
    Verified -->|No| VerifyEmail[Verify email]
    VerifyEmail --> OnboardGate
    Verified -->|Yes| OnboardGate{user.onboarded?}

    OnboardGate -->|No| Onboarding["GET /onboarding\nOnboardingController@show"]
    Onboarding --> OnboardingUI["onboarding.tsx\nWelcome → Steps → Complete"]
    OnboardingUI --> OnboardingPost["POST /onboarding\nOnboardingController@store"]
    OnboardingPost --> OnboardingWrites["Write: answers, profile, diagnoses\nscores baseline, skill_score_histories\nuser_game_queues, onboarded=true"]
    OnboardingWrites --> Dashboard

    OnboardGate -->|Yes| Dashboard["GET /dashboard\nDashboardController@index"]
    Dashboard --> CatalogChoice{Browse games?}
    CatalogChoice -->|Dashboard| GameGrid["dashboard.tsx\nGameCard grid"]
    CatalogChoice -->|Full catalog| GamesPage["GET /games\nGameController@index → games.tsx"]

    GameGrid --> LockCheck{Game locked?}
    GamesPage --> LockCheck
    LockCheck -->|Yes, no premium| PayModal["Pay modal → GET /pay\nDemoPaymentController"]
    PayModal --> PayPost["POST /pay → payment_trackings"]
    PayPost --> GamesPage
    LockCheck -->|No or premium| GameShow["GET /games/{routePath}\nGameController@show → games/show.tsx"]

    GameShow --> GamePlay["GamePlayProvider + Matching / Emotions / Tracing shells"]
    GamePlay --> HintPath{Hint opened?}
    HintPath -->|Yes| HintPost["POST /games/{game}/hint-used\nmarkHintUsed → game_scores.hint_used"]
    HintPath -->|No| PlayLoop
    HintPost --> PlayLoop[Play loop: misses, retries]

    PlayLoop --> Win{Game won?}
    Win -->|No, wrong answer| RetryTrack["registerRetry / registerMiss\n3 misses → auto-hint"]
    RetryTrack --> PlayLoop
    Win -->|Yes| ResultPost["POST /games/{game}/result\nscore, duration, hint_count, retry_count"]
    ResultPost --> ServerPipeline["storeResult transaction\nAdjust score → game_scores, game_histories\nSkill awards/regressions → scores\nmarkCompleted + generateQueue"]
    ServerPipeline --> RewardUI["RewardOverlay on game page\nInertia::back"]
    RewardUI --> ExitChoice{Exit?}
    ExitChoice -->|Close| Dashboard
    ExitChoice -->|Try again banner| GameShow

    Dashboard --> NavHub["AppDashboardLayout nav"]
    NavHub --> ParentsLink["/parents - parent view"]
    NavHub --> ResultsLink["/games/results - session history"]
```

### Key branches

- **Onboarding gate:** `EnsureOnboarded` middleware redirects to `/onboarding` if `!user.onboarded`
- **Paywall:** Demo payment still exists; catalog games are not locked by a free-tier limit
- **Recommended games:** All pending rows from `user_game_queues`, rebuilt via `UserGameQueueService::generateQueue`
- **Client-only (not server):** `localStorage` XP in `store.ts`; failed-game banner in `game-session.ts`

### Key files

| Step | File |
|------|------|
| Routes | `routes/web.php` |
| Onboarding gate | `app/Http/Middleware/EnsureOnboarded.php` |
| Onboarding | `app/Http/Controllers/OnboardingController.php` |
| Dashboard / catalog | `app/Http/Controllers/DashboardController.php`, `app/Http/Controllers/Controller.php` |
| Game play | `app/Http/Controllers/GameController.php` |
| Kid UI | `resources/js/pages/dashboard.tsx`, `games.tsx`, `games/show.tsx` |
| Hints / retries | `resources/js/hooks/use-game-hint.ts`, matching / emotions / tracing game shells |

---

## 2. Parent Flow

Parent views share the same auth/onboarding gate; reporting is read-only from server progress data.

```mermaid
flowchart TD
    Start[Authenticated user] --> OnboardGate{onboarded?}
    OnboardGate -->|No| Onboarding["Redirect /onboarding"]
    OnboardGate -->|Yes| Nav["AppDashboardLayout"]

    Nav --> ParentsRoute["GET /parents\nParentsController@index"]
    Nav --> ResultsRoute["GET /games/results\nGameController@results"]

    ParentsRoute --> PPS["PlayerProgressService::forUser"]
    PPS --> PPSReads["Read: user_profiles, scores\nskill_score_histories, game_histories"]
    PPS --> ParentsPage["parents/index.tsx"]

    ParentsPage --> ServerCards["Server-driven sections"]
    ServerCards --> InitialAssessment["InitialAssessmentCard\ninitial_assessment from onboarding history"]
    ServerCards --> SkillTrends["SkillTrendSummaryCard\ncurrent_skills from scores table"]
    ServerCards --> Timeline["ProgressTimeline\ngame_histories + skill changes"]

    ParentsPage --> DemoCards["Hardcoded demo sections"]
    DemoCards --> FocusDemo["Focus Duration badge\ndemoProgress constant"]
    DemoCards --> AccuracyDemo["Task Accuracy badge\ndemoProgress constant"]
    DemoCards --> WeeklyChart["This Week chart\ndemoProgress constant"]

    ResultsRoute --> ResultsReads["Read: games + game_scores\n+ game_histories + skill_score_histories"]
    ResultsReads --> ResultsPage["games/results.tsx"]
    ResultsPage --> CategoryGroups["Games grouped by category"]
    CategoryGroups --> PerGame["best_score, times_played\nexpandable play_history"]
    PerGame --> SkillChanges["skill_changes per session\naward / regression / onboarding events"]

    ParentsPage --> BackToPlay["Link to /dashboard or /games"]
    ResultsPage --> BackToPlay
    BackToPlay --> KidFlow["Kid play flow"]
```

### Data sources

| UI section | Source | File |
|------------|--------|------|
| Initial assessment | `skill_score_histories` (onboarding) | `app/Services/PlayerProgressService.php` |
| Current skills | `scores` | `app/Services/PlayerProgressService.php` |
| Timeline | `game_histories` + nested histories | `app/Services/PlayerProgressService.php` |
| Game results | `game_scores`, `game_histories` | `app/Http/Controllers/GameController.php` |
| Focus / Accuracy / Weekly chart | Hardcoded `demoProgress` | `resources/js/pages/parents/index.tsx` |

### Key files

| Step | File |
|------|------|
| Parent controller | `app/Http/Controllers/ParentsController.php` |
| Progress aggregation | `app/Services/PlayerProgressService.php` |
| Results | `app/Http/Controllers/GameController.php` (`results`) |
| Parent UI | `resources/js/pages/parents/index.tsx` |
| Results UI | `resources/js/pages/games/results.tsx` |

---

## 3. Admin Flow

Admin uses Filament at `/admin`; access is gated by `User::is_admin`.

```mermaid
flowchart TD
    AdminStart[Admin user] --> AdminLogin["GET /admin/login\nFilament panel"]
    AdminLogin --> AuthCheck{is_admin?}
    AuthCheck -->|No| Denied[Access denied]
    AuthCheck -->|Yes| AdminDash["Filament Dashboard /admin"]

    AdminDash --> GamesRes["Games Resource\nGameForm + GamesTable"]
    AdminDash --> SkillsRes["Skills Resource"]
    AdminDash --> ScoresRes["Scores Resource\nManual score override"]
    AdminDash --> OnboardingRes["Onboarding Questions Resource\nChoices + choice skill scores"]

    GamesRes --> GameConfig["Configure game metadata"]
    GameConfig --> BasicTab["Basic: name, routePath, status\nmin_age, max_age, category"]
    GameConfig --> TargetSkills["Target Skills: skill_id + score_range\n→ recommendation fit"]
    GameConfig --> SkillAwards["Skill Awards: award points\n→ post-game skill gains"]
    GameConfig --> Regressions["Regressions: hint/retry thresholds\nscore_regression, skill_regressions"]
    GameConfig --> HintsTab["Hints text → frontend game hints"]
    GameConfig --> MetaOnly["Sensory, Gameplay, Learning Objectives\nstored only, not used at runtime"]

    SkillsRes --> SkillActive["name, slug, is_active\nfilters admin dropdowns"]

    OnboardingRes --> OnboardConfig["Question steps + choice scores"]
    OnboardConfig --> OnboardRuntime["User completes onboarding\n→ OnboardingScoreCalculator\n→ SkillScoreService::syncFromOnboarding\n→ baseline scores + initial queue"]

    ScoresRes --> ScoreOverride["Direct CRUD on scores table\nNo skill_score_histories audit"]

    TargetSkills --> RecoEngine["GameRecommendationEngine::rankGames\nActive games, age filter, matchScore"]
    SkillAwards --> GameResult["GameController::storeResult\napplyGameAwards"]
    Regressions --> GameResult2["storeResult\napplyGameRegressions + adjustedScore"]
    HintsTab --> GameShow["GameController@show → games/show.tsx"]

    RecoEngine --> QueueService["UserGameQueueService::generateQueue\nFull ranked pending rebuild"]
    QueueService --> KidCatalog["Dashboard / Games Recommended section"]

    GamesRes --> DeleteCascade["Delete game → cascades\ngame_scores, game_histories\nskill_score_histories, user_game_queues"]
```

### Admin → runtime impact

| Admin field | Runtime consumer |
|-------------|------------------|
| `status` (Active) | `GameRecommendationEngine` only — catalog still shows all games |
| `target_skills` + `score_range` | Recommendation ranking |
| `min_age` / `max_age` | Age filter in recommendation |
| `skill_awards` | Skill points on game completion |
| `hint_penalty_threshold`, `retry_penalty_threshold`, `score_regression`, `skill_regressions` | Score adjustment on completion |
| `hints` | Shown during gameplay |
| `routePath` | Laravel binding + React `GAME_COMPONENTS` map |
| Onboarding choice scores | Baseline `scores` at onboarding |

### Not in admin UI

- User accounts
- Payments
- Queue management
- Session history
- Parent dashboard

### Key files

| Step | File |
|------|------|
| Panel config | `app/Providers/Filament/AdminPanelProvider.php` |
| Admin gate | `app/Models/User.php` (`canAccessPanel`) |
| Game config form | `app/Filament/Resources/Games/Schemas/GameForm.php` |
| Skills / Scores / Onboarding | `app/Filament/Resources/*` |

---

## 4. Scoring & Recommendation Flow

### 4a. Sequence — full pipeline

```mermaid
sequenceDiagram
    participant Browser
    participant GameController
    participant SkillScoreService
    participant UserGameQueueService
    participant GameRecommendationEngine
    participant DB

    Note over Browser,DB: Onboarding baseline
    Browser->>OnboardingController: POST /onboarding
    OnboardingController->>OnboardingScoreCalculator: calculate(user)
    OnboardingController->>SkillScoreService: syncFromOnboarding()
    SkillScoreService->>DB: WRITE scores, skill_score_histories (onboarding)
    OnboardingController->>UserGameQueueService: generateQueue()
    UserGameQueueService->>SkillScoreService: scoresBySkillId()
    UserGameQueueService->>GameRecommendationEngine: rankGames(user, games, scores, excludeIds)
    UserGameQueueService->>DB: WRITE user_game_queues (all eligible pending)

    Note over Browser,DB: Game session
    Browser->>GameController: POST /games/{game}/hint-used (optional)
    GameController->>DB: WRITE game_scores.hint_used

    Browser->>GameController: POST /games/{game}/result
    GameController->>GameController: calculateRegressionMultiplier()
    GameController->>GameController: adjustedScore = score - multiplier * score_regression
    GameController->>DB: WRITE game_scores (best score), game_histories (session)
    GameController->>SkillScoreService: applyGameAwards(user, game, adjustedScore)
    SkillScoreService->>DB: UPDATE scores (+round(award * adjustedScore/100))
    GameController->>SkillScoreService: applyGameRegressions(user, game, multiplier)
    SkillScoreService->>DB: UPDATE scores (-regression * multiplier, floor 0)
    GameController->>SkillScoreService: persistSkillScoreHistories()
    SkillScoreService->>DB: WRITE skill_score_histories
    GameController->>UserGameQueueService: markCompleted(user, game)
    UserGameQueueService->>DB: UPDATE user_game_queues → completed
    GameController->>UserGameQueueService: generateQueue(user, games)
    UserGameQueueService->>GameRecommendationEngine: rankGames()
    UserGameQueueService->>DB: WRITE new pending queue rows

    Note over Browser,DB: Surface results
    Browser->>DashboardController: GET /dashboard
    DashboardController->>UserGameQueueService: pendingGames / generateQueue
    Browser->>ParentsController: GET /parents
    ParentsController->>PlayerProgressService: forUser()
    PlayerProgressService->>DB: READ scores, histories, game_histories
```

### 4b. Flowchart — scoring formulas

```mermaid
flowchart TD
    ClientWin[Client: game won] --> Submit["POST storeResult\nscore=100, duration, hint_count, retry_count"]

    Submit --> CalcMult["calculateRegressionMultiplier"]
    CalcMult --> HintFloor["floor(hint_count / hint_penalty_threshold)"]
    CalcMult --> RetryFloor["floor(retry_count / retry_penalty_threshold)"]
    HintFloor --> Multiplier["multiplier = hintPart + retryPart"]
    RetryFloor --> Multiplier

    Multiplier --> Adjusted["adjustedScore = max(0, rawScore - multiplier * score_regression)"]

    Adjusted --> UpsertGameScore["Upsert game_scores\nKeep max score, max hint/retry counts"]
    UpsertGameScore --> InsertHistory["Insert game_histories\nsession snapshot"]

    InsertHistory --> Awards["applyGameAwards"]
    Awards --> AwardFormula["points = round(award * adjustedScore / 100)\nper skill_awards entry"]
    AwardFormula --> UpdateScoresA["UPDATE scores increment"]

    UpdateScoresA --> Regressions["applyGameRegressions"]
    Regressions --> RegFormula["pointsToSubtract = regression * multiplier\nper skill_regressions entry"]
    RegFormula --> UpdateScoresR["UPDATE scores decrement, floor 0"]

    UpdateScoresR --> PersistHist["persistSkillScoreHistories\naward + regression rows"]
    PersistHist --> MarkDone["markCompleted on user_game_queues"]
    MarkDone --> GenQueue["generateQueue rebuilds all pending by rank"]

    GenQueue --> Rank["GameRecommendationEngine::rankGames"]
    Rank --> FilterActive["Filter: status = Active"]
    FilterActive --> FilterAge["Filter: min_age/max_age vs profile.age"]
    FilterAge --> FilterExclude["Exclude: completed game IDs"]
    FilterExclude --> MatchScore["matchScore per game target_skills"]
    MatchScore --> SortDesc["Sort by fit score descending"]
    SortDesc --> FillSlots["Replace pending with all ranked games"]
    FillSlots --> DashboardReco["Dashboard/Games show Recommended"]
```

### Recommendation fit (`matchScore`)

For each `target_skills` entry, compare user skill score to `score_range` (e.g. `"50-70"`):

- **In range:** `fit += 1 - abs(userScore - center) / (rangeSize/2 + 1)`
- **Out of range:** `fit -= distance * 0.1`
- **All in range:** final score = `1000 + totalFit` (boosts in-range games)

### Key files

| Step | File |
|------|------|
| Game result pipeline | `app/Http/Controllers/GameController.php` |
| Skill math | `app/Services/SkillScoreService.php` |
| Recommendation | `app/Services/GameRecommendationEngine.php` |
| Queue | `app/Services/UserGameQueueService.php` |
| Onboarding baseline | `app/Services/OnboardingScoreCalculator.php` |
| Game config defaults | `database/seeders/GameSeeder.php` |
| Tests | `tests/Feature/GameResultScoringTest.php`, `tests/Unit/GameRecommendationEngineTest.php` |

---

## 5. Mobile Local-First Sync

The Flutter app reproduces sections 1, 2, and 4 on-device (Dart ports of `SkillScoreService`, `GameRecommendationEngine`, `UserGameQueueService`, `ParentalControlService`, `ShadingPerformanceProfileService` — golden-tested against these server implementations). The diagrams above describe the **web** flow; on mobile the same pipeline runs in SQLite locally, and the server only sees the resulting event stream.

```mermaid
sequenceDiagram
    participant Kid
    participant Engine as Device engines (SQLite)
    participant Outbox as Event ledger
    participant API as Server sync API
    participant Ledger as synced_events

    Kid->>Engine: finishes a game
    Engine->>Engine: score + queue advance + controls (offline, exact)
    Engine->>Outbox: append game_result (client_event_id)
    Note over Outbox: flush is asynchronous — play never waits
    Outbox->>API: POST /sync/events (batch ≤ 200)
    API->>Ledger: dedupe on client_event_id, apply
    API-->>Outbox: per-event ack applied / duplicate / error
    Outbox->>Outbox: mark synced · dead-letter after 5 failed attempts
    Note over Engine,API: reverse direction
    Engine->>API: GET /sync/state?since_event_id=
    API-->>Engine: foreign events (web / other device) since cursor
    Engine->>Engine: apply foreign events locally → convergence
```

Full architecture, conflict rules, and limitations: [DEVELOPER.md — Local-first mobile architecture](./DEVELOPER.md#8-local-first-mobile-architecture).

---

## 6. System Overview

How the three surfaces connect:

```mermaid
flowchart LR
    subgraph adminSurface [Admin Filament /admin]
        AdminGames[Games CRUD]
        AdminSkills[Skills CRUD]
        AdminOnboard[Onboarding Questions]
        AdminScores[Scores override]
    end

    subgraph kidSurface [Kid Play Surface]
        Dashboard[Dashboard]
        GamesCatalog[Games catalog]
        GameSession[Game session]
    end

    subgraph parentSurface [Parent Reporting]
        ParentsPage[Parents dashboard]
        ResultsPage[Game results]
    end

    subgraph engine [Scoring and Recommendation Engine]
        SkillScoreSvc[SkillScoreService]
        RecoEngine[GameRecommendationEngine]
        QueueSvc[UserGameQueueService]
    end

    subgraph data [Database]
        GamesTable[(games)]
        ScoresTable[(scores)]
        GameScoresTable[(game_scores)]
        HistoriesTable[(game_histories + skill_score_histories)]
        QueueTable[(user_game_queues)]
    end

    AdminGames --> GamesTable
    AdminOnboard --> ScoresTable
    AdminScores --> ScoresTable

    Dashboard --> QueueSvc
    GamesCatalog --> QueueSvc
    GameSession --> SkillScoreSvc
    GameSession --> QueueSvc

    QueueSvc --> RecoEngine
    RecoEngine --> GamesTable
    RecoEngine --> ScoresTable
    SkillScoreSvc --> ScoresTable
    SkillScoreSvc --> HistoriesTable
    GameSession --> GameScoresTable
    GameSession --> HistoriesTable
    QueueSvc --> QueueTable

    ParentsPage --> HistoriesTable
    ParentsPage --> ScoresTable
    ResultsPage --> GameScoresTable
    ResultsPage --> HistoriesTable
```

---

## 7. Assumptions & Limitations

1. **Single user model** — No role split; parents and kids share one account/session.
2. **Two score systems** — `game_scores` (performance %) vs `scores` (skill totals for recommendation).
3. **Full ranked queue** — Pending queue includes every eligible game, rebuilt and re-ranked after each session; completed games are excluded until the catalog is exhausted (then recycled).
4. **Binary game scoring** — Client sends `score: 100` on win; no partial scoring in production games.
5. **No free-tier lock** — Catalog games are unlocked; demo payment / premium tracking may still exist for account status.
6. **Admin status filter** — `GameStatus::Active` applies to recommendations, not the full catalog.
7. **routePath must match React** — Admin can create games without a matching frontend component → "Game Not Found".
8. **Parents page mix** — Timeline/skills are server-driven; Focus/Accuracy/Weekly chart use hardcoded demo data.
9. **Manual score edits** — Admin `Scores` resource bypasses `skill_score_histories` audit trail.
10. **Client XP** — `store.ts` localStorage profile is cosmetic and not synced to the server.

---

## 8. Code Reference Index

| Flow step | Primary file |
|-----------|--------------|
| Routes & middleware | `routes/web.php`, `app/Http/Middleware/EnsureOnboarded.php` |
| Onboarding | `app/Http/Controllers/OnboardingController.php` |
| Catalog & recommendations | `app/Http/Controllers/Controller.php` |
| Game play & results | `app/Http/Controllers/GameController.php` |
| Parent progress | `app/Http/Controllers/ParentsController.php`, `app/Services/PlayerProgressService.php` |
| Skill scoring | `app/Services/SkillScoreService.php` |
| Recommendation ranking | `app/Services/GameRecommendationEngine.php` |
| Queue management | `app/Services/UserGameQueueService.php` |
| Admin panel | `app/Providers/Filament/AdminPanelProvider.php`, `app/Filament/Resources/*` |
| Kid UI | `resources/js/pages/dashboard.tsx`, `games.tsx`, `games/show.tsx` |
| Parent UI | `resources/js/pages/parents/index.tsx`, `games/results.tsx` |
| Client hints/retries | `resources/js/hooks/use-game-hint.ts`, matching / emotions / tracing game shells |
