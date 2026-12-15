import { PageHeading } from "../../shared/components/PageHeading";
import { useAppState } from "../../state/AppContext";

export function PredictionHistoryPage() {
  const { state } = useAppState();

  return (
    <div className="page-stack">
      <PageHeading
        eyebrow="YOUR WORKSPACE"
        title="My valuations"
        description="Price estimates created during this browser session."
      />
      <section className="panel history-panel">
        {state.predictions.length === 0 ? (
          <div className="empty-inline">
            <strong>No estimates yet</strong>
            <p>Run an estimate to see it here. Session history resets on refresh.</p>
          </div>
        ) : (
          state.predictions.map((prediction) => (
            <article className="history-row" key={prediction.id}>
              <div>
                <strong>{prediction.vehicle.year} {prediction.vehicle.make} {prediction.vehicle.model}</strong>
                <small>{prediction.createdAt} · {prediction.vehicle.mileage.toLocaleString()} km</small>
              </div>
              <b>{prediction.estimatedPrice.toLocaleString()} ₸</b>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
