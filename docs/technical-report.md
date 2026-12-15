# Design and Implementation of a Modular Frontend Application Architecture

## AutoValue Lab: Used-Car Price Valuation Interface

**Dissertation topic:** Development of a Deep Learning Framework for Used Car Price Prediction Using Vehicle Images and Market Data  
**Technology:** React, TypeScript, Vite  
**Architecture:** Feature-based modules with container/presentational separation  
**State management:** Context API and `useReducer`  
**Data source:** Asynchronous mock API

## 1. Introduction

AutoValue Lab is a frontend prototype for a used-car valuation platform related to the dissertation topic of price prediction from vehicle images and market data. The purpose of the assignment is to demonstrate a modular single-page application architecture, not to train or deploy a deep-learning model. The prototype lets a standard user submit vehicle attributes and optionally select an image, then displays a simulated price range. An administrator can inspect the sample vehicle dataset and illustrative model-monitoring metrics.

This distinction is important. The interface does not upload image pixels, call an inference server, or calculate measured model accuracy. The mock API returns sample records after a delay and uses a simple illustrative calculation so that the frontend can demonstrate asynchronous behavior. The architecture has a clear API boundary where a real REST backend and a trained inference service could be connected later.

The implementation focuses on the following goals:

1. Organize the application into independently understandable user-facing features.
2. Separate data loading and business coordination from form and table presentation.
3. Demonstrate shared state and predictable state updates.
4. Show loading, success, and error states for asynchronous requests.
5. Provide separate standard-user and administrator experiences for the demonstration.

## 2. Functional requirements

The interface supports two demonstration roles. A standard user can review a dashboard, estimate a vehicle price, browse market listings, and see valuation history created during the current session. An administrator can use the dashboard and estimator, inspect the vehicle dataset, review model analytics, and open an activity feed. The role selector is a UI demonstration only; it is not secure authentication or authorization.

The price estimator accepts make, model, year, mileage, fuel type, transmission, and an optional image file. When the user submits the form, the interface displays a loading state, then a sample estimated price, a lower and upper range, and a confidence value. Selecting an image changes the demo confidence indicator, but image content is not analyzed. This behavior is labeled clearly in the UI so that the mock result is not mistaken for real deep-learning inference.

The dashboard contains sample market indicators and a weekly valuation chart. Market listings display structured vehicle attributes such as year, mileage, fuel, location, and asking price. The administrator model analytics page shows illustrative version, error, dataset-size, and image-count values. Activity items can be marked read individually or all at once.

These areas satisfy the requirement to implement multiple independent features. The project contains Dashboard, Estimator, Vehicles, Analytics, History, and Notifications modules. Each module has its own screen responsibilities and uses shared code only for common concerns such as data loading, metrics, and headings.

## 3. Architecture and component responsibilities

The application uses feature-based organization. The `features` directory contains folders for `dashboard`, `estimator`, `vehicles`, `analytics`, `history`, and `notifications`. `App.tsx` provides the application shell and role-based navigation. It chooses which feature to display based on the current role and active view. The `state` directory contains the Context API provider and reducer. Shared data contracts, mock API functions, hooks, and reusable presentation components live in `shared`.

The implementation also demonstrates the container/presentational component pattern. A container coordinates data and behavior, while a presentational component focuses on rendering and user input. `EstimatorContainer` calls the price-prediction hook and passes `isLoading` and a submit callback to `EstimatorForm`. The form collects values and invokes that callback; it does not know how an API request is performed. `VehicleInventoryContainer` loads records and passes them to `VehicleTable`, which only displays the listing rows. `DashboardPage` coordinates its dashboard data and composes shared cards, chart markup, and status presentation.

The shared `components` directory is intentionally populated. `AsyncState` displays loading and error messages and can show a retry button. `MetricCard` renders one labeled metric. `PageHeading` provides a consistent title, description, and optional action. Each component has a narrow responsibility and can be reused in multiple feature modules.

Data flow is one-directional. A feature container calls a custom hook. The hook calls the mock API and returns data, status, and retry behavior. On success, shared records or predictions are dispatched to the reducer where they need to be available across screens. React rerenders components that consume the changed Context value. Typed actions such as `prediction/add` and `role/change` make state transitions explicit.

## 4. Asynchronous state management

The mock API in `shared/api/mockApi.ts` returns promises after a delay. It exposes operations for dashboard summary data, vehicle listings, notifications, model metrics, and price estimates. A query parameter, `?simulateError=1`, makes the demo service reject requests. This allows the loading and error paths to be shown without a live backend.

The reusable `AsyncState` component handles the shared presentation for loading and error outcomes. Feature hooks own request behavior and expose a typed status: `loading`, `success`, or `error`. The estimator has an additional `idle` state before the first submission. On successful prediction, the hook adds the prediction to shared Context state. The dashboard can show recent valuations and the standard-user history page can list the same prediction.

The reducer applies changes by returning a new state object. For example, adding a prediction creates a new predictions array rather than mutating the previous array. This makes updates predictable and lets separate screens display consistent results. A failed request does not create a prediction; the estimator shows an error and the user can retry.

To demonstrate the full lifecycle, the application should be opened normally first. The dashboard or market listing shows its loading state briefly and then the returned data. On the estimator page, submitting a vehicle shows the longer prediction-loading state before the result appears. Adding `?simulateError=1` to the local URL and refreshing demonstrates a request failure. Removing that parameter restores the success path.

## 5. Global state and role-specific views

Context API with `useReducer` stores the active view, selected role, loaded vehicle records, session predictions, and notifications. This is a small shared state suitable for the assignment. The role selector changes the application view to the dashboard and updates the available navigation items. Standard users receive a valuation-history section, while administrators receive model analytics and activity sections.

The role mechanism is deliberately described as a demo role selector. It demonstrates how the interface can show different feature sets, but does not protect data. In production, the server must authenticate users and authorize access to administrator endpoints. Hiding a menu item in React alone is not a security control.

The global Context is also used for cross-feature communication. When an estimate succeeds, the prediction is saved in application state. The dashboard’s recent-valuation section and the history page read from this shared state. Marking an activity item read updates the unread count in the application shell.

## 6. Architectural evaluation and alternatives

Feature-based architecture keeps related screen behavior close together. A developer can find estimator form and coordination logic in the estimator feature, while reusable hooks and API contracts remain outside it. This reduces unnecessary dependencies between unrelated screens and supports independent feature work.

One alternative is a technical-layer architecture with folders such as `components`, `services`, and `pages`. This can be effective for a small application, but a feature may become distributed across several folders as it grows. Feature-based folders make it easier to identify which files belong to a product capability. The project still uses shared technical layers for truly reusable code, rather than duplicating common behavior inside every feature.

Another alternative for global state is Redux Toolkit. It provides standardized store patterns, middleware, and developer tools that can help when the application has many state transitions, persistence requirements, or complex side effects. Context API with `useReducer` is easier to explain and adequate for the limited shared state in this prototype. A single Context may cause broad rerenders if the application grows. Future improvements could split state by domain or move to Redux Toolkit.

The container/presentational pattern is another deliberate decision. Keeping API orchestration in containers lets the form and table components remain focused on rendering and user interaction. This improves reuse and makes UI changes less likely to affect API behavior. The trade-off is additional files and component boundaries, which may be excessive for a very small screen. In this project, the pattern is useful because it is a learning objective and makes responsibilities explicit.

## 7. Scalability, limitations, and future work

The current implementation uses fixed sample data in browser memory. Estimates, role selection, and read states reset after refresh. The price formula is illustrative, and the displayed model metrics are not measured. There is no actual image processing, REST server, trained model, persistent database, real account login, or access-control system.

For a full dissertation platform, the mock API adapter would be replaced with a REST client. The backend would validate vehicle attributes, store uploaded images, prepare market features, call a versioned prediction service, and return the estimate with model metadata. The user interface should distinguish model confidence and price interval from a single point estimate. Evaluation metrics such as MAE should be calculated on a documented held-out dataset, not hard-coded into the frontend.

The frontend could add route-based navigation, pagination, server-side filtering, persistent prediction history, image previews, accessible form validation, and request cancellation. The administrator module could display real dataset quality checks, model version history, and drift indicators. Role permissions should be enforced by the backend and reflected in the UI from authenticated user claims.

## 8. Technology decisions and conclusion

React was selected because its component model supports feature pages and reusable shared UI. TypeScript describes vehicle, listing, prediction, metric, role, and async-state data shapes. Vite provides the development server and build configuration. Context API and `useReducer` provide a lightweight predictable global state for the prototype.

AutoValue Lab demonstrates a modular frontend architecture for the dissertation domain while keeping the mock nature of its prediction behavior explicit. Independent features, container/presentational boundaries, shared components and hooks, typed API contracts, role-specific navigation, and asynchronous states provide concrete material for the architecture diagram, demonstration, and oral defense. The architecture establishes clear extension points for connecting market data and a real deep-learning inference service later.
