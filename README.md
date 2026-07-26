# Lifeline Kids

Adaptive skill-practice games for children (matching, emotions, tracing, shading), with parent progress views and a Filament admin panel. Built on Laravel 13 + Inertia React.

## Quick start

```bash
composer setup
php artisan db:seed
composer dev
# or with Laravel Herd: npm run dev, then open the Herd site URL
```

**Seeded admin:** `admin@mail.com` / `12345678` → `/admin`

See [docs/DEVELOPER-HANDOVER.md](docs/DEVELOPER-HANDOVER.md) for env vars, seeded users, architecture, and day-to-day workflows.

## Documentation

| Doc | Description |
|-----|-------------|
| [Developer handover](docs/DEVELOPER-HANDOVER.md) | Setup, repo map, domain model, how to work on features |
| [Flow diagrams](docs/FLOW-DIAGRAMS.md) | Kid / parent / admin / scoring flows |
| [Shading / drawing spec](docs/drawing.md) | No-code shading builder, masks, validation |
| [AGENTS.md](AGENTS.md) | Conventions for Laravel Boost / AI agents |

## Stack

PHP 8.4 · Laravel 13 · Fortify · Filament 5 · Inertia React 3 · React 19 · Tailwind 4 · Wayfinder

## Useful commands

```bash
composer dev          # serve + queue + logs + Vite
composer test         # Pint check + PHPStan + PHPUnit
composer ci:check     # Frontend lint/format/types + composer test
npm run build         # Production frontend assets
php artisan test --compact
```
