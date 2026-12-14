import { useMemo, useState, type FormEvent } from "react";
import { DashboardPage } from "./features/dashboard/DashboardPage";
import { TasksPage } from "./features/tasks/TasksPage";
import { NotificationsPage } from "./features/notifications/NotificationsPage";
import type { Task, ViewId } from "./shared/api/types";
import { useNotificationData } from "./shared/hooks/useAppData";
import { AppProvider, useAppState } from "./state/AppContext";
import "./App.css";

type DialogKind =
  | "task"
  | "project"
  | "help"
  | "settings"
  | "profile"
  | "search"
  | "workspace"
  | null;
const navigation: { id: ViewId; label: string; icon: string }[] = [
  { id: "dashboard", label: "Overview", icon: "⌂" },
  { id: "tasks", label: "Tasks", icon: "□" },
  { id: "notifications", label: "Activity", icon: "↗" },
];

function Workspace() {
  const { state, dispatch } = useAppState();
  const {
    notifications,
    status: notificationStatus,
    error: notificationError,
  } = useNotificationData();
  const [dialog, setDialog] = useState<DialogKind>(null);
  const [search, setSearch] = useState("");
  const [profileName, setProfileName] = useState("Alex Smith");
  const [darkMode, setDarkMode] = useState(false);
  const [compactMode, setCompactMode] = useState(false);
  const [range, setRange] = useState<"This week" | "This month">("This week");
  const unread = notifications.filter((item) => item.unread).length;
  const initials = profileName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const pageTitle =
    navigation.find((item) => item.id === state.activeView)?.label ??
    "Overview";
  const matches = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return [];
    return [
      ...state.tasks
        .filter((task) =>
          `${task.title} ${task.project}`.toLowerCase().includes(query),
        )
        .map((task) => ({
          label: task.title,
          detail: task.project,
          action: () => {
            dispatch({ type: "project/select", name: task.project });
            setDialog(null);
          },
        })),
      ...state.projects
        .filter((project) => project.toLowerCase().includes(query))
        .map((project) => ({
          label: project,
          detail: "Project",
          action: () => {
            dispatch({ type: "project/select", name: project });
            setDialog(null);
          },
        })),
    ].slice(0, 6);
  }, [search, state.tasks, state.projects, dispatch]);

  function createProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    if (!name || state.projects.includes(name)) return;
    dispatch({ type: "project/create", name });
    setDialog(null);
  }

  function createTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const task: Task = {
      id: Date.now(),
      title: String(data.get("title")).trim(),
      project: String(data.get("project")),
      dueDate: String(data.get("dueDate") || "No date"),
      priority: data.get("priority") as Task["priority"],
      completed: false,
    };
    if (!task.title) return;
    dispatch({ type: "task/create", task });
    setDialog(null);
  }

  return (
    <div
      className={`app-shell ${darkMode ? "theme-dark" : ""} ${compactMode ? "theme-compact" : ""}`}
    >
      <aside className="sidebar">
        <button
          className="brand"
          onClick={() => dispatch({ type: "view/change", view: "dashboard" })}
        >
          <span className="brand-mark">t</span>
          <span>taskflow</span>
        </button>
        <button
          className="workspace-switcher"
          onClick={() => setDialog("workspace")}
        >
          <span className="workspace-avatar">A</span>
          <span>
            <strong>Acme Studio</strong>
            <small>Personal workspace</small>
          </span>
          <span className="chevron">⌄</span>
        </button>
        <p className="nav-caption">MENU</p>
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
              {item.id === "notifications" && unread > 0 && (
                <span className="nav-badge">{unread}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="projects-heading">
          <span>PROJECTS</span>
          <button
            aria-label="Create project"
            title="Create project"
            onClick={() => setDialog("project")}
          >
            ＋
          </button>
        </div>
        <nav className="project-nav" aria-label="Projects">
          {state.projects.map((project, index) => (
            <button
              className={`project-link ${state.selectedProject === project ? "project-link-active" : ""}`}
              key={project}
              onClick={() =>
                dispatch({ type: "project/select", name: project })
              }
            >
              <span className={`project-nav-dot project-dot-${index % 4}`} />
              {project}
              <span className="project-arrow">↗</span>
            </button>
          ))}
          <button
            className="add-project-link"
            onClick={() => setDialog("project")}
          >
            ＋ Add project
          </button>
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card">
            <strong>A hand when you need it</strong>
            <p>Quick tips for getting around TaskFlow.</p>
            <button onClick={() => setDialog("help")}>
              Open help guide <span>↗</span>
            </button>
          </div>
          <button
            className="nav-item settings-link"
            onClick={() => setDialog("settings")}
          >
            <span className="nav-icon">⚙</span>Settings
          </button>
          <div className="user-profile">
            <button
              className="user-profile-main"
              onClick={() => setDialog("profile")}
            >
              <span className="user-avatar">{initials}</span>
              <span>
                <strong>{profileName}</strong>
                <small>alex@acme.studio</small>
              </span>
            </button>
            <button
              className="profile-menu-button"
              aria-label="Profile options"
              onClick={() => setDialog("profile")}
            >
              ···
            </button>
          </div>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs">
            <span>Acme Studio</span>
            <span className="crumb-divider">/</span>
            <strong>{state.selectedProject ?? pageTitle}</strong>
          </div>
          <div className="topbar-actions">
            <button
              className="search-button"
              onClick={() => setDialog("search")}
            >
              <span>⌕</span> Search <kbd>⌘ K</kbd>
            </button>
            <button
              className="icon-button"
              aria-label="Help"
              title="Help"
              onClick={() => setDialog("help")}
            >
              ?
            </button>
            <button
              className="top-avatar"
              aria-label="Open profile"
              onClick={() => setDialog("profile")}
            >
              {initials}
            </button>
          </div>
        </header>
        <div className="page-content">
          {state.activeView === "dashboard" && (
            <DashboardPage
              userName={profileName.split(" ")[0]}
              openDialog={setDialog}
              range={range}
              setRange={setRange}
            />
          )}
          {state.activeView === "tasks" && <TasksPage openDialog={setDialog} />}
          {state.activeView === "notifications" && (
            <NotificationsPage
              notifications={notifications}
              status={notificationStatus}
              error={notificationError}
            />
          )}
        </div>
        <footer className="footer">
          <span>TaskFlow · Workspace overview</span>
          <button onClick={() => setDialog("help")}>Help & shortcuts</button>
        </footer>
      </main>
      {dialog && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setDialog(null);
          }}
        >
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
          >
            <div className="modal-heading">
              <h2 id="modal-title">
                {
                  {
                    task: "Create a task",
                    project: "Create a project",
                    help: "TaskFlow quick guide",
                    settings: "Settings",
                    profile: "Your profile",
                    search: "Search this workspace",
                    workspace: "Workspace details",
                  }[dialog]
                }
              </h2>
              <button
                className="modal-close"
                aria-label="Close"
                onClick={() => setDialog(null)}
              >
                ×
              </button>
            </div>
            {dialog === "project" && (
              <form className="modal-form" onSubmit={createProject}>
                <label>
                  Project name
                  <input
                    name="name"
                    placeholder="e.g. Website refresh"
                    autoFocus
                    required
                  />
                </label>
                <p className="form-note">
                  The project will appear in the sidebar and can be selected to
                  view its tasks.
                </p>
                <div className="modal-actions">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => setDialog(null)}
                  >
                    Cancel
                  </button>
                  <button className="primary-button">Create project</button>
                </div>
              </form>
            )}
            {dialog === "task" && (
              <form className="modal-form" onSubmit={createTask}>
                <label>
                  Task name
                  <input
                    name="title"
                    placeholder="What needs to be done?"
                    autoFocus
                    required
                  />
                </label>
                <div className="form-row">
                  <label>
                    Project
                    <select
                      name="project"
                      defaultValue={state.selectedProject ?? state.projects[0]}
                    >
                      {state.projects.map((project) => (
                        <option key={project}>{project}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Due date
                    <input name="dueDate" placeholder="e.g. Friday" />
                  </label>
                </div>
                <label>
                  Priority
                  <select name="priority" defaultValue="Medium">
                    <option>High</option>
                    <option>Medium</option>
                    <option>Low</option>
                  </select>
                </label>
                <div className="modal-actions">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => setDialog(null)}
                  >
                    Cancel
                  </button>
                  <button className="primary-button">Add task</button>
                </div>
              </form>
            )}
            {dialog === "help" && (
              <div className="modal-copy">
                <p>
                  <strong>Start with Overview</strong> to see project progress
                  and tasks that need attention.
                </p>
                <p>
                  <strong>Use Tasks</strong> to filter work, add tasks, and mark
                  completed items. Changes update the overview.
                </p>
                <p>
                  <strong>Open a project</strong> from the sidebar to see tasks
                  for that project. Use the plus button to add another project.
                </p>
                <button
                  className="primary-button"
                  onClick={() => {
                    dispatch({ type: "view/change", view: "tasks" });
                    setDialog(null);
                  }}
                >
                  Go to tasks
                </button>
              </div>
            )}
            {dialog === "settings" && (
              <div className="settings-options">
                <label>
                  <span>
                    <strong>Dark appearance</strong>
                    <small>Use a darker workspace background</small>
                  </span>
                  <input
                    type="checkbox"
                    checked={darkMode}
                    onChange={(event) => setDarkMode(event.target.checked)}
                  />
                </label>
                <label>
                  <span>
                    <strong>Compact layout</strong>
                    <small>Reduce spacing between cards and rows</small>
                  </span>
                  <input
                    type="checkbox"
                    checked={compactMode}
                    onChange={(event) => setCompactMode(event.target.checked)}
                  />
                </label>
                <p className="form-note">
                  These preferences apply immediately in this session.
                </p>
              </div>
            )}
            {dialog === "profile" && (
              <form
                className="modal-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  const data = new FormData(event.currentTarget);
                  const name = String(data.get("name")).trim();
                  if (name) setProfileName(name);
                  setDialog(null);
                }}
              >
                <label>
                  Display name
                  <input
                    name="name"
                    defaultValue={profileName}
                    autoFocus
                    required
                  />
                </label>
                <label>
                  Email
                  <input value="alex@acme.studio" readOnly />
                </label>
                <div className="modal-actions">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => setDialog(null)}
                  >
                    Cancel
                  </button>
                  <button className="primary-button">Save profile</button>
                </div>
              </form>
            )}
            {dialog === "search" && (
              <div className="modal-form">
                <label>
                  Search tasks and projects
                  <input
                    autoFocus
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Type a name or keyword"
                  />
                </label>
                <div className="search-results">
                  {search.trim() && matches.length === 0 && (
                    <p className="form-note">No matching tasks or projects.</p>
                  )}
                  {matches.map((match, index) => (
                    <button
                      key={`${match.label}-${index}`}
                      onClick={match.action}
                    >
                      <strong>{match.label}</strong>
                      <small>{match.detail}</small>
                      <span>↗</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {dialog === "workspace" && (
              <div className="modal-copy">
                <p>
                  <strong>Acme Studio</strong> is a sample workspace for this
                  frontend assignment.
                </p>
                <p>
                  Projects, tasks, and notifications are stored in local
                  application state and reset when the page reloads.
                </p>
                <button
                  className="secondary-button"
                  onClick={() => setDialog("settings")}
                >
                  Workspace settings
                </button>
              </div>
            )}
          </section>
        </div>
      )}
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
