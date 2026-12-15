# AutoValue Lab

AutoValue Lab is a frontend architecture prototype connected to the dissertation topic **“Development of a Deep Learning Framework for Used Car Price Prediction Using Vehicle Images and Market Data.”** It demonstrates how a user interface for vehicle valuation can be organized into independent React features.

> This is a frontend assignment prototype. The API is mocked, the price calculation is illustrative, role switching is a demo only, and no trained deep-learning model or real authentication is connected.

## Run locally

Requirements: Node.js 20.19+ or 22.12+, and npm.

```bash
npm install
npm run dev
```

Open the local address printed by Vite, usually `http://localhost:5173`.

## Demonstrate asynchronous states

1. Open the application normally. The dashboard and market listing show a loading state before sample data appears.
2. Open **Price estimator**, enter vehicle details, optionally select an image, and submit. The interface shows a loading state, then a price range.
3. To demonstrate failure, add `?simulateError=1` to the app URL in the browser address bar, for example `http://localhost:5173/?simulateError=1`, then refresh. Requests fail and the UI shows an error with a retry action.
4. Remove the query parameter and refresh to return to normal behavior.

The image filename is accepted as input, but this frontend does not upload or analyze image pixels. The mock service estimates a sample price from structured fields and uses image presence only to demonstrate a confidence display.

## Demo roles

Use the **Demo role** selector in the top bar to switch between:

- **Standard user:** overview, price estimator, market listings, and personal valuation history.
- **Administrator:** overview, estimator, vehicle dataset, model analytics, and activity feed.

The role switch demonstrates role-based navigation and separate user/admin experiences. It is not a security boundary; real authorization must be enforced by a backend.

## Features and architecture

![AutoValue Lab frontend architecture](docs/architecture.svg)

Editable diagram source: [architecture.mmd](docs/architecture.mmd).

The technical report is available as [Word document](docs/technical-report.docx) and as editable [Markdown source](docs/technical-report.md). The Russian [defense guide](docs/defense-guide.md) contains a demo script and likely questions.

- **Dashboard:** sample market indicators and weekly valuation chart.
- **Price estimator:** vehicle image selection and structured market attributes; async request and price range result.
- **Market listings / vehicle dataset:** independently loaded sample vehicle records.
- **My valuations:** session-level prediction history for a standard user.
- **Model analytics:** administrator-only sample metrics for model monitoring.
- **Activity feed:** administrator-only notifications with read/unread actions.

### Container and presentational components

Feature containers coordinate data and behavior. For example, `EstimatorContainer` calls the prediction hook and passes its result to `EstimatorForm`. The form renders fields and calls the supplied submit callback; it does not know how the API works. `VehicleInventoryContainer` loads the listing data and passes it to `VehicleTable` for display. Shared components such as `AsyncState`, `MetricCard`, and `PageHeading` can be reused across multiple features.

## Project structure

```text
src/
  features/
    dashboard/       Dashboard container and market summary
    estimator/       Estimator container and presentational form
    vehicles/        Listing container and presentational table
    analytics/       Administrator model metrics
    history/         Standard-user prediction history
    notifications/   Administrator activity feed
  shared/
    api/             TypeScript contracts and mock API adapter
    components/      AsyncState, MetricCard, PageHeading
    hooks/           Async resource, notification, and prediction hooks
  state/             Context API provider and reducer
  App.tsx            App shell and role-based navigation
  App.css            Application styles
docs/
  architecture.svg   Ready-to-view system diagram
  architecture.mmd   Editable Mermaid source
  technical-report.md
  defense-guide.md
```

## State management and async flow

Feature hooks call the mock API adapter. They expose `loading`, `success`, and `error` states. The `EstimatorContainer` submits a typed vehicle input; on success, the prediction is dispatched to the Context API reducer so the dashboard and valuation history can read it. The reducer applies named actions and returns a new state object.

## Architectural evaluation

The project uses feature-based architecture with container/presentational separation. Context API and `useReducer` are sufficient for the small cross-feature state in this prototype. An alternative is Redux Toolkit, which offers a more standardized store and tooling for larger applications with complex updates and side effects. A technical-layer folder structure is another option, but it can spread each feature across several directories.

For a production dissertation system, the mock adapter would be replaced by a REST backend serving market data and model inference. Authentication, authorization, image storage, data validation, persistence, and model evaluation would be implemented outside this frontend prototype.

## Connect to your GitHub repository

Create an empty repository on GitHub, then run these commands in a terminal opened at the project folder. Replace `YOUR-USERNAME` with your GitHub username:

```bash
git init -b main
git add .
git commit -m "Add AutoValue Lab frontend"
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

If `origin` already exists, use `git remote set-url origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git` instead of `git remote add origin ...`.
