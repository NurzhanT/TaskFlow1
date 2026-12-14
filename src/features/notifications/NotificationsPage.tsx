import type { AsyncStatus, NotificationItem } from "../../shared/api/types";
import { useAppState } from "../../state/AppContext";

export function NotificationsPage({
  notifications,
  status,
  error,
}: {
  notifications: NotificationItem[];
  status: AsyncStatus;
  error: string;
}) {
  const { dispatch } = useAppState();
  return (
    <div className="page-stack">
      <section className="welcome-row">
        <div>
          <p className="eyebrow">WORKSPACE / ACTIVITY</p>
          <h1>Notifications</h1>
          <p className="muted">Updates from your projects and teammates.</p>
        </div>
        <button
          className="secondary-button"
          onClick={() => dispatch({ type: "notifications/readAll" })}
        >
          Mark all as read
        </button>
      </section>
      <section className="panel notification-panel">
        <div className="panel-heading">
          <div>
            <h2>Recent activity</h2>
            <p className="muted">Your latest updates</p>
          </div>
          <span className="count-badge">
            {notifications.filter((item) => item.unread).length} new
          </span>
        </div>
        {status === "loading" && (
          <p className="inline-state">Loading notifications…</p>
        )}
        {status === "error" && (
          <p className="inline-state error-text">{error}</p>
        )}
        {status === "success" &&
          notifications.map((item) => (
            <button
              className={`notification-row ${item.unread ? "unread" : ""}`}
              key={item.id}
              onClick={() =>
                dispatch({ type: "notification/read", id: item.id })
              }
            >
              <span className="notification-icon">
                {item.id === 1 ? "＠" : item.id === 2 ? "✓" : "✦"}
              </span>
              <span className="notification-copy">
                <strong>{item.title}</strong>
                <span>{item.detail}</span>
                <small>{item.time}</small>
              </span>
              {item.unread && <i className="unread-dot" />}
            </button>
          ))}
      </section>
    </div>
  );
}
