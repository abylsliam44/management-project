# TaskFlow — Modular Frontend Architecture

**Assignment 1 · Design and Implementation of a Modular Frontend Application Architecture**
Astana IT University · Advanced Frontend Development

TaskFlow is a single-page application for **project management and analytics**. It is built with **React 18, TypeScript, Redux Toolkit and React Router**. The point of the project is its architecture: independent feature modules, Container/Presenter components, dependency injection and predictable asynchronous state management.

![Architecture](docs/architecture.png)

## Features

| Module | What it does |
|---|---|
| **auth** | Login, session restore, route guard (`RequireAuth`), profile editing |
| **dashboard** | KPI cards and three charts (activity area, status donut, project progress bars) built with Recharts |
| **projects** | Project list and creation, Kanban board with drag & drop, task CRUD, debounced search and priority filter, **optimistic updates with rollback** |
| **notifications** | Notification centre, header bell with unread counter, toast pop-ups |
| **settings** | Light/dark/system theme, notification preferences, **network simulation** (latency and failure rate) to demo loading and error states |

## Quick start

Requirements: **Node.js ≥ 18** and npm.

```bash
npm install
npm run dev          # http://localhost:5173
```

Demo account (already filled in on the login form): **demo@aitu.edu.kz / password123**

| Script | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and build for production (`dist/`) |
| `npm run preview` | Serve the production build |
| `npm test` | Run unit and integration tests (Vitest + Testing Library) |
| `npm run check:boundaries` | Check the architecture rules (layer and feature isolation) |
| `npm run verify` | Run type-check, boundary check and tests together |

### API mode

By default the app talks to an **in-browser mock REST server** (`src/mocks/server.ts`). It has realistic routes, auth tokens, status codes, latency and optional failures, and it saves its data in `localStorage`. To use a real backend, copy `.env.example` to `.env` and set:

```
VITE_API_MODE=rest
VITE_API_URL=https://your-api.example.com/api
```

No feature code changes are needed, because only the transport injected into `HttpClient` changes.

### Demonstrating async states (for the defense)

1. Open **Settings → Developer · network simulation**.
2. Set **Latency** to about 2000 ms to see loading spinners. Set **Failure rate** to 100% to see error states with a *Try again* button.
3. With some failure rate on, move a task on the Kanban board. It moves at once (optimistic), then **rolls back**, and a *"Change reverted"* toast appears.
4. With failure rate at 0%, move a task to **Done**. A *"Task completed"* toast appears, the bell counter goes up, and the dashboard refreshes the next time you open it. This is communication between independent modules.

## Project structure

```
src/
├── app/                    # Composition root: the only layer that knows every feature
│   ├── container.ts        #   DI container: picks concrete services (mock/REST, storage)
│   ├── store.ts            #   configureStore, thunk.extraArgument = services, root reducer
│   ├── listeners.ts        #   cross-feature rules (RTK listener middleware)
│   ├── router.tsx          #   routes + lazy-loaded pages (code splitting)
│   ├── AppProviders.tsx    #   ServicesProvider + Redux Provider
│   └── hooks.ts            #   typed useAppDispatch / useAppSelector
├── pages/                  # Thin route components that compose feature containers
├── layouts/                # AppLayout (sidebar, header, bell, toasts), AuthLayout
├── features/               # Independent vertical slices
│   └── <feature>/
│       ├── api/            #   data access: endpoint functions over HttpClient
│       ├── model/          #   slice, thunks, selectors, types, the *Deps contract
│       ├── hooks/          #   facade hooks (useProjects, useDashboard, useAuth…)
│       ├── containers/     #   smart components: connect state to UI
│       ├── ui/             #   presentational components (props in, events out)
│       └── index.ts        #   PUBLIC API: the only allowed import path
├── shared/                 # Domain-agnostic kernel: UI kit, hooks, helpers
├── core/                   # Infrastructure: HttpClient, ApiError, StorageService, ServicesContext
├── mocks/                  # Mock REST backend (seed DB + route handlers)
└── styles/global.css       # Design tokens, light/dark themes
tests/                      # Vitest: slices, cross-feature flows, components, mock server, architecture
scripts/check-boundaries.mjs# Architecture fitness function
docs/                       # Diagrams, screenshots, technical report
```

### Dependency rules (enforced automatically)

```
app → pages / layouts → features → core, shared
                         ✗ feature → another feature
                         ✗ feature → app / pages
                         ✗ deep imports into a feature (only via index.ts)
shared → nothing project-internal
```

`scripts/check-boundaries.mjs` fails the build (`npm run verify`) and the test suite if any of these rules is broken.

## Key architectural decisions

* **Feature-based architecture.** Code is grouped by business capability, not by technical type. Each feature exposes its public API through `index.ts`.
* **Container/Presenter.** `containers/` hold state and side effects. `ui/` components are pure and easy to test (see `tests/components.test.tsx`).
* **Redux Toolkit** for global state: slices, `createAsyncThunk`, `createEntityAdapter` (normalised data) and memoised `createSelector`.
* **Dependency injection.**
  * Each feature declares a contract, for example `ProjectsDeps { projectsApi }`.
  * `app/container.ts` builds the services and passes them in through `thunk.extraArgument` (for thunks) and `ServicesProvider`, a React Context (for components).
  * Tests swap in a zero-latency mock and in-memory storage.
* **Uniform async state.** Every request is tracked with `AsyncState = { status: 'idle'|'loading'|'succeeded'|'failed', error }`. `<AsyncView>` renders the right UI for each status.
* **Event-driven cross-feature communication.** `app/listeners.ts` reacts to actions of one feature and dispatches public actions of another. For example, `updateTaskStatus.fulfilled` leads to `notificationPushed` and `dashboardInvalidated`.

See **[docs/REPORT.md](docs/REPORT.md)** for the full technical report: the patterns, the scalability analysis and a comparison with other architectures.

## Screenshots

| Dashboard | Kanban board |
|---|---|
| ![](docs/screenshots/2-dashboard.png) | ![](docs/screenshots/4-board.png) |
| **Dark theme, settings** | **Error state** |
| ![](docs/screenshots/6-settings-dark.png) | ![](docs/screenshots/7-error.png) |

## Tech stack

React 18 · TypeScript 5 (strict) · Redux Toolkit 2 · React Redux 9 · React Router 6 (data router, lazy routes) · Recharts · Vite 5 · Vitest + Testing Library
