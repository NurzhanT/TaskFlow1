import {
  createContext,
  useContext,
  useMemo,
  useReducer,
  type Dispatch,
  type ReactNode,
} from "react";
import type { NotificationItem, Task, ViewId } from "../shared/api/types";

type AppState = {
  activeView: ViewId;
  tasks: Task[];
  tasksLoaded: boolean;
  notifications: NotificationItem[];
  notificationsLoaded: boolean;
  projects: string[];
  selectedProject: string | null;
};

type Action =
  | { type: "view/change"; view: ViewId }
  | { type: "project/select"; name: string | null }
  | { type: "project/create"; name: string }
  | { type: "task/create"; task: Task }
  | { type: "tasks/load"; tasks: Task[] }
  | { type: "task/toggle"; id: number }
  | { type: "notifications/load"; notifications: NotificationItem[] }
  | { type: "notification/read"; id: number }
  | { type: "notifications/readAll" };

const initialState: AppState = {
  activeView: "dashboard",
  tasks: [],
  tasksLoaded: false,
  notifications: [],
  notificationsLoaded: false,
  projects: ["Website redesign", "Marketing launch", "Mobile app"],
  selectedProject: null,
};

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "view/change":
      return {
        ...state,
        activeView: action.view,
        selectedProject: action.view === "tasks" ? state.selectedProject : null,
      };
    case "project/select":
      return { ...state, selectedProject: action.name, activeView: "tasks" };
    case "project/create":
      return { ...state, projects: [...state.projects, action.name] };
    case "task/create":
      return {
        ...state,
        tasks: [action.task, ...state.tasks],
        tasksLoaded: true,
      };
    case "tasks/load": {
      const loadedIds = new Set(action.tasks.map((task) => task.id));
      return {
        ...state,
        tasks: [
          ...action.tasks,
          ...state.tasks.filter((task) => !loadedIds.has(task.id)),
        ],
        tasksLoaded: true,
      };
    }
    case "task/toggle":
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.id
            ? { ...task, completed: !task.completed }
            : task,
        ),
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

type AppContextValue = { state: AppState; dispatch: Dispatch<Action> };
const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppState() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useAppState must be used inside AppProvider");
  return context;
}
