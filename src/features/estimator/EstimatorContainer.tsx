import { PageHeading } from "../../shared/components/PageHeading";
import { AsyncState } from "../../shared/components/AsyncState";
import { usePricePrediction } from "../../shared/hooks/useAppData";
import type { VehicleInput } from "../../shared/api/types";
import { EstimatorForm } from "./EstimatorForm";

export function EstimatorContainer() {
  const { result, status, error, predict } = usePricePrediction();

  function handleEstimate(vehicle: VehicleInput) {
    void predict(vehicle);
  }

  return (
    <div className="page-stack">
      <PageHeading
        eyebrow="VEHICLE VALUATION"
        title="Estimate a used car"
        description="Combine vehicle attributes and an optional photo to request a market estimate."
      />
      <div className="estimator-layout">
        <section className="panel estimator-panel">
          <EstimatorForm isLoading={status === "loading"} onEstimate={handleEstimate} />
        </section>
        <aside className="estimator-result-column">
          <AsyncState
            status={status}
            error={error}
            loadingLabel="Analyzing vehicle and market data…"
          />
          {status === "idle" && (
            <section className="panel result-placeholder">
              <p className="eyebrow">ESTIMATE RESULT</p>
              <h2>Your price range will appear here</h2>
              <p>
                Add vehicle details and request an estimate. The demo service
                returns a simulated price range.
              </p>
            </section>
          )}
          {status === "success" && result && (
            <section className="panel prediction-card">
              <p className="eyebrow">ESTIMATED MARKET PRICE</p>
              <h2>{result.estimatedPrice.toLocaleString()} ₸</h2>
              <p className="prediction-range">
                Range: {result.lowerBound.toLocaleString()}–{result.upperBound.toLocaleString()} ₸
              </p>
              <div className="confidence-row">
                <span>Demo confidence</span>
                <strong>{Math.round(result.confidence * 100)}%</strong>
              </div>
              <div className="progress-track">
                <span style={{ width: `${result.confidence * 100}%` }} />
              </div>
              <div className="prediction-details">
                <span>Vehicle</span>
                <strong>
                  {result.vehicle.year} {result.vehicle.make} {result.vehicle.model}
                </strong>
                <span>Mileage</span>
                <strong>{result.vehicle.mileage.toLocaleString()} km</strong>
                <span>Image</span>
                <strong>{result.vehicle.imageName ?? "Not provided"}</strong>
              </div>
              <p className="demo-disclaimer">
                Simulated result for the assignment. No trained deep-learning
                model is connected.
              </p>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
