import type { AsyncStatus } from "../api/types";

type AsyncStateProps = {
  status: AsyncStatus;
  error?: string;
  onRetry?: () => void;
  loadingLabel?: string;
};

export function AsyncState({
  status,
  error,
  onRetry,
  loadingLabel = "Loading data…",
}: AsyncStateProps) {
  if (status === "loading") {
    return (
      <div className="state-panel" role="status">
        <span className="spinner" />
        <strong>{loadingLabel}</strong>
        <p>Please wait while the sample API responds.</p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="state-panel state-error" role="alert">
        <strong>Something went wrong</strong>
        <p>{error ?? "The request could not be completed."}</p>
        {onRetry && (
          <button className="secondary-button" onClick={onRetry}>
            Try again
          </button>
        )}
      </div>
    );
  }

  return null;
}
