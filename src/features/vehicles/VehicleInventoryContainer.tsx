import { AsyncState } from "../../shared/components/AsyncState";
import { PageHeading } from "../../shared/components/PageHeading";
import { useVehicleData } from "../../shared/hooks/useAppData";
import { useAppState } from "../../state/AppContext";
import { VehicleTable } from "./VehicleTable";

export function VehicleInventoryContainer() {
  const { state } = useAppState();
  const { vehicles, status, error, retry } = useVehicleData();

  return (
    <div className="page-stack">
      <PageHeading
        eyebrow={state.role === "admin" ? "ADMIN DATASET" : "MARKET DATA"}
        title={state.role === "admin" ? "Vehicle dataset" : "Market listings"}
        description="Structured listing attributes used as the market-data input for price estimation."
      />
      <AsyncState
        status={status}
        error={error}
        onRetry={retry}
        loadingLabel="Loading market listings…"
      />
      {status === "success" && (
        <section className="panel inventory-panel">
          <div className="panel-heading">
            <div>
              <h2>{vehicles.length} sample vehicles</h2>
              <p className="muted">
                Demo records only · not a live marketplace feed
              </p>
            </div>
            {state.role === "admin" && <span className="dataset-label">ADMIN VIEW</span>}
          </div>
          <VehicleTable vehicles={vehicles} />
        </section>
      )}
    </div>
  );
}
