# Design and Implementation of a Modular Frontend Application Architecture

**Project:** TaskFlow project management dashboard  
**Technology:** React, TypeScript, Vite  
**State management:** Context API and `useReducer`  
**API:** Delayed browser mock API

## 1. Introduction and objectives

This report describes TaskFlow, a small single-page application prototype for project and task coordination. The goal is to demonstrate how a frontend can be divided into independent functional areas while keeping shared concerns, such as state and data access, reusable. The implementation focuses on three features: a dashboard, task management, and notifications. Together, these features demonstrate modular UI, a data visualization, cross-feature communication, and asynchronous data retrieval.

The design is intended for a student-scale assignment rather than production deployment. It uses a mock API so the complete interaction can be run locally without backend credentials or a separate server. The mock adapter has the same asynchronous interface a real REST client can expose, which makes the transition to a backend straightforward. The application currently uses sample records and does not persist changes after a page reload.

The main design goals are:

1. Keep feature code grouped by user-facing capability.
2. Separate rendering and interaction from data access.
3. Make shared task and notification changes visible in more than one feature.
4. Represent loading, success, and failure explicitly.
5. Keep the architecture simple enough to explain and extend.

## 2. Functional requirements and scope

TaskFlow represents a workspace where a user can review progress, manage tasks, and receive activity updates. The dashboard summarizes active projects, open tasks, completion, and team size. It displays an activity chart with a selectable time range and a short list of priorities. The Tasks feature supports creating tasks, filtering by completion state or project, and marking tasks complete or incomplete. The Projects area allows project creation and opens a project-specific task view. The Notifications feature displays recent activity, shows unread items, and allows one or all items to be marked as read. Workspace controls include search, profile-name editing, display preferences, and an in-app help guide.

These capabilities satisfy the requirement to implement at least three independent functional features. The dashboard and task list share task data: when a task is toggled in the Tasks feature, the global state updates and the dashboard's completion count changes. Notifications also contribute an unread count to the application shell. This provides a concrete example of communication between components that do not directly call each other.

Authentication and server-side persistence are not included. Projects and tasks can be created in the browser, but their data is held in application memory and resets after a reload. The assignment gives authentication and settings as possible functional modules, while the required implementation threshold is at least three independent features. This prototype selects the subset with the clearest demonstration of modularity and asynchronous state. In a larger implementation, authentication and settings would be separate feature modules with their own routes and services.

## 3. Architecture and component responsibilities

The application follows a feature-based React structure. `App.tsx` owns the application shell, sidebar navigation, and selection of the active feature. It does not contain the feature's data fetching rules. The `features` directory groups page-level components by capability: `dashboard`, `tasks`, and `notifications`. Each feature can be developed with limited knowledge of the internal UI of the others.

Shared concerns are held outside feature folders. `shared/api/types.ts` defines TypeScript contracts for tasks, notifications, dashboard summary data, and asynchronous status. `shared/api/mockApi.ts` supplies asynchronous API functions. `shared/hooks/useAppData.ts` coordinates calls to that adapter and exposes data, status, and retry information to UI components. `state/AppContext.tsx` contains the application-wide state and reducer. The reducer handles navigation, loading task and notification data, toggling task completion, and marking notifications as read.

The data flow is one-directional. A feature component calls a shared hook. The hook calls the API adapter and dispatches successful shared data into the reducer. React rerenders components that read the changed context. A user action in the UI dispatches a typed action; the reducer returns a new state object instead of mutating the old one. This makes the state changes predictable and provides a clear place to explain cross-feature updates.

The Context API is used at the application boundary through `AppProvider`. This prevents feature pages from passing task arrays and callbacks through many intermediate components. The current state is small, so one provider and reducer remain understandable. The architecture diagram is stored in `docs/architecture.mmd` and rendered in the README using Mermaid.

## 4. Implementation and asynchronous state management

The mock API exposes asynchronous functions for tasks, notifications, and dashboard summary data. Each function returns a promise after a short delay to model network latency. The UI therefore does not treat data as immediately available. The mock adapter also supports an error demonstration: adding `?simulateError=1` to the local URL makes requests reject, allowing the loading and error branches to be observed without changing source code.

The shared hooks translate asynchronous outcomes into explicit UI states. On the initial request, the feature displays a loading indicator or message. On success, the task table, summary values, chart, or notification rows are rendered. On failure, the screen shows a clear error message. The Tasks page also offers a retry action. The success result for tasks is stored in Context so the Dashboard and Tasks pages use the same records rather than loading independent copies.

The state update sequence is:

1. A page calls its data hook when it mounts.
2. The hook requests the needed resource from the mock API.
3. The UI presents a loading state while the promise is pending.
4. The hook dispatches the result to the reducer, or records an error.
5. React renders the success or error state from the updated data.

This pattern keeps data access out of presentational markup and makes the asynchronous behavior visible. If the backend later returns HTTP responses, the adapter can use `fetch`, check `response.ok`, parse JSON, and map server data to the existing types. The feature components can remain largely unchanged as long as the hook contracts stay stable.

The hooks also keep loading concerns local to the resource that needs them. Dashboard summary data has its own status because it is independent of the task list. Task records are loaded into shared state once and reused by the two features that need them. Notification records are loaded by the application shell so the sidebar can display the unread badge even before the user opens the Notifications page. Each effect uses a cleanup flag so that a response arriving after unmount does not update an inactive component.

The reducer is deliberately limited to state transitions that matter across the interface. A local filter selection stays inside the Tasks page because no other feature needs it. By contrast, task completion belongs in shared state because both Tasks and Dashboard display task information. This distinction helps prevent the global store from becoming a place for every temporary UI detail. For example, whether the task filter is set to “Completed” is a local presentation choice; whether task 3 is completed is an application data change.

## 5. Architectural evaluation and alternatives

The main selected pattern is feature-based architecture with a small shared layer. Its strongest benefit is discoverability: a developer looking for task behavior can start in `features/tasks`, while reusable types, hooks, and API functions have clear shared locations. Feature code has fewer accidental dependencies on other feature screens. The reducer creates a single predictable path for shared changes.

One alternative is a traditional layered structure, such as `components`, `services`, and `pages`, where files are grouped by technical type. That structure can work well for small applications, but as the product grows it may spread one feature across many folders. A developer making a change to task management might need to search several separate component and service directories. The selected feature-based structure keeps related task UI closer together while still extracting genuinely shared code.

Another alternative is Redux Toolkit for global state. Redux Toolkit provides a standardized store, middleware support, and strong developer tooling. It becomes useful when state transitions become numerous, when state must be persisted or synchronized, or when debugging requires action history. For this assignment, Context API and `useReducer` require less setup and make the core idea easier to explain. The trade-off is that a single Context can trigger broad rerenders and can become difficult to maintain if unrelated state is accumulated in it. If TaskFlow grows, state can be split by domain or migrated to Redux Toolkit without replacing the feature folders or API adapter.

Potential maintainability issues include the mock API being in-memory, the absence of route-based navigation, and the use of one shared reducer for several domains. Fixed sample data cannot validate server permissions, pagination, or concurrent updates. These limits are explicit and bounded. A production version should add API validation, persistence, authentication, route-level code splitting, accessibility review, and error logging. It should also separate loading and error state more systematically if many resources are introduced.

The architecture also has a clear boundary for handling these changes. A real backend client can replace the mock adapter while retaining typed return values. A persistence layer can be introduced behind that client without asking a dashboard component to understand browser storage or database details. The reducer can be divided into task and notification contexts if unrelated updates begin causing unnecessary rerenders. Routes can replace the current active-view switch when deep links, browser history, and access control become important. These steps preserve the current feature boundaries while allowing the implementation details to evolve.

The current user interface uses buttons and semantic sections for its main actions, and the task checkboxes expose accessible labels. A production review should still examine keyboard navigation, focus movement after view changes, contrast, and announcement of asynchronous errors to assistive technologies. Responsive CSS reduces the sidebar to an icon rail on narrow screens and changes the task and project grids to fewer columns. This keeps the prototype usable on smaller windows, although a production design would test more device sizes and long translated labels.

## 6. Technology and design decisions

React was selected because the assignment explicitly supports it and its component model maps naturally to feature pages and reusable shared components. TypeScript makes API data shapes and reducer actions explicit. This reduces mistakes such as confusing a task identifier with notification data and improves editor support during future changes. Vite provides a compact development server and build setup, which keeps project configuration manageable.

Context API with `useReducer` was chosen because the application has a few cross-feature values and a small number of state transitions. A reducer is useful for explaining state changes as named actions, such as `task/toggle` and `notifications/readAll`. The mock API was selected so asynchronous operations can be demonstrated without requiring network services. The adapter is isolated so replacing the mock with REST calls does not require embedding request logic in feature components.

The interface uses a persistent sidebar and a content area that switches between feature pages. This makes module boundaries visible during the demonstration. The dashboard chart is built with CSS bars from typed weekly activity data, avoiding an additional chart dependency for a simple visualization. Responsive layout rules adapt the sidebar and content for narrower screens.

## 7. Conclusion

TaskFlow demonstrates a modular frontend architecture through three feature modules, shared TypeScript contracts, reusable asynchronous hooks, an API adapter, and a reducer-backed Context provider. It handles loading, successful data retrieval, and request failure, and it shows communication between independent components by sharing task completion and unread notification state.

The selected solution is intentionally small and explainable. Feature-based organization supports independent development, while Context API avoids the setup overhead of a larger state library at this scale. The main limitations are the lack of a production backend and persistent storage. These are suitable extension points rather than hidden behavior: the API adapter, feature folders, and state reducer provide clear places to add them.
