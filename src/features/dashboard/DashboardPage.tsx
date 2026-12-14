import { useDashboardData, useTaskData } from "../../shared/hooks/useAppData";
import { useAppState } from "../../state/AppContext";
import type { Dispatch, SetStateAction } from "react";

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const monthWeeks = ["Wk 1", "Wk 2", "Wk 3", "Wk 4", "Wk 5", "Wk 6", "Wk 7"];

export function DashboardPage({
  userName,
  openDialog,
  range,
  setRange,
}: {
  userName: string;
  openDialog: (dialog: "task" | "project") => void;
  range: "This week" | "This month";
  setRange: Dispatch<SetStateAction<"This week" | "This month">>;
}) {
  const { state, dispatch } = useAppState();
  const { tasks, status: taskStatus, error: taskError } = useTaskData();
  const { summary, status, error } = useDashboardData();
  const completed = tasks.filter((task) => task.completed).length;
  const open = tasks.length - completed;

  return (
    <div className="page-stack dashboard-stack">
      <section className="welcome-row">
        <div>
          <p className="eyebrow">YOUR WORKSPACE · MONDAY</p>
          <h1>Good morning, {userName}.</h1>
          <p className="muted">A clear view of what needs your attention.</p>
        </div>
        <button className="primary-button" onClick={() => openDialog("task")}>
          ＋ Add task
        </button>
      </section>

      <section className="stat-grid" aria-label="Project summary">
        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-icon purple">▧</span>
            <span className="trend">↗ 12.8%</span>
          </div>
          <p className="stat-label">Active projects</p>
          <strong>{summary?.projects ?? "—"}</strong>
          <p className="stat-foot">Across your workspace</p>
        </article>
        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-icon blue">☷</span>
            <span className="trend">↗ 8.2%</span>
          </div>
          <p className="stat-label">Open tasks</p>
          <strong>{state.tasksLoaded ? open : "—"}</strong>
          <p className="stat-foot">{completed} completed this week</p>
        </article>
        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-icon green">◷</span>
            <span className="neutral-pill">On track</span>
          </div>
          <p className="stat-label">Completion rate</p>
          <strong>
            {tasks.length
              ? `${Math.round((completed / tasks.length) * 100)}%`
              : "—"}
          </strong>
          <p className="stat-foot">Your team is making progress</p>
        </article>
        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-icon orange">♙</span>
            <span className="trend">＋ 2 new</span>
          </div>
          <p className="stat-label">Team members</p>
          <strong>{summary?.teamMembers ?? "—"}</strong>
          <p className="stat-foot">Collaborating this month</p>
        </article>
      </section>

      <section className="content-grid">
        <article className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h2>Work rhythm</h2>
              <p className="muted">Tasks completed over time</p>
            </div>
            <button
              className="select-button"
              onClick={() =>
                setRange(range === "This week" ? "This month" : "This week")
              }
            >
              {range}⌄
            </button>
          </div>
          {status === "loading" && (
            <p className="inline-state">Loading activity…</p>
          )}
          {status === "error" && (
            <p className="inline-state error-text">{error}</p>
          )}
          {summary && (
            <div
              className="chart"
              role="img"
              aria-label={`${range} task activity chart`}
            >
              {summary.weeklyProgress.map((weekValue, index) => {
                const value =
                  range === "This week"
                    ? weekValue
                    : Math.min(100, Math.round(weekValue * 0.82 + 12));
                const label =
                  range === "This week" ? weekdays[index] : monthWeeks[index];
                return (
                  <div className="bar-column" key={label}>
                    <span className="bar-value">{value}</span>
                    <div className="bar-track">
                      <div
                        className={`bar ${index === 4 ? "bar-highlight" : ""}`}
                        style={{ height: `${value}%` }}
                      />
                    </div>
                    <span className="bar-label">{label}</span>
                  </div>
                );
              })}
            </div>
          )}
        </article>

        <article className="panel focus-panel">
          <div className="panel-heading">
            <div>
              <h2>Up next</h2>
              <p className="muted">Open tasks to keep moving</p>
            </div>
            <span className="count-badge">
              {
                tasks.filter(
                  (task) => !task.completed && task.dueDate === "Today",
                ).length
              }
            </span>
          </div>
          {tasks
            .filter((task) => !task.completed)
            .slice(0, 3)
            .map((task) => (
              <div className="focus-task" key={task.id}>
                <span
                  className={`priority-dot ${task.priority.toLowerCase()}`}
                />
                <div>
                  <strong>{task.title}</strong>
                  <span>{task.project}</span>
                </div>
                <span className="task-date">{task.dueDate}</span>
              </div>
            ))}
          {taskStatus === "loading" && (
            <p className="inline-state">Loading your tasks…</p>
          )}
          {taskStatus === "error" && (
            <p className="inline-state error-text">{taskError}</p>
          )}
          <button
            className="text-button"
            onClick={() => dispatch({ type: "view/change", view: "tasks" })}
          >
            View all tasks <span>→</span>
          </button>
        </article>
      </section>

      <section className="panel projects-panel">
        <div className="panel-heading">
          <div>
            <h2>Projects</h2>
            <p className="muted">Select a project to see its tasks</p>
          </div>
          <button className="text-button" onClick={() => openDialog("project")}>
            ＋ New project
          </button>
        </div>
        <div className="project-list">
          {state.projects.map((project, index) => {
            const percent = [72, 48, 31, 18][index % 4];
            return (
              <button
                className="project-row"
                key={project}
                onClick={() =>
                  dispatch({ type: "project/select", name: project })
                }
              >
                <span className={`project-mark project-mark-${index % 4}`}>
                  {project.charAt(0).toUpperCase()}
                </span>
                <span className="project-name">
                  <strong>{project}</strong>
                  <small>
                    {tasks.filter((task) => task.project === project).length}{" "}
                    tasks
                  </small>
                </span>
                <span className="project-progress">
                  <span className="progress-label">
                    <span>Progress</span>
                    <strong>{percent}%</strong>
                  </span>
                  <span className="progress-track">
                    <span style={{ width: `${percent}%` }} />
                  </span>
                </span>
                <span className="project-status">
                  Open project <b>↗</b>
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
