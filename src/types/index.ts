export type UserRole = 'admin' | 'operator' | 'user';

export type VehicleType = 'car' | 'bus' | 'truck' | 'motorcycle' | 'van';

export type TollBoothStatus = 'active' | 'inactive' | 'maintenance';

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  createdAt: string;
}

export interface Vehicle {
  id: string;
  vehicleNo: string;
  type: VehicleType;
  ownerId: string;
  model?: string;
  color?: string;
  createdAt: string;
}

export interface Wallet {
  id: string;
  userId: string;
  balance: number;
  lastRecharged?: string;
}

export interface TollBooth {
  id: string;
  name: string;
  location: string;
  rates: Record<VehicleType, number>;
  status: TollBoothStatus;
  totalVehiclesPassed: number;
}

export interface TollTransaction {
  id: string;
  vehicleId: string;
  vehicleNo: string;
  vehicleType: VehicleType;
  boothId: string;
  boothName: string;
  boothLocation: string;
  amount: number;
  timestamp: string;
  status: 'completed' | 'failed' | 'pending';
  ownerId: string;
}

export interface TrafficDataPoint {
  time: string;
  count: number;
  boothId?: string;
}

export interface RevenueDataPoint {
  date: string;
  revenue: number;
  transactions: number;
}

export interface VehicleTypeDistribution {
  type: VehicleType;
  count: number;
}

export interface AnalyticsData {
  totalRevenue: number;
  totalTransactions: number;
  totalVehiclesRegistered: number;
  activeBooths: number;
  revenueByDay: RevenueDataPoint[];
  trafficByHour: TrafficDataPoint[];
  vehicleDistribution: VehicleTypeDistribution[];
  boothPerformance: { boothName: string; revenue: number; vehicles: number }[];
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}
