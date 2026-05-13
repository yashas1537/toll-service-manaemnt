import {
  AuthResponse,
  LoginCredentials,
  RegisterData,
  User,
  Vehicle,
  Wallet,
  TollBooth,
  TollTransaction,
  AnalyticsData,
  VehicleType,
} from '@/types';
import { data, getAnalyticsData } from './mockData';

// Simulate network delay
const delay = (ms: number = 300) => new Promise(resolve => setTimeout(resolve, ms));

// In-memory mock database (extends seed data)
const db = {
  users: [...data.users],
  vehicles: [...data.vehicles],
  wallets: [...data.wallets],
  booths: [...data.booths],
  transactions: [...data.transactions],
  nextId: 1000,
};

const generateId = () => `gen-${db.nextId++}`;
const getTimestamp = () => new Date().toISOString();

// Simple token (not real JWT, just mock)
const generateToken = (userId: string, role: string) =>
  btoa(JSON.stringify({ userId, role, exp: Date.now() + 86400000 }));

// Store current user
let currentUser: User | null = null;

// ===== AUTH API =====

export const authApi = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    await delay();
    const user = db.users.find(u => u.email === credentials.email);
    if (!user || (user.password && user.password !== credentials.password)) {
      // For demo: accept any password for seed users
      if (!user) throw new Error('Invalid email or password');
    }
    currentUser = user;
    const token = generateToken(user.id, user.role);
    return { user: { ...user, password: undefined } as User, token };
  },

  register: async (regData: RegisterData): Promise<AuthResponse> => {
    await delay();
    const exists = db.users.find(u => u.email === regData.email);
    if (exists) throw new Error('Email already registered');

    const newUser: User = {
      id: generateId(),
      name: regData.name,
      email: regData.email,
      password: regData.password,
      role: regData.role,
      createdAt: getTimestamp(),
    };
    db.users.push(newUser);

    // Create wallet for user
    db.wallets.push({
      id: generateId(),
      userId: newUser.id,
      balance: regData.role === 'user' ? 500 : 0, // Welcome bonus
    });

    currentUser = newUser;
    const token = generateToken(newUser.id, newUser.role);
    return { user: { ...newUser, password: undefined } as User, token };
  },

  logout: async () => {
    await delay(100);
    currentUser = null;
  },

  getCurrentUser: async (): Promise<User | null> => {
    await delay(100);
    return currentUser;
  },
};

// ===== VEHICLE API =====

export const vehicleApi = {
  getMyVehicles: async (userId: string): Promise<Vehicle[]> => {
    await delay();
    return db.vehicles.filter(v => v.ownerId === userId);
  },

  register: async (vehicle: Omit<Vehicle, 'id' | 'createdAt'>): Promise<Vehicle> => {
    await delay();
    const exists = db.vehicles.find(v => v.vehicleNo === vehicle.vehicleNo);
    if (exists) throw new Error('Vehicle already registered');

    const newVehicle: Vehicle = {
      ...vehicle,
      id: generateId(),
      createdAt: getTimestamp(),
    };
    db.vehicles.push(newVehicle);
    return newVehicle;
  },

  getAll: async (): Promise<Vehicle[]> => {
    await delay();
    return db.vehicles;
  },
};

// ===== WALLET API =====

export const walletApi = {
  getWallet: async (userId: string): Promise<Wallet | undefined> => {
    await delay();
    return db.wallets.find(w => w.userId === userId);
  },

  recharge: async (userId: string, amount: number): Promise<Wallet> => {
    await delay();
    const wallet = db.wallets.find(w => w.userId === userId);
    if (!wallet) throw new Error('Wallet not found');
    wallet.balance += amount;
    wallet.lastRecharged = getTimestamp();
    return { ...wallet };
  },

  deduct: async (userId: string, amount: number): Promise<Wallet> => {
    await delay();
    const wallet = db.wallets.find(w => w.userId === userId);
    if (!wallet) throw new Error('Wallet not found');
    if (wallet.balance < amount) throw new Error('Insufficient balance');
    wallet.balance -= amount;
    return { ...wallet };
  },
};

// ===== TOLL BOOTH API =====

export const tollBoothApi = {
  getAll: async (): Promise<TollBooth[]> => {
    await delay();
    return db.booths;
  },

  getById: async (id: string): Promise<TollBooth | undefined> => {
    await delay();
    return db.booths.find(b => b.id === id);
  },

  updateStatus: async (id: string, status: TollBooth['status']): Promise<TollBooth> => {
    await delay();
    const booth = db.booths.find(b => b.id === id);
    if (!booth) throw new Error('Booth not found');
    booth.status = status;
    return { ...booth };
  },

  processPass: async (
    vehicleNo: string,
    boothId: string,
    ownerId: string
  ): Promise<{ transaction: TollTransaction; wallet: Wallet }> => {
    await delay(500);

    const vehicle = db.vehicles.find(v => v.vehicleNo === vehicleNo);
    if (!vehicle) throw new Error('Vehicle not found. Please register first.');

    const booth = db.booths.find(b => b.id === boothId);
    if (!booth) throw new Error('Toll booth not found');
    if (booth.status !== 'active') throw new Error('Toll booth is not active');

    const wallet = db.wallets.find(w => w.userId === ownerId);
    if (!wallet) throw new Error('Wallet not found');

    const amount = booth.rates[vehicle.type as VehicleType];
    if (!amount) throw new Error('No rate defined for this vehicle type');

    if (wallet.balance < amount) throw new Error('Insufficient wallet balance');

    // Deduct
    wallet.balance -= amount;
    booth.totalVehiclesPassed += 1;

    const transaction: TollTransaction = {
      id: `txn-${generateId()}`,
      vehicleId: vehicle.id,
      vehicleNo: vehicle.vehicleNo,
      vehicleType: vehicle.type as VehicleType,
      boothId: booth.id,
      boothName: booth.name,
      boothLocation: booth.location,
      amount,
      timestamp: getTimestamp(),
      status: 'completed',
      ownerId,
    };

    db.transactions.unshift(transaction);
    return { transaction, wallet: { ...wallet } };
  },
};

// ===== TRANSACTION API =====

export const transactionApi = {
  getMyTransactions: async (userId: string): Promise<TollTransaction[]> => {
    await delay();
    return db.transactions.filter(t => t.ownerId === userId).slice(0, 100);
  },

  getAll: async (): Promise<TollTransaction[]> => {
    await delay();
    return db.transactions.slice(0, 200);
  },

  getRecent: async (limit: number = 10): Promise<TollTransaction[]> => {
    await delay();
    return db.transactions.slice(0, limit);
  },
};

// ===== ANALYTICS API =====

export const analyticsApi = {
  getDashboard: async (): Promise<AnalyticsData> => {
    await delay(500);
    return getAnalyticsData();
  },
};

// ===== USER MANAGEMENT =====

export const userApi = {
  getAllUsers: async (): Promise<User[]> => {
    await delay();
    return db.users.map(u => ({ ...u, password: undefined })) as User[];
  },
};
