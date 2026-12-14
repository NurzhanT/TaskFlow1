import { useEffect, useState } from "react";
import { mockApi } from "../api/mockApi";
import type { AsyncStatus, DashboardSummary } from "../api/types";
import { useAppState } from "../../state/AppContext";

export function useTaskData() {
  const { state, dispatch } = useAppState();
  const [status, setStatus] = useState<AsyncStatus>(
    state.tasksLoaded ? "success" : "loading",
  );
  const [error, setError] = useState("");

  useEffect(() => {
    if (state.tasksLoaded) return;
    let active = true;
    setStatus("loading");
    mockApi
      .getTasks()
      .then((tasks) => {
        if (active) {
          dispatch({ type: "tasks/load", tasks });
          setStatus("success");
        }
      })
      .catch(() => {
        if (active) {
          setError("Tasks could not be loaded.");
          setStatus("error");
        }
      });
    return () => {
      active = false;
    };
  }, [dispatch, state.tasksLoaded]);

  return {
    tasks: state.tasks,
    status,
    error,
    retry: () => {
      setError("");
      setStatus("loading");
      mockApi
        .getTasks()
        .then((tasks) => {
          dispatch({ type: "tasks/load", tasks });
          setStatus("success");
        })
        .catch(() => {
          setError("Tasks could not be loaded.");
          setStatus("error");
        });
    },
  };
}

export function useDashboardData() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [status, setStatus] = useState<AsyncStatus>("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    mockApi
      .getDashboardSummary()
      .then((data) => {
        if (active) {
          setSummary(data);
          setStatus("success");
        }
      })
      .catch(() => {
        if (active) {
          setError("Dashboard data could not be loaded.");
          setStatus("error");
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return { summary, status, error };
}

export function useNotificationData() {
  const { state, dispatch } = useAppState();
  const [status, setStatus] = useState<AsyncStatus>(
    state.notificationsLoaded ? "success" : "loading",
  );
  const [error, setError] = useState("");

  useEffect(() => {
    if (state.notificationsLoaded) return;
    let active = true;
    mockApi
      .getNotifications()
      .then((items) => {
        if (active) {
          dispatch({ type: "notifications/load", notifications: items });
          setStatus("success");
        }
      })
      .catch(() => {
        if (active) {
          setError("Notifications could not be loaded.");
          setStatus("error");
        }
      });
    return () => {
      active = false;
    };
  }, [dispatch, state.notificationsLoaded]);

  return { notifications: state.notifications, status, error };
}
