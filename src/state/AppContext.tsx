import {
  createContext,
  useContext,
  useMemo,
  useReducer,
  type Dispatch,
  type ReactNode,
} from "react";
import type {
  NotificationItem,
  PricePrediction,
  UserRole,
  ViewId,
  VehicleListing,
} from "../shared/api/types";

type AppState = {
  activeView: ViewId;
  role: UserRole;
  displayName: string;
  vehicles: VehicleListing[];
  vehiclesLoaded: boolean;
  predictions: PricePrediction[];
  notifications: NotificationItem[];
  notificationsLoaded: boolean;
};

type Action =
  | { type: "view/change"; view: ViewId }
  | { type: "role/change"; role: UserRole }
  | { type: "profile/name"; name: string }
  | { type: "vehicles/load"; vehicles: VehicleListing[] }
  | { type: "prediction/add"; prediction: PricePrediction }
  | { type: "notifications/load"; notifications: NotificationItem[] }
  | { type: "notification/read"; id: number }
  | { type: "notifications/readAll" };

const initialState: AppState = {
  activeView: "dashboard",
  role: "user",
  displayName: "Alex Morgan",
  vehicles: [],
  vehiclesLoaded: false,
  predictions: [],
  notifications: [],
  notificationsLoaded: false,
};

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "view/change":
      return { ...state, activeView: action.view };
    case "profile/name":
      return { ...state, displayName: action.name };
    case "role/change":
      return {
        ...state,
        role: action.role,
        activeView: "dashboard",
      };
    case "vehicles/load":
      return { ...state, vehicles: action.vehicles, vehiclesLoaded: true };
    case "prediction/add":
      return {
        ...state,
        predictions: [action.prediction, ...state.predictions],
      };
    case "notifications/load":
      return {
        ...state,
        notifications: action.notifications,
        notificationsLoaded: true,
      };
    case "notification/read":
      return {
        ...state,
        notifications: state.notifications.map((item) =>
          item.id === action.id ? { ...item, unread: false } : item,
        ),
      };
    case "notifications/readAll":
      return {
        ...state,
        notifications: state.notifications.map((item) => ({
          ...item,
          unread: false,
        })),
      };
    default:
      return state;
  }
}

type AppContextValue = {
  state: AppState;
  dispatch: Dispatch<Action>;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const value = useMemo(() => ({ state, dispatch }), [state]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppState() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error("useAppState must be used inside AppProvider");
  }

  return context;
}
