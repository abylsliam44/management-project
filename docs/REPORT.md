---
title: "Design and Implementation of a Modular Frontend Application Architecture"
subtitle: "Assignment 1 — Technical Report · TaskFlow (React + Redux Toolkit)"
author: "Student: ____________________ · Group: ________ · Astana IT University"
date: "December 2026"
---

# 1. Introduction

This report describes the design and implementation of **TaskFlow**, a single-page application (SPA) for project management and analytics. The goal of the assignment was to build a frontend that is modular, scalable and maintainable: functional modules can be developed independently, there are few unnecessary dependencies between components, and responsibilities are clearly separated.

The application is built with **React 18, TypeScript (strict mode), Redux Toolkit 2 and React Router 6**. It contains five functional modules: authentication and profile, dashboard and analytics, projects and tasks (Kanban), notifications, and settings. All modules talk to a REST API through a single injected HTTP abstraction. By default this is an in-browser mock server that simulates latency, authentication and failures. The source code has about 3,100 lines of TypeScript in 97 files. It comes with 15 automated tests and an automatic check of the architecture rules.

# 2. Analysis of Functional Requirements

| Requirement | Module | Notes |
|---|---|---|
| Users sign in, stay signed in after reload, and edit their profile; private routes are protected | `auth` | Token kept in storage; `RequireAuth` guard |
| Dashboard shows KPIs and charts | `dashboard` | Totals, 14-day activity, status split, progress per project |
| Users create projects and tasks and move tasks between statuses | `projects` | Kanban board, drag & drop, search and filter |
| The user is notified about important events | `notifications` | Server inbox plus client events, toasts, unread counter |
| Users set theme and notification preferences | `settings` | Saved in `localStorage` |
| Modules can be developed independently | all | No imports between features (checked by a script) |
| Loading, success and error states are handled everywhere | all | One `AsyncState` model and the `<AsyncView>` component |
| The data source can be replaced | `core` | `HttpClient` interface; mock and `fetch` transports |

The analysis showed that some requirements **cut across modules**. Completing a task (projects) must create a notification (notifications), make the analytics out of date (dashboard), and respect user preferences (settings). Designing this communication without coupling the modules to each other was the main architectural problem.

# 3. Architectural Design

## 3.1 Selected patterns

1. **Feature-based (vertical-slice) architecture.** Code is grouped by business capability (`features/projects`), not by technical type (`components/`, `reducers/`), so a team can own a feature from start to finish.
2. **Layered dependencies.** Dependencies may only point downward: `app` → `pages/layouts` → `features` → `core`, `shared`; `shared` depends on nothing inside the project.
3. **Public API per module.** Each feature exports a deliberate set of reducers, actions, hooks and containers from `index.ts`. Its internal files can then be refactored without breaking anything outside the feature.
4. **Container/Presenter.** *Containers* (`containers/`) read the store, dispatch actions and pass data down; *presenters* (`ui/`) are pure functions of their props.
5. **Facade hooks** (`useProjects`, `useProjectBoard`, `useDashboard`, `useAuth`) hide Redux details from containers and give each feature a small, stable interface.
6. **Dependency Injection.** `app/container.ts` is the *composition root*, the only place where concrete implementations are chosen. Services reach thunks through `thunk.extraArgument` and components through a React Context (`ServicesProvider` / `useService`).
7. **Mediator / event-driven integration.** `app/listeners.ts` uses Redux Toolkit's listener middleware. It reacts to actions from one feature and dispatches *public* actions of another, so features never import each other.

## 3.2 Architecture diagram

![Figure 1 — Layered modular architecture and runtime flow](architecture.png){width=100%}

## 3.3 Component responsibilities and relationships

| Layer / unit | Responsibility | May depend on |
|---|---|---|
| `app/container.ts` | Build services (HttpClient, Storage, feature APIs); choose mock or REST | everything |
| `app/store.ts` | Combine feature reducers, inject services, reset state on logout | features |
| `app/listeners.ts` | Cross-feature rules (task done → notification, dashboard invalidation, settings persistence) | features' public API |
| `pages/*` | Map a route to feature containers; pass route params | features' public API, shared |
| `layouts/AppLayout` | Shell: navigation, header widgets from several features | features' public API |
| `features/*/api` | Endpoint functions on top of `HttpClient` (data access) | core |
| `features/*/model` | State shape, reducers, thunks, selectors (business logic) | core, shared, own api |
| `features/*/hooks` | Facade over the model for the UI | own model, shared |
| `features/*/containers` | Connect state to presenters; handle navigation and modals | own hooks/model/ui, shared |
| `features/*/ui` | Rendering only | shared |
| `shared` | UI kit (`Button`, `Card`, `AsyncView`, `Modal`, `Field`), generic hooks, helpers | — |
| `core` | `HttpClient`, `ApiError`, `StorageService`, `ServicesContext`, `NetworkControls` | shared, mocks |

Each feature also declares **the dependencies it needs**, for example:

```ts
export interface ProjectsDeps { projectsApi: ProjectsApi }
const createThunk = createAsyncThunk.withTypes<{ extra: ProjectsDeps; state: ProjectsRoot }>();
```

The app container type is the intersection of all these contracts (`AppServices = CoreServices & AuthDeps & ProjectsDeps & …`). If a service is missing, TypeScript reports a **compile-time error**, but no feature ever imports the container itself.

# 4. Implementation

The folder layout follows the layers in Figure 1; the README contains the annotated project tree.

## 4.1 Functional features

* **Projects** (the most complex module). Data is normalised with `createEntityAdapter`. The Kanban board uses native HTML5 drag & drop. Search is debounced with `useDebounce`, and filtering and grouping by column happen in a memoised `createSelector`; `TaskCard` is wrapped in `React.memo`.
* **Dashboard.** Four KPI cards and three Recharts charts. The presenter `DashboardView` receives ready data; fetching lives in `useDashboard`.
* **Auth.** Login, session restore, profile editing with server validation and the `RequireAuth` guard. Logout resets every feature's state through a root-reducer wrapper but keeps user settings.
* **Notifications.** Server inbox, header bell and full page read the same slice, so they never disagree. Read state is updated optimistically; toasts are queued.
* **Settings.** Theme (light, dark or OS via `matchMedia`), notification preferences, and a developer panel that changes the mock server's latency and failure rate at runtime.

## 4.2 Separation of concerns

UI (`ui/`), business logic (`model/`) and data access (`api/`, built on `HttpClient` from `core/`) live in different folders and talk only through typed interfaces.
For example, `LoginForm` does not know that Redux exists. It receives `loading`, `error` and `onSubmit`, which is why it can be tested with a simple render (Section 6). `projectsApi` does not know about Redux either. It only maps calls to HTTP endpoints.

## 4.3 Shared services and reusable hooks

* **Generic hooks in `shared/`:** `useDebounce`, `useFormState` (used by all five forms), `useClickOutside`, `useDocumentTitle`, and `useThunkDispatch`, a dispatch hook that does not depend on the app store type.
* **Feature hooks:** `useAuth`, `useProjects`, `useProjectBoard`, `useDashboard`, `useNotifications` and `useThemeSync`.
* **Shared services:** `HttpClient` normalises every error into an `ApiError` with an HTTP status. `StorageService` hides `localStorage` and has an in-memory version for tests.

## 4.4 Global state management and DI

The store is created by `makeStore(services)`: `configureStore` receives the services as `thunk.extraArgument`, prepends the listener middleware, and preloads settings hydrated from `StorageService`. Because services are passed in rather than imported, the same store code runs in the browser (mock or real REST API) and in tests (zero-latency server and memory storage, `tests/helpers.ts`).

Components that need an infrastructure service directly use the React Context version of DI. For example, the Settings page calls `useService('network')` to reset demo data.

# 5. Asynchronous State Management

## 5.1 Data retrieval

All data comes from REST endpoints, such as `GET /projects`, `PATCH /tasks/:id` and `GET /analytics/summary`. The mock server (`src/mocks/server.ts`) behaves like a real backend: it matches routes and parameters, checks bearer tokens (401), validates input (422), returns 404 for unknown resources, clones responses as JSON serialisation would, and adds configurable latency and random 503 errors.

## 5.2 Loading, success and error states

Every request is described by one discriminated type:

```ts
type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed';
interface AsyncState { status: RequestStatus; error: string | null }
```

A single status field (instead of separate `isLoading` / `isError` flags) makes impossible combinations, such as loading and failed at the same time, unrepresentable. Shared helpers (`startLoading`, `succeed`, `failWith`) keep the reducers uniform.

The `<AsyncView>` component turns a state into UI: a spinner while loading, an error panel with a **Try again** button on failure, and the content on success. When data already exists, a failed background refresh shows an inline alert above the old data instead of replacing it. Thunks catch errors and return them with `rejectWithValue(message)`, so only serialisable strings reach the store.

## 5.3 Predictable state updates

* **Single source of truth and pure reducers.** All changes go through actions. Redux DevTools can replay every transition.
* **Request deduplication.** Thunks use the `condition` option to skip a fetch that is already running (`status !== 'loading'`). This prevents race conditions from double clicks or React StrictMode double effects.
* **Optimistic updates with rollback.** `updateTaskStatus.pending` moves the task and updates counters at once; `rejected` restores the previous status from `meta.arg`. A test checks the sequence optimistic → failed → rolled back.
* **Normalisation.** Entity adapters guarantee one copy of each object. Fetching a project's tasks replaces that project's stale tasks.
* **Session robustness.** Only an explicit **401** clears the stored token, so a temporary 503 at start-up no longer logs the user out (a bug found and fixed during end-to-end testing).

## 5.4 Communication between independent components

Figure 2 shows how independent modules react to one user action without knowing about each other.

![Figure 2 — Sequence of a task completion across independent modules](data-flow.png){width=100%}

The rules in `app/listeners.ts` are:

1. `updateTaskStatus.fulfilled` with status *done* → `notificationPushed('Task completed')`, only if Settings allow it and with a toast if toasts are enabled.
2. `updateTaskStatus.rejected` → a warning notification saying "Change reverted".
3. Any project or task mutation → `dashboardInvalidated()`. The dashboard refetches when it is next shown.
4. `login.fulfilled` or `restoreSession.fulfilled` → `fetchNotifications()`.
5. Any `settings/*` change → save to `StorageService` and reconfigure the network layer.


# 6. Quality Assurance

| Test file | What it verifies |
|---|---|
| `mockServer.test.ts` | 401 without token, login, 422 validation, simulated 503 |
| `projectsSlice.test.ts` | idle → loading → succeeded; error message on failure; optimistic update and rollback |
| `crossFeature.test.ts` | login loads notifications; task done → notification, toast and dashboard invalidation; Settings respected; settings persisted; logout resets state but keeps settings |
| `components.test.tsx` | `LoginForm` presenter; `AsyncView` in all three states |
| `architecture.test.ts` | Runs the boundary checker |

`scripts/check-boundaries.mjs` is an **architectural fitness function**. It parses every import and rejects imports between features, imports from a feature to `app` or `pages`, deep imports that skip a feature's `index.ts`, and any project import inside `shared`. To check that the script works, a deliberate violation (dashboard importing projects) was added. The script detected it.

Other quality measures are TypeScript `strict` mode, route-level code splitting (the 425 kB charting library loads only on the dashboard route) and accessible markup (labels, `role="alert"`, `aria-live`, *Escape* closes modals and dropdowns).

# 7. Architectural Evaluation

## 7.1 Scalability and maintainability issues

1. **The `listeners.ts` file can grow too large.** With dozens of features, one file of cross-feature rules becomes a bottleneck and a source of merge conflicts.
   *Mitigation:* split listeners by domain (`listeners/projects.ts`, …), or let features register their own listeners through a plug-in API.
2. **Implicit coupling through action types.** Listeners depend on another feature's exported action creators. Renaming an action is a breaking change for consumers.
   *Mitigation:* treat exported actions as a versioned public contract, or introduce explicit domain events (`events/taskCompleted`).
3. **A global store with eager reducers.** Every reducer is registered at start-up, even for features the user never opens.
   *Mitigation:* inject reducers lazily with RTK 2 `combineSlices().inject()` together with the existing lazy routes.
4. **Hand-written caching logic** (status flags, deduplication, invalidation) is repeated in every slice.
   *Mitigation:* move server state to **RTK Query**; `dashboardInvalidated` maps directly onto its cache tags.
5. **The shared kernel can turn into a "junk drawer"** of loosely related code.
   *Mitigation:* add something to `shared` only when two or more features use it, and keep it free of domain logic (the boundary script already blocks domain imports).
6. **Optimistic updates and concurrency.** Two quick moves of the same task can finish out of order.
   *Mitigation:* compare `requestId` before rolling back, or queue mutations for each entity.

## 7.2 Comparison with alternative architectures

| Criterion | **Chosen: feature-sliced React + RTK + DI** | Angular (standalone components, hierarchical DI) | React + Context API only | Micro-frontends (Module Federation) |
|---|---|---|---|---|
| Module isolation | Folder convention plus a boundary script | Built-in DI scopes, `providedIn`, injection tokens | Weak: contexts are imported directly | Strong: separate builds and deployments |
| DI | Manual: `extraArgument` and Context | First-class, hierarchical, type-token based | Context as a service locator | Per application |
| State management | Predictable, DevTools time travel | Services with RxJS or Signals; NgRx for Redux style | Re-renders all consumers on any change; no middleware | Each micro-app has its own state; sharing is hard |
| Async handling | Thunks, status model, listeners | RxJS operators (switchMap, retry), very expressive | Hand-written `useEffect` and `useReducer` | Depends on each app |
| Boilerplate / learning curve | Medium | High (RxJS, decorators) | Low | Very high (infrastructure) |
| Best fit | Small to large SPA, one team or a few | Large enterprise teams | Small apps | Many autonomous teams |

**Angular** gives more architectural guarantees *out of the box*. Hierarchical injectors would let the `projects` feature have its own service instance without manual wiring, and RxJS makes cancellation (`switchMap`) trivial. The price is a much steeper learning curve and more framework-specific code.

**Context API alone** would have been simpler for this scale. However, it has no middleware for cross-feature rules, no time-travel debugging, and it re-renders every consumer of a context, which would hurt the Kanban board.

**Micro-frontends** give real independent deployment. For one team and five modules their infrastructure cost is not justified, but the feature boundaries used here would allow a feature to be extracted later.

## 7.3 Justification of technology and design decisions

* **React + TypeScript.** This is the most common SPA stack. Strict typing makes the per-feature `*Deps` contracts checkable at compile time.
* **Redux Toolkit instead of plain Context.** The project has much interdependent state (notifications created by project events, dashboard invalidation). The listener middleware solves cross-module communication cleanly, and `createEntityAdapter` / `createSelector` give normalisation and memoisation without extra libraries.
* **DI through `extraArgument` and Context.** This makes the data source swappable (mock or REST) and the code testable without module mocking, at almost no extra cost.
* **Mock REST server instead of a JSON file.** It allowed realistic demonstrations of authentication, validation errors, latency and failures. These are exactly the states the assignment asks us to handle.
* **Thunks rather than RTK Query.** Thunks were chosen on purpose so that the async state machine is visible and explained in the code. Section 7.1 lists the move to RTK Query as the natural next step.
* **Native drag & drop and CSS design tokens** keep dependencies minimal; Recharts, the only UI library, is code-split.

# 8. Conclusion

TaskFlow implements five isolated feature modules with explicit public APIs, separates UI, business logic and data access in each, injects its dependencies, and handles every request through one predictable async state model. Cross-module communication is centralised in a mediator layer, and the architecture rules are enforced automatically. The main scalability risks have been identified, each with a clear migration path in the same ecosystem.
