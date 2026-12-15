import type { VehicleListing } from "../../shared/api/types";

export function VehicleTable({ vehicles }: { vehicles: VehicleListing[] }) {
  return (
    <div className="vehicle-table-wrap">
      <table className="vehicle-table">
        <thead>
          <tr>
            <th>Vehicle</th>
            <th>Year</th>
            <th>Mileage</th>
            <th>Fuel</th>
            <th>Location</th>
            <th>Asking price</th>
          </tr>
        </thead>
        <tbody>
          {vehicles.map((vehicle) => (
            <tr key={vehicle.id}>
              <td>
                <strong>{vehicle.make} {vehicle.model}</strong>
                <small>{vehicle.imageName ? "Image available" : "No image"}</small>
              </td>
              <td>{vehicle.year}</td>
              <td>{vehicle.mileage.toLocaleString()} km</td>
              <td>{vehicle.fuel}</td>
              <td>{vehicle.location}</td>
              <td className="price-cell">{vehicle.askingPrice.toLocaleString()} ₸</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
