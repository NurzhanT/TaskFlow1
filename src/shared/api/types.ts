export type ViewId =
  | "dashboard"
  | "estimator"
  | "vehicles"
  | "analytics"
  | "notifications"
  | "history";

export type UserRole = "user" | "admin";
export type AsyncStatus = "idle" | "loading" | "success" | "error";

export type VehicleInput = {
  make: string;
  model: string;
  year: number;
  mileage: number;
  fuel: string;
  transmission: string;
  imageName?: string;
};

export type VehicleListing = VehicleInput & {
  id: number;
  askingPrice: number;
  location: string;
};

export type PricePrediction = {
  id: number;
  vehicle: VehicleInput;
  estimatedPrice: number;
  lowerBound: number;
  upperBound: number;
  confidence: number;
  createdAt: string;
};

export type DashboardSummary = {
  valuationsToday: number;
  averagePrice: number;
  activeListings: number;
  modelAccuracy: number;
  weeklyValuations: number[];
};

export type ModelMetrics = {
  modelVersion: string;
  mae: number;
  datasetSize: number;
  imageCount: number;
  lastUpdated: string;
};

export type NotificationItem = {
  id: number;
  title: string;
  detail: string;
  time: string;
  unread: boolean;
};
