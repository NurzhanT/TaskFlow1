import { DashboardPage } from "./features/dashboard/DashboardPage";
import { EstimatorContainer } from "./features/estimator/EstimatorContainer";
import { VehicleInventoryContainer } from "./features/vehicles/VehicleInventoryContainer";
import { ModelAnalyticsPage } from "./features/analytics/ModelAnalyticsPage";
import { PredictionHistoryPage } from "./features/history/PredictionHistoryPage";
import { NotificationsPage } from "./features/notifications/NotificationsPage";
import type { ViewId } from "./shared/api/types";
import { useNotificationData } from "./shared/hooks/useAppData";
import { AppProvider, useAppState } from "./state/AppContext";
import "./App.css";

const userNavigation: { id: ViewId; label: string; icon: string }[] = [
  { id: "dashboard", label: "Overview", icon: "⌂" },
  { id: "estimator", label: "Price estimator", icon: "⌕" },
  { id: "vehicles", label: "Market listings", icon: "▤" },
  { id: "history", label: "My valuations", icon: "◷" },
];

const adminNavigation: { id: ViewId; label: string; icon: string }[] = [
  { id: "dashboard", label: "Overview", icon: "⌂" },
  { id: "estimator", label: "Price estimator", icon: "⌕" },
  { id: "vehicles", label: "Vehicle dataset", icon: "▤" },
  { id: "analytics", label: "Model analytics", icon: "▥" },
  { id: "notifications", label: "Activity", icon: "↗" },
];

function Workspace() {
  const { state, dispatch } = useAppState();
  const { notifications, status, error, retry } = useNotificationData();
  const navigation = state.role === "admin" ? adminNavigation : userNavigation;
  const pageTitle = navigation.find((item) => item.id === state.activeView)?.label ?? "Overview";
  const unreadCount = notifications.filter((item) => item.unread).length;
  const displayName = state.role === "admin" ? "System Administrator" : state.displayName;

  function editDisplayName() {
    if (state.role === "admin") return;
    const name = window.prompt("Enter your display name", state.displayName)?.trim();
    if (name) dispatch({ type: "profile/name", name });
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button
          className="brand"
          onClick={() => dispatch({ type: "view/change", view: "dashboard" })}
        >
          <span className="brand-mark">A</span>
          <span>AutoValue Lab</span>
        </button>

        <div className="workspace-switcher">
          <span className="workspace-avatar">AV</span>
          <span>
            <strong>Vehicle Price Research</strong>
            <small>Dissertation prototype</small>
          </span>
        </div>

        <p className="nav-caption">{state.role === "admin" ? "ADMIN CONSOLE" : "WORKSPACE"}</p>
        <nav className="main-nav" aria-label="Main navigation">
          {navigation.map((item) => (
            <button
              key={item.id}
              aria-label={item.label}
              className={`nav-item ${state.activeView === item.id ? "nav-active" : ""}`}
              onClick={() => dispatch({ type: "view/change", view: item.id })}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
              {item.id === "notifications" && unreadCount > 0 && (
                <span className="nav-badge">{unreadCount}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="research-note">
            <p className="eyebrow">RESEARCH SCOPE</p>
            <strong>Vehicle images + market data</strong>
            <p>The current prediction service is mocked for this assignment.</p>
          </div>
          <button className="user-profile user-profile-edit" onClick={editDisplayName} title="Edit display name">
            <span className="user-avatar">{state.role === "admin" ? "AD" : "AM"}</span>
            <span>
              <strong>{displayName}</strong>
              <small>{state.role === "admin" ? "Administrator" : "Standard user"}</small>
            </span>
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs">
            <span>AutoValue Lab</span>
            <span className="crumb-divider">/</span>
            <strong>{pageTitle}</strong>
          </div>
          <label className="role-switch-label">
            <span>Demo role</span>
            <select
              value={state.role}
              onChange={(event) =>
                dispatch({
                  type: "role/change",
                  role: event.target.value as "user" | "admin",
                })
              }
            >
              <option value="user">Standard user</option>
              <option value="admin">Administrator</option>
            </select>
          </label>
        </header>

        <div className="page-content">
          {state.activeView === "dashboard" && <DashboardPage />}
          {state.activeView === "estimator" && <EstimatorContainer />}
          {state.activeView === "vehicles" && <VehicleInventoryContainer />}
          {state.activeView === "analytics" && state.role === "admin" && <ModelAnalyticsPage />}
          {state.activeView === "history" && state.role === "user" && <PredictionHistoryPage />}
          {state.activeView === "notifications" && state.role === "admin" && (
            <NotificationsPage
              notifications={notifications}
              status={status}
              error={error}
              onRetry={retry}
            />
          )}
        </div>

        <footer className="footer">
          <span>AutoValue Lab · used-car valuation prototype</span>
          <span>Admin access is simulated for demonstration</span>
        </footer>
      </main>
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <Workspace />
    </AppProvider>
  );
}

export default App;
