import { AsyncState } from "../../shared/components/AsyncState";
import { MetricCard } from "../../shared/components/MetricCard";
import { PageHeading } from "../../shared/components/PageHeading";
import { useModelMetrics } from "../../shared/hooks/useAppData";

export function ModelAnalyticsPage() {
  const { data, status, error, retry } = useModelMetrics();

  return (
    <div className="page-stack">
      <PageHeading
        eyebrow="ADMINISTRATOR · MODEL MONITORING"
        title="Model analytics"
        description="Sample monitoring information for the vehicle-price research pipeline."
      />
      <AsyncState status={status} error={error} onRetry={retry} loadingLabel="Loading model metrics…" />
      {data && (
        <>
          <section className="metric-grid">
            <MetricCard label="Model version" value={data.modelVersion} note="Prototype label" />
            <MetricCard label="Mean absolute error" value={`${(data.mae / 1_000_000).toFixed(2)}m ₸`} note="Illustrative metric only" />
            <MetricCard label="Market records" value={data.datasetSize.toLocaleString()} note="Mock dataset size" />
            <MetricCard label="Vehicle images" value={data.imageCount.toLocaleString()} note="Mock image count" />
          </section>
          <section className="panel model-note">
            <p className="eyebrow">IMPORTANT FOR EVALUATION</p>
            <h2>These are demonstration values</h2>
            <p>
              No model has been trained in this frontend assignment. In a full
              dissertation system, these values would come from a backend
              evaluation pipeline using a held-out dataset and documented metrics.
            </p>
            <div className="model-steps">
              <span>Image encoder</span>
              <span>Market features</span>
              <span>Price regressor</span>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
