import { useCallback, useEffect, useState } from "react";
import { mockApi } from "../api/mockApi";
import type {
  AsyncStatus,
  DashboardSummary,
  ModelMetrics,
  NotificationItem,
  PricePrediction,
  VehicleInput,
  VehicleListing,
} from "../api/types";
import { useAppState } from "../../state/AppContext";

type ResourceState<T> = {
  data: T | null;
  status: AsyncStatus;
  error: string;
};

function useResource<T>(request: () => Promise<T>) {
  const [attempt, setAttempt] = useState(0);
  const [resource, setResource] = useState<ResourceState<T>>({
    data: null,
    status: "loading",
    error: "",
  });

  useEffect(() => {
    let active = true;
    setResource((current) => ({ ...current, status: "loading", error: "" }));

    request()
      .then((data) => {
        if (active) setResource({ data, status: "success", error: "" });
      })
      .catch(() => {
        if (active) {
          setResource({
            data: null,
            status: "error",
            error: "The data could not be loaded. Please try again.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [attempt, request]);

  const retry = useCallback(() => {
    setResource((current) => ({ ...current, status: "loading", error: "" }));
    setAttempt((current) => current + 1);
  }, []);

  return { ...resource, retry };
}

const loadDashboard = () => mockApi.getDashboardSummary();
const loadVehicles = () => mockApi.getVehicles();
const loadModelMetrics = () => mockApi.getModelMetrics();

export function useDashboardData() {
  return useResource<DashboardSummary>(loadDashboard);
}

export function useModelMetrics() {
  return useResource<ModelMetrics>(loadModelMetrics);
}

export function useVehicleData() {
  const { state, dispatch } = useAppState();
  const [status, setStatus] = useState<AsyncStatus>(
    state.vehiclesLoaded ? "success" : "loading",
  );
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (state.vehiclesLoaded) return;
    let active = true;
    setStatus("loading");
    mockApi
      .getVehicles()
      .then((vehicles: VehicleListing[]) => {
        if (!active) return;
        dispatch({ type: "vehicles/load", vehicles });
        setStatus("success");
      })
      .catch(() => {
        if (active) {
          setError("Vehicle listings could not be loaded.");
          setStatus("error");
        }
      });
    return () => {
      active = false;
    };
  }, [attempt, dispatch, state.vehiclesLoaded]);

  const retry = useCallback(() => {
    setError("");
    setStatus("loading");
    setAttempt((current) => current + 1);
  }, []);

  return { vehicles: state.vehicles, status, error, retry };
}

export function useNotificationData() {
  const { state, dispatch } = useAppState();
  const [status, setStatus] = useState<AsyncStatus>(
    state.notificationsLoaded ? "success" : "loading",
  );
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (state.notificationsLoaded) return;
    let active = true;
    mockApi
      .getNotifications()
      .then((items: NotificationItem[]) => {
        if (!active) return;
        dispatch({ type: "notifications/load", notifications: items });
        setStatus("success");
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
  }, [attempt, dispatch, state.notificationsLoaded]);

  const retry = useCallback(() => {
    setError("");
    setStatus("loading");
    setAttempt((current) => current + 1);
  }, []);

  return {
    notifications: state.notifications,
    status,
    error,
    retry,
  };
}

export function usePricePrediction() {
  const { dispatch } = useAppState();
  const [result, setResult] = useState<PricePrediction | null>(null);
  const [status, setStatus] = useState<AsyncStatus>("idle");
  const [error, setError] = useState("");

  const predict = useCallback(
    async (vehicle: VehicleInput) => {
      setStatus("loading");
      setError("");
      setResult(null);
      try {
        const prediction = await mockApi.predictPrice(vehicle);
        setResult(prediction);
        setStatus("success");
        dispatch({ type: "prediction/add", prediction });
      } catch {
        setError("The valuation service is unavailable. Please try again.");
        setStatus("error");
      }
    },
    [dispatch],
  );

  return { result, status, error, predict };
}
