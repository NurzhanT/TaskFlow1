import type {
  DashboardSummary,
  ModelMetrics,
  NotificationItem,
  PricePrediction,
  VehicleInput,
  VehicleListing,
} from "./types";

const vehicles: VehicleListing[] = [
  {
    id: 1,
    make: "Toyota",
    model: "Camry",
    year: 2021,
    mileage: 48000,
    fuel: "Petrol",
    transmission: "Automatic",
    askingPrice: 14800000,
    location: "Almaty",
    imageName: "camry-front.jpg",
  },
  {
    id: 2,
    make: "Hyundai",
    model: "Tucson",
    year: 2020,
    mileage: 62500,
    fuel: "Petrol",
    transmission: "Automatic",
    askingPrice: 12300000,
    location: "Astana",
  },
  {
    id: 3,
    make: "Kia",
    model: "Sportage",
    year: 2022,
    mileage: 31200,
    fuel: "Petrol",
    transmission: "Automatic",
    askingPrice: 15100000,
    location: "Shymkent",
  },
  {
    id: 4,
    make: "Toyota",
    model: "Corolla",
    year: 2019,
    mileage: 89000,
    fuel: "Petrol",
    transmission: "Manual",
    askingPrice: 8900000,
    location: "Almaty",
  },
];

const notifications: NotificationItem[] = [
  {
    id: 1,
    title: "Valuation completed",
    detail: "2021 Toyota Camry · estimate is ready",
    time: "12 min ago",
    unread: true,
  },
  {
    id: 2,
    title: "New listings added",
    detail: "4 vehicles were added to the sample market dataset",
    time: "1 hour ago",
    unread: true,
  },
  {
    id: 3,
    title: "Model data refreshed",
    detail: "Market snapshot · December 2026",
    time: "Yesterday",
    unread: false,
  },
];

function wait<T>(value: T, delay = 650): Promise<T> {
  return new Promise((resolve, reject) => {
    window.setTimeout(() => {
      if (new URLSearchParams(window.location.search).has("simulateError")) {
        reject(new Error("The sample API request failed."));
        return;
      }
      resolve(value);
    }, delay);
  });
}

function predictPrice(input: VehicleInput): PricePrediction {
  const makeBase: Record<string, number> = {
    Toyota: 15_200_000,
    Hyundai: 12_600_000,
    Kia: 12_200_000,
    BMW: 19_500_000,
    Mercedes: 21_000_000,
  };
  const base = makeBase[input.make] ?? 10_500_000;
  const age = Math.max(0, 2026 - input.year);
  const ageFactor = Math.max(0.42, 1 - age * 0.055);
  const mileageFactor = Math.max(0.58, 1 - input.mileage / 1_000_000);
  const fuelFactor = input.fuel === "Hybrid" ? 1.08 : 1;
  const transmissionFactor = input.transmission === "Automatic" ? 1.04 : 0.96;
  const estimatedPrice = Math.round(
    (base * ageFactor * mileageFactor * fuelFactor * transmissionFactor) /
      100_000,
  ) * 100_000;

  return {
    id: Date.now(),
    vehicle: input,
    estimatedPrice,
    lowerBound: Math.round(estimatedPrice * 0.91),
    upperBound: Math.round(estimatedPrice * 1.09),
    confidence: input.imageName ? 0.86 : 0.72,
    createdAt: new Date().toLocaleString(),
  };
}

// Demo adapter that can later be replaced by fetch() calls to a REST backend.
export const mockApi = {
  getDashboardSummary: () =>
    wait<DashboardSummary>({
      valuationsToday: 36,
      averagePrice: 13_450_000,
      activeListings: 1284,
      modelAccuracy: 89.4,
      weeklyValuations: [32, 48, 41, 59, 52, 76, 64],
    }),
  getVehicles: () => wait(vehicles.map((vehicle) => ({ ...vehicle }))),
  getNotifications: () =>
    wait(notifications.map((notification) => ({ ...notification }))),
  getModelMetrics: () =>
    wait<ModelMetrics>({
      modelVersion: "VehicleValue Demo 0.1",
      mae: 1_180_000,
      datasetSize: 1284,
      imageCount: 3860,
      lastUpdated: "14 Dec 2026",
    }),
  predictPrice: (input: VehicleInput) => wait(predictPrice(input), 1400),
};
