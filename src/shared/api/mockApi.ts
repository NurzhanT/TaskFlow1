import type { DashboardSummary, NotificationItem, Task } from "./types";

const tasks: Task[] = [
  {
    id: 1,
    title: "Review the onboarding flow",
    project: "Website redesign",
    dueDate: "Today",
    priority: "High",
    completed: false,
  },
  {
    id: 2,
    title: "Prepare Q4 campaign brief",
    project: "Marketing launch",
    dueDate: "Today",
    priority: "Medium",
    completed: false,
  },
  {
    id: 3,
    title: "Update component library",
    project: "Website redesign",
    dueDate: "Dec 16",
    priority: "Low",
    completed: true,
  },
  {
    id: 4,
    title: "Share research findings",
    project: "Mobile app",
    dueDate: "Dec 17",
    priority: "High",
    completed: false,
  },
  {
    id: 5,
    title: "Confirm launch checklist",
    project: "Marketing launch",
    dueDate: "Dec 19",
    priority: "Medium",
    completed: false,
  },
];

const notifications: NotificationItem[] = [
  {
    id: 1,
    title: "Maya Chen mentioned you",
    detail: "“Could you review the new dashboard cards?”",
    time: "12 min ago",
    unread: true,
  },
  {
    id: 2,
    title: "Task completed",
    detail: "Update component library · Website redesign",
    time: "1 hour ago",
    unread: true,
  },
  {
    id: 3,
    title: "New project invite",
    detail: "You were added to Mobile app",
    time: "Yesterday",
    unread: false,
  },
];

function wait<T>(value: T, delay = 550): Promise<T> {
  return new Promise((resolve, reject) =>
    window.setTimeout(() => {
      if (new URLSearchParams(window.location.search).has("simulateError")) {
        reject(new Error("Mock API request failed"));
        return;
      }
      resolve(value);
    }, delay),
  );
}

// Mock REST API: replace these functions with fetch() calls when a backend is available.
export const mockApi = {
  getTasks: () => wait(tasks.map((task) => ({ ...task }))),
  getNotifications: () => wait(notifications.map((item) => ({ ...item }))),
  getDashboardSummary: () =>
    wait<DashboardSummary>({
      weeklyProgress: [38, 54, 45, 70, 58, 82, 64],
      projects: 8,
      teamMembers: 12,
    }),
};
