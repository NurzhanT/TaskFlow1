export type ViewId = 'dashboard' | 'tasks' | 'notifications';

export type Task = {
  id: number;
  title: string;
  project: string;
  dueDate: string;
  priority: 'High' | 'Medium' | 'Low';
  completed: boolean;
};

export type NotificationItem = {
  id: number;
  title: string;
  detail: string;
  time: string;
  unread: boolean;
};

export type DashboardSummary = {
  weeklyProgress: number[];
  projects: number;
  teamMembers: number;
};

export type AsyncStatus = 'loading' | 'success' | 'error';
