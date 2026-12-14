# TaskFlow

A modular project-management dashboard built with React, TypeScript, and Vite for Assignment 1. The sample application contains three independent features: Dashboard, Tasks, and Notifications.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the local address printed by Vite, usually `http://localhost:5173`. Create a production build with `npm run build`.

## Demonstrate the async error state

First run `npm run dev` in the terminal. Then, in the browser address bar, add `?simulateError=1` to the local app address, for example `http://localhost:5173/?simulateError=1`. This makes the mock API reject requests, so the loading-to-error transition appears. Remove `?simulateError=1` from the address and refresh to return to the normal state. The query goes in the browser address bar, not in the terminal.

## Features

- **Dashboard:** project summary, switchable activity period, task focus list, and selectable projects.
- **Tasks:** create tasks, filter by status or project, mark tasks complete, and view loading/error/success states.
- **Projects:** create projects from the sidebar or dashboard and open each project to see its tasks.
- **Notifications:** unread count, mark one notification read, and mark all read.
- **Workspace controls:** search tasks/projects, edit the demo display name, toggle dark/compact appearance, and open the built-in help guide.
- **Shared state:** a reducer in Context API keeps navigation, tasks, and notifications predictable across features.
- **Data access:** feature components use custom hooks; hooks call the mock API instead of embedding data access in UI components.

## Architecture

![TaskFlow frontend architecture](docs/architecture.svg)

The editable sources are [architecture.mmd](docs/architecture.mmd) and [architecture.svg](docs/architecture.svg). The SVG is the ready-to-view diagram; the `.mmd` file is the text source used to describe its logic.

Feature modules may use the shared API hooks and shared state. The API adapter does not depend on feature UI. Replace `src/shared/api/mockApi.ts` with `fetch()` calls when a backend is available, keeping the feature-facing hook contracts stable.

## Project structure

```text
src/
  features/
    dashboard/       Dashboard page and analytics presentation
    tasks/            Task list, filters, and completion interaction
    notifications/    Notification list and read actions
  shared/
    api/              Typed API contracts and mock API adapter
    hooks/            Async data hooks used by feature modules
  state/              Context API provider and reducer
  App.tsx             Application shell and feature navigation
  App.css             Application styles and responsive layout
docs/
  architecture.svg    Ready-to-view system architecture diagram
  architecture.mmd    Editable diagram source
  technical-report.md Assignment technical report
```

## Architectural decisions

The application uses a feature-based structure to keep each page's presentation and interaction together. Shared types, hooks, and the API adapter live outside feature folders to avoid duplicate data-access logic. Context API with `useReducer` is used for small cross-feature state. This is intentionally simpler than Redux Toolkit for the current scope; Redux becomes useful when state transitions, middleware, persistence, or debugging needs grow.

## Scope and limitations

The API is mocked in the browser and returns sample records after a short delay. New projects, tasks, and preferences live in application memory and reset after reload. Authentication, a production backend, and persistent storage are outside this assignment prototype. The UI is responsive and focuses on three independent modules.

## Connecting project to a GitHub repository

```bash
git init -b main
git add .
git commit -m "Add TaskFlow project"
git remote add origin https://github.com/NurzhanT/taskflow-assignment-1.git
git push -u origin main
```

git remote set-url origin https://github.com/YOUR-NAME/taskflow-assignment-1.git
#
