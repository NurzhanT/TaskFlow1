import { useMemo, useState } from "react";
import type { Task } from "../../shared/api/types";
import { useTaskData } from "../../shared/hooks/useAppData";
import { useAppState } from "../../state/AppContext";

type Filter = "All tasks" | "In progress" | "Completed";

export function TasksPage({
  openDialog,
}: {
  openDialog: (dialog: "task") => void;
}) {
  const { tasks, status, error, retry } = useTaskData();
  const { state, dispatch } = useAppState();
  const [filter, setFilter] = useState<Filter>("All tasks");
  const visibleTasks = useMemo(
    () =>
      tasks.filter(
        (task) =>
          (!state.selectedProject || task.project === state.selectedProject) &&
          (filter === "All tasks" ||
            (filter === "Completed" ? task.completed : !task.completed)),
      ),
    [tasks, filter, state.selectedProject],
  );
  const toggle = (task: Task) => dispatch({ type: "task/toggle", id: task.id });

  return (
    <div className="page-stack">
      <section className="welcome-row">
        <div>
          <p className="eyebrow">WORKSPACE / TASKS</p>
          <h1>
            {state.selectedProject ?? "Tasks"}{" "}
            <span className="title-count">{visibleTasks.length}</span>
          </h1>
          <p className="muted">Organize priorities and keep work moving.</p>
        </div>
        <button className="primary-button" onClick={() => openDialog("task")}>
          ＋ Create task
        </button>
      </section>
      <section className="panel tasks-panel">
        <div className="panel-heading">
          <div>
            <h2>{state.selectedProject ?? "All tasks"}</h2>
            <p className="muted">
              {state.selectedProject
                ? "Tasks in this project"
                : "A shared view of your team’s work"}
            </p>
          </div>
          <div className="filter-tabs">
            {(["All tasks", "In progress", "Completed"] as Filter[]).map(
              (item) => (
                <button
                  key={item}
                  className={filter === item ? "filter-active" : ""}
                  onClick={() => setFilter(item)}
                >
                  {item}
                </button>
              ),
            )}
          </div>
        </div>
        {status === "loading" && (
          <div className="empty-state">
            <span className="spinner" />
            <strong>Loading tasks</strong>
            <p>Getting the latest work from the API…</p>
          </div>
        )}
        {status === "error" && (
          <div className="empty-state">
            <strong>We couldn’t load your tasks</strong>
            <p>{error}</p>
            <button className="secondary-button" onClick={retry}>
              Try again
            </button>
          </div>
        )}
        {status === "success" && (
          <div className="task-table">
            <div className="task-table-head">
              <span>TASK</span>
              <span>PROJECT</span>
              <span>DUE DATE</span>
              <span>PRIORITY</span>
              <span>STATUS</span>
            </div>
            {visibleTasks.map((task) => (
              <div
                className={`task-table-row ${task.completed ? "is-complete" : ""}`}
                key={task.id}
              >
                <button
                  className={`check-button ${task.completed ? "checked" : ""}`}
                  aria-label={
                    task.completed
                      ? "Mark task as incomplete"
                      : "Mark task as complete"
                  }
                  onClick={() => toggle(task)}
                >
                  {task.completed ? "✓" : ""}
                </button>
                <strong className="table-task-title">{task.title}</strong>
                <span className="table-project">{task.project}</span>
                <span className="table-date">{task.dueDate}</span>
                <span
                  className={`priority-label ${task.priority.toLowerCase()}`}
                >
                  {task.priority}
                </span>
                <span
                  className={`table-status ${task.completed ? "done" : ""}`}
                >
                  {task.completed ? "Completed" : "In progress"}
                </span>
              </div>
            ))}
            {!visibleTasks.length && (
              <div className="empty-state">No tasks in this view.</div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
