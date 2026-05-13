
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { walletApi, transactionApi, vehicleApi } from '@/services/api';
import { Wallet, Vehicle, TollTransaction } from '@/types';
import {
  Wallet as WalletIcon,
  Car,
  IndianRupee,
  Activity,
  CreditCard,
  TrendingUp,
  History,
  Plus,
  Loader2,
} from 'lucide-react';

export default function UserDashboard() {
  const { user } = useAuth();
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [transactions, setTransactions] = useState<TollTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [rechargeAmount, setRechargeAmount] = useState(500);
  const [recharging, setRecharging] = useState(false);

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [w, v, t] = await Promise.all([
        walletApi.getWallet(user!.id),
        vehicleApi.getMyVehicles(user!.id),
        transactionApi.getMyTransactions(user!.id),
      ]);
      setWallet(w || null);
      setVehicles(v);
      setTransactions(t.slice(0, 10));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRecharge = async () => {
    if (!user || !wallet) return;
    setRecharging(true);
    try {
      const updated = await walletApi.recharge(user.id, rechargeAmount);
      setWallet(updated);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setRecharging(false);
    }
  };

  const totalSpent = transactions
    .filter(t => t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-white">Welcome back, {user?.name}!</h1>
        <p className="text-slate-400 text-sm mt-1">Here's your toll account overview</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="h-10 w-10 bg-emerald-500/10 rounded-lg flex items-center justify-center">
              <WalletIcon className="h-5 w-5 text-emerald-400" />
            </div>
          </div>
          <p className="text-slate-400 text-xs font-medium">Wallet Balance</p>
          <p className="text-2xl font-bold text-white mt-1">₹{wallet?.balance.toLocaleString() || 0}</p>
        </div>

        <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="h-10 w-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
              <Car className="h-5 w-5 text-blue-400" />
            </div>
          </div>
          <p className="text-slate-400 text-xs font-medium">Registered Vehicles</p>
          <p className="text-2xl font-bold text-white mt-1">{vehicles.length}</p>
        </div>

        <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="h-10 w-10 bg-purple-500/10 rounded-lg flex items-center justify-center">
              <Activity className="h-5 w-5 text-purple-400" />
            </div>
          </div>
          <p className="text-slate-400 text-xs font-medium">Total Trips</p>
          <p className="text-2xl font-bold text-white mt-1">
            {transactions.filter(t => t.status === 'completed').length}
          </p>
        </div>

        <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="h-10 w-10 bg-amber-500/10 rounded-lg flex items-center justify-center">
              <IndianRupee className="h-5 w-5 text-amber-400" />
            </div>
          </div>
          <p className="text-slate-400 text-xs font-medium">Total Spent</p>
          <p className="text-2xl font-bold text-white mt-1">₹{totalSpent.toLocaleString()}</p>
        </div>
      </div>

      {/* Wallet Recharge & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Wallet */}
        <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-emerald-400" />
            Quick Recharge
          </h3>

          <div className="flex flex-wrap gap-2 mb-4">
            {[100, 200, 500, 1000, 2000].map(amount => (
              <button
                key={amount}
                onClick={() => setRechargeAmount(amount)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  rechargeAmount === amount
                    ? 'bg-emerald-500 text-slate-900'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                ₹{amount}
              </button>
            ))}
          </div>

          <button
            onClick={handleRecharge}
            disabled={recharging}
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {recharging ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            {recharging ? 'Processing...' : `Add ₹${rechargeAmount}`}
          </button>

          {wallet?.lastRecharged && (
            <p className="text-xs text-slate-500 mt-3">
              Last recharged: {new Date(wallet.lastRecharged).toLocaleDateString()}
            </p>
          )}
        </div>

        {/* Quick Stats */}
        <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-emerald-400" />
            Spending Insights
          </h3>

          <div className="space-y-4">
            {['car', 'motorcycle', 'truck', 'bus', 'van'].map(type => {
              const count = transactions.filter(
                t => t.vehicleType === type && t.status === 'completed'
              ).length;
              const total = transactions
                .filter(t => t.vehicleType === type && t.status === 'completed')
                .reduce((s, t) => s + t.amount, 0);
              if (count === 0) return null;
              return (
                <div key={type} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`h-2.5 w-2.5 rounded-full ${
                      type === 'car' ? 'bg-blue-400' :
                      type === 'motorcycle' ? 'bg-emerald-400' :
                      type === 'truck' ? 'bg-amber-400' :
                      type === 'bus' ? 'bg-purple-400' : 'bg-rose-400'
                    }`} />
                    <span className="text-sm text-slate-300 capitalize">{type}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-white font-medium">₹{total}</p>
                    <p className="text-xs text-slate-500">{count} trips</p>
                  </div>
                </div>
              );
            })}
            {transactions.filter(t => t.status === 'completed').length === 0 && (
              <p className="text-slate-500 text-sm">No trips yet. Head to a toll booth to get started!</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <History className="h-5 w-5 text-emerald-400" />
            Recent Toll Passes
          </h3>
          <span className="text-xs text-slate-500">{transactions.length} records</span>
        </div>

        {transactions.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            <History className="h-10 w-10 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No toll history yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-slate-400 border-b border-slate-700">
                  <th className="text-left py-3 px-2 font-medium">Vehicle</th>
                  <th className="text-left py-3 px-2 font-medium">Booth</th>
                  <th className="text-left py-3 px-2 font-medium">Type</th>
                  <th className="text-right py-3 px-2 font-medium">Amount</th>
                  <th className="text-right py-3 px-2 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map(txn => (
                  <tr key={txn.id} className="border-b border-slate-700/50 hover:bg-slate-700/30">
                    <td className="py-3 px-2 text-white font-medium">{txn.vehicleNo}</td>
                    <td className="py-3 px-2 text-slate-300">{txn.boothName}</td>
                    <td className="py-3 px-2">
                      <span className={`text-xs capitalize px-2 py-0.5 rounded-full ${
                        txn.vehicleType === 'car' ? 'bg-blue-500/20 text-blue-300' :
                        txn.vehicleType === 'motorcycle' ? 'bg-emerald-500/20 text-emerald-300' :
                        txn.vehicleType === 'truck' ? 'bg-amber-500/20 text-amber-300' :
                        txn.vehicleType === 'bus' ? 'bg-purple-500/20 text-purple-300' :
                        'bg-rose-500/20 text-rose-300'
                      }`}>
                        {txn.vehicleType}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-right">
                      <span className={`font-medium ${
                        txn.status === 'completed' ? 'text-emerald-400' : 'text-red-400'
                      }`}>
                        ₹{txn.amount}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-right text-slate-400 text-xs">
                      {new Date(txn.timestamp).toLocaleDateString()}{' '}
                      {new Date(txn.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
