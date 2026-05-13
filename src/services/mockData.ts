import {
  User,
  Vehicle,
  Wallet,
  TollBooth,
  TollTransaction,
  AnalyticsData,
  VehicleType,
} from '@/types';

// Seed data generator
const now = new Date().toISOString();

// Admin user
const adminUser: User = {
  id: 'admin1',
  name: 'System Admin',
  email: 'admin@tollsystem.com',
  role: 'admin',
  createdAt: now,
};

// Operator user
const operatorUser: User = {
  id: 'op1',
  name: 'John Operator',
  email: 'operator@tollsystem.com',
  role: 'operator',
  createdAt: now,
};

// Regular user
const regularUser: User = {
  id: 'user1',
  name: 'Alice Driver',
  email: 'user@tollsystem.com',
  role: 'user',
  createdAt: now,
};

const allUsers: User[] = [adminUser, operatorUser, regularUser];

const sampleVehicles: Vehicle[] = [
  { id: 'v1', vehicleNo: 'ABC-1234', type: 'car', ownerId: 'user1', model: 'Toyota Camry', color: 'Silver', createdAt: now },
  { id: 'v2', vehicleNo: 'XYZ-5678', type: 'motorcycle', ownerId: 'user1', model: 'Honda CBR', color: 'Red', createdAt: now },
  { id: 'v3', vehicleNo: 'DEF-9012', type: 'truck', ownerId: 'user1', model: 'Volvo FH', color: 'Blue', createdAt: now },
];

const sampleWallets: Wallet[] = [
  { id: 'w1', userId: 'user1', balance: 2500, lastRecharged: now },
  { id: 'w2', userId: 'op1', balance: 0 },
  { id: 'w3', userId: 'admin1', balance: 0 },
];

const vehicleRates: Record<VehicleType, number> = {
  motorcycle: 20,
  car: 50,
  van: 80,
  bus: 120,
  truck: 150,
};

const sampleBooths: TollBooth[] = [
  {
    id: 'b1', name: 'Gate A - North Entry', location: 'Highway NH-44, Km 45', status: 'active',
    rates: { motorcycle: 20, car: 50, van: 80, bus: 120, truck: 150 }, totalVehiclesPassed: 0,
  },
  {
    id: 'b2', name: 'Gate B - South Entry', location: 'Highway NH-44, Km 12', status: 'active',
    rates: { motorcycle: 15, car: 40, van: 65, bus: 100, truck: 130 }, totalVehiclesPassed: 0,
  },
  {
    id: 'b3', name: 'Gate C - East Corridor', location: 'Expressway E-W, Sector 7', status: 'active',
    rates: { motorcycle: 25, car: 60, van: 95, bus: 140, truck: 170 }, totalVehiclesPassed: 0,
  },
  {
    id: 'b4', name: 'Gate D - West Corridor', location: 'Expressway E-W, Sector 21', status: 'maintenance',
    rates: { motorcycle: 20, car: 50, van: 80, bus: 120, truck: 150 }, totalVehiclesPassed: 0,
  },
  {
    id: 'b5', name: 'Gate E - City Link', location: 'Downtown Connector, Exit 5', status: 'active',
    rates: { motorcycle: 10, car: 30, van: 50, bus: 70, truck: 90 }, totalVehiclesPassed: 0,
  },
];

// Generate mock transactions for the last 30 days
const generateMockTransactions = (): TollTransaction[] => {
  const transactions: TollTransaction[] = [];
  const vehicleTypes: VehicleType[] = ['car', 'bus', 'truck', 'motorcycle', 'van'];
  const boothIds = ['b1', 'b2', 'b3', 'b5'];
  const boothNames: Record<string, string> = { b1: 'Gate A - North Entry', b2: 'Gate B - South Entry', b3: 'Gate C - East Corridor', b5: 'Gate E - City Link' };
  const boothLocations: Record<string, string> = { b1: 'Highway NH-44, Km 45', b2: 'Highway NH-44, Km 12', b3: 'Expressway E-W, Sector 7', b5: 'Downtown Connector, Exit 5' };

  for (let i = 0; i < 200; i++) {
    const daysAgo = Math.floor(Math.random() * 30);
    const hoursAgo = Math.floor(Math.random() * 24);
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    date.setHours(date.getHours() - hoursAgo);

    const vType = vehicleTypes[Math.floor(Math.random() * vehicleTypes.length)];
    const bId = boothIds[Math.floor(Math.random() * boothIds.length)];
    const vehiclesForType: Record<VehicleType, string[]> = {
      car: ['ABC-1234', 'CAR-9988', 'CAR-7766', 'CAR-5544', 'CAR-3322'],
      motorcycle: ['XYZ-5678', 'BIKE-1111', 'BIKE-2222', 'BIKE-3333'],
      truck: ['DEF-9012', 'TRK-7777', 'TRK-8888'],
      bus: ['BUS-4444', 'BUS-5555', 'BUS-6666'],
      van: ['VAN-9999', 'VAN-0000', 'VAN-1212'],
    };
    const vNos = vehiclesForType[vType];
    const vNo = vNos[Math.floor(Math.random() * vNos.length)];

    transactions.push({
      id: `txn-${i}`,
      vehicleId: `v-${i}`,
      vehicleNo: vNo,
      vehicleType: vType,
      boothId: bId,
      boothName: boothNames[bId],
      boothLocation: boothLocations[bId],
      amount: vehicleRates[vType],
      timestamp: date.toISOString(),
      status: Math.random() > 0.05 ? 'completed' : 'failed',
      ownerId: 'user1',
    });
  }
  return transactions.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};

const mockTransactions = generateMockTransactions();

// Update booth vehicle counts
sampleBooths.forEach(b => {
  b.totalVehiclesPassed = mockTransactions.filter(t => t.boothId === b.id && t.status === 'completed').length;
});

// Export all data
export const data = {
  users: allUsers,
  vehicles: sampleVehicles,
  wallets: sampleWallets,
  booths: sampleBooths,
  transactions: mockTransactions,
  vehicleRates,
  adminUser,
  operatorUser,
  regularUser,
};

export const getAnalyticsData = (): AnalyticsData => {
  const completedTxns = mockTransactions.filter(t => t.status === 'completed');
  const totalRevenue = completedTxns.reduce((sum, t) => sum + t.amount, 0);
  const totalTransactions = completedTxns.length;

  // Revenue by day (last 7 days)
  const revenueByDay: { date: string; revenue: number; transactions: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    const dayTxns = completedTxns.filter(t => t.timestamp.startsWith(dateStr));
    revenueByDay.push({
      date: dateStr,
      revenue: dayTxns.reduce((s, t) => s + t.amount, 0),
      transactions: dayTxns.length,
    });
  }

  // Traffic by hour
  const trafficByHour: { time: string; count: number }[] = [];
  for (let h = 0; h < 24; h++) {
    const hourStr = `${h.toString().padStart(2, '0')}:00`;
    const count = completedTxns.filter(t => {
      const tHour = new Date(t.timestamp).getHours();
      return tHour === h;
    }).length;
    trafficByHour.push({ time: hourStr, count });
  }

  // Vehicle distribution
  const typeCount: Record<string, number> = {};
  completedTxns.forEach(t => {
    typeCount[t.vehicleType] = (typeCount[t.vehicleType] || 0) + 1;
  });
  const vehicleDistribution = Object.entries(typeCount).map(([type, count]) => ({
    type: type as VehicleType,
    count,
  }));

  // Booth performance
  const boothMap: Record<string, { revenue: number; vehicles: number }> = {};
  completedTxns.forEach(t => {
    if (!boothMap[t.boothName]) boothMap[t.boothName] = { revenue: 0, vehicles: 0 };
    boothMap[t.boothName].revenue += t.amount;
    boothMap[t.boothName].vehicles += 1;
  });
  const boothPerformance = Object.entries(boothMap).map(([boothName, data]) => ({
    boothName, ...data,
  }));

  return {
    totalRevenue,
    totalTransactions,
    totalVehiclesRegistered: sampleVehicles.length + 12,
    activeBooths: sampleBooths.filter(b => b.status === 'active').length,
    revenueByDay,
    trafficByHour,
    vehicleDistribution,
    boothPerformance,
  };
};
