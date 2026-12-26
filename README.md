# Game Shelf

A web app for browsing a game catalog, buying games, and selling them to the store. It is a rewrite of my Java Swing lab course final project as a fullstack app with Next.js and TypeScript.

> **Status:** in progress. The database, initial data, and business rules are done. The catalog, buy, sell, and transaction history pages are not built yet.

## Getting started

Requires Node.js 24.15 or later.

```bash
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

Open http://localhost:3000. Without a `.env` file, the app uses a local SQLite database at `data/store.db`.

## Commands

| Command | Purpose |
|---|---|
| `npm test` | Unit and integration tests |
| `npm run build && npm run test:e2e` | Browser tests (run `npx playwright install chromium` once first) |
| `npm run lint` and `npm run typecheck` | Code checks |
| `npm run db:seed` | Adds the initial games that do not exist yet |
| `npm run db:reset` | **Deletes all data**, then restores the initial games |

## Structure

| Folder | Contents |
|---|---|
| `src/` | Next.js app |
| `data/` | Initial data |
| `drizzle/` | Database migrations |
| `scripts/` | Database commands |
| `tests/` | Unit, integration, and browser tests |
| `legacy-java/` | Original Java Swing version |
