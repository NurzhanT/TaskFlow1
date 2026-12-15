import { useDashboardData } from "../../shared/hooks/useAppData";
import { AsyncState } from "../../shared/components/AsyncState";
import { MetricCard } from "../../shared/components/MetricCard";
import { PageHeading } from "../../shared/components/PageHeading";
import { useAppState } from "../../state/AppContext";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function DashboardPage() {
  const { state } = useAppState();
  const { data, status, error, retry } = useDashboardData();
  const displayName = state.role === "admin" ? "Administrator" : state.displayName.split(" ")[0];

  return (
    <div className="page-stack">
      <PageHeading
        eyebrow={
          state.role === "admin" ? "ADMINISTRATOR WORKSPACE" : "VALUATION WORKSPACE"
        }
        title={`Good morning, ${displayName}`}
        description="Explore used-car prices with vehicle images and market context."
      />

      <AsyncState
        status={status}
        error={error}
        onRetry={retry}
        loadingLabel="Loading market dashboard…"
      />

      {data && (
        <>
          <section className="metric-grid" aria-label="Market summary">
            <MetricCard
              label="Valuations today"
              value={String(data.valuationsToday)}
              note="Across the demo workspace"
            />
            <MetricCard
              label="Average estimated price"
              value={`${(data.averagePrice / 1_000_000).toFixed(1)}m ₸`}
              note="Sample market snapshot"
            />
            <MetricCard
              label="Active listings"
              value={data.activeListings.toLocaleString()}
              note="Vehicles in the sample dataset"
            />
            {state.role === "admin" && (
              <MetricCard
                label="Model accuracy"
                value={`${data.modelAccuracy}%`}
                note="Demo metric, not a measured result"
              />
            )}
          </section>

          <section className="content-grid">
            <article className="panel chart-panel">
              <div className="panel-heading">
                <div>
                  <h2>Valuation activity</h2>
                  <p className="muted">Sample number of estimates this week</p>
                </div>
                <span className="dataset-label">7 DAYS</span>
              </div>
              <div className="chart" role="img" aria-label="Weekly valuations chart">
                {data.weeklyValuations.map((value, index) => (
                  <div className="bar-column" key={days[index]}>
                    <span className="bar-value">{value}</span>
                    <div className="bar-track">
                      <div className="bar" style={{ height: `${value}%` }} />
                    </div>
                    <span className="bar-label">{days[index]}</span>
                  </div>
                ))}
              </div>
            </article>

            <article className="panel model-note">
              <p className="eyebrow">RESEARCH PROTOTYPE</p>
              <h2>Image + market data</h2>
              <p>
                The estimator accepts a vehicle photo and structured details. This
                assignment uses a mock service so the interface and async states
                can be demonstrated before a trained model is connected.
              </p>
              <div className="model-steps">
                <span>01 · Vehicle image</span>
                <span>02 · Market attributes</span>
                <span>03 · Price range</span>
              </div>
            </article>
          </section>

          <section className="panel latest-panel">
            <div className="panel-heading">
              <div>
                <h2>Recent valuations</h2>
                <p className="muted">Estimates created in this session</p>
              </div>
            </div>
            {state.predictions.length === 0 ? (
              <p className="empty-inline">
                No valuations yet. Open Price estimator to analyze a vehicle.
              </p>
            ) : (
              state.predictions.slice(0, 3).map((prediction) => (
                <div className="recent-valuation" key={prediction.id}>
                  <strong>
                    {prediction.vehicle.year} {prediction.vehicle.make} {prediction.vehicle.model}
                  </strong>
                  <span>{prediction.createdAt}</span>
                  <b>{prediction.estimatedPrice.toLocaleString()} ₸</b>
                </div>
              ))
            )}
          </section>
        </>
      )}
    </div>
  );
}
