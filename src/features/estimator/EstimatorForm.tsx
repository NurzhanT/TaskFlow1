import { useState, type FormEvent } from "react";
import type { VehicleInput } from "../../shared/api/types";

type EstimatorFormProps = {
  isLoading: boolean;
  onEstimate: (vehicle: VehicleInput) => void;
};

export function EstimatorForm({ isLoading, onEstimate }: EstimatorFormProps) {
  const [imageName, setImageName] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onEstimate({
      make: String(form.get("make")),
      model: String(form.get("model")),
      year: Number(form.get("year")),
      mileage: Number(form.get("mileage")),
      fuel: String(form.get("fuel")),
      transmission: String(form.get("transmission")),
      imageName: imageName || undefined,
    });
  }

  return (
    <form className="estimator-form" onSubmit={handleSubmit}>
      <div className="form-section-heading">
        <span>01</span>
        <div>
          <h2>Vehicle details</h2>
          <p>Enter the listing information used by the valuation service.</p>
        </div>
      </div>
      <div className="vehicle-fields">
        <label>
          Make
          <select name="make" defaultValue="Toyota">
            <option>Toyota</option>
            <option>Hyundai</option>
            <option>Kia</option>
            <option>BMW</option>
            <option>Mercedes</option>
            <option>Other</option>
          </select>
        </label>
        <label>
          Model
          <input name="model" defaultValue="Camry" required />
        </label>
        <label>
          Year
          <input name="year" type="number" min="1990" max="2026" defaultValue="2021" required />
        </label>
        <label>
          Mileage (km)
          <input name="mileage" type="number" min="0" defaultValue="48000" required />
        </label>
        <label>
          Fuel type
          <select name="fuel" defaultValue="Petrol">
            <option>Petrol</option>
            <option>Diesel</option>
            <option>Hybrid</option>
            <option>Electric</option>
          </select>
        </label>
        <label>
          Transmission
          <select name="transmission" defaultValue="Automatic">
            <option>Automatic</option>
            <option>Manual</option>
          </select>
        </label>
      </div>
      <div className="form-section-heading image-heading">
        <span>02</span>
        <div>
          <h2>Vehicle image</h2>
          <p>The demo records the filename; it does not run image inference.</p>
        </div>
      </div>
      <label className="image-upload">
        <span className="upload-icon">＋</span>
        <strong>{imageName || "Choose a vehicle photo"}</strong>
        <small>JPG or PNG · optional for this mock demonstration</small>
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={(event) => setImageName(event.target.files?.[0]?.name ?? "")}
        />
      </label>
      <button className="primary-button estimate-button" disabled={isLoading}>
        {isLoading ? "Estimating…" : "Estimate market price"}
      </button>
    </form>
  );
}
