import type { AsyncStatus, NotificationItem } from "../../shared/api/types";
import { AsyncState } from "../../shared/components/AsyncState";
import { PageHeading } from "../../shared/components/PageHeading";
import { useAppState } from "../../state/AppContext";

type NotificationsPageProps = {
  notifications: NotificationItem[];
  status: AsyncStatus;
  error: string;
  onRetry: () => void;
};

export function NotificationsPage({
  notifications,
  status,
  error,
  onRetry,
}: NotificationsPageProps) {
  const { dispatch } = useAppState();

  return (
    <div className="page-stack">
      <PageHeading
        eyebrow="ADMINISTRATOR · ACTIVITY"
        title="Activity feed"
        description="Updates about valuations, listings, and model data."
        action={
          <button
            className="secondary-button"
            onClick={() => dispatch({ type: "notifications/readAll" })}
          >
            Mark all as read
          </button>
        }
      />
      <AsyncState status={status} error={error} onRetry={onRetry} />
      {status === "success" && (
        <section className="panel notification-panel">
          {notifications.map((item) => (
            <button
              className={`notification-row ${item.unread ? "unread" : ""}`}
              key={item.id}
              onClick={() =>
                dispatch({ type: "notification/read", id: item.id })
              }
            >
              <span className="notification-icon">{item.id === 1 ? "₸" : "◦"}</span>
              <span className="notification-copy">
                <strong>{item.title}</strong>
                <span>{item.detail}</span>
                <small>{item.time}</small>
              </span>
              {item.unread && <i className="unread-dot" />}
            </button>
          ))}
        </section>
      )}
    </div>
  );
}
