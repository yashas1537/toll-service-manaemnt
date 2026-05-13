import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { walletApi, transactionApi } from '@/services/api';
import { Wallet, TollTransaction } from '@/types';
import {
  IndianRupee,
  Plus,
  ArrowUpRight,
  History,
  Loader2,
  CreditCard,
  TrendingUp,
} from 'lucide-react';

export default function WalletPage() {
  const { user } = useAuth();
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [transactions, setTransactions] = useState<TollTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [rechargeAmount, setRechargeAmount] = useState(500);
  const [customAmount, setCustomAmount] = useState('');
  const [recharging, setRecharging] = useState(false);

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [w, t] = await Promise.all([
        walletApi.getWallet(user!.id),
        transactionApi.getMyTransactions(user!.id),
      ]);
      setWallet(w || null);
      setTransactions(t);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRecharge = async (amount: number) => {
    if (!user || !wallet) return;
    setRecharging(true);
    try {
      const updated = await walletApi.recharge(user.id, amount);
      setWallet(updated);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setRecharging(false);
    }
  };

  const totalSpent = transactions
    .filter(t => t.status === 'completed')
    .reduce((s, t) => s + t.amount, 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
      </div>
    );
  }

  const presets = [100, 200, 500, 1000, 2000, 5000];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Wallet</h1>
        <p className="text-slate-400 text-sm mt-1">Manage your toll wallet and transactions</p>
      </div>

      {/* Balance Card */}
      <div className="bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-2xl p-6 sm:p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
        
        <div className="relative">
          <div className="flex items-center gap-2 mb-1">
            <CreditCard className="h-5 w-5 text-emerald-200" />
            <span className="text-emerald-200 text-sm font-medium">Smart Toll Card</span>
          </div>
          <p className="text-4xl font-bold text-white mt-2">₹{wallet?.balance.toLocaleString() || 0}</p>
          <p className="text-emerald-200 text-sm mt-1">Available Balance</p>
          
          <div className="flex items-center gap-4 mt-4 text-xs text-emerald-200">
            <span>Total Spent: ₹{totalSpent.toLocaleString()}</span>
            <span>Transactions: {transactions.filter(t => t.status === 'completed').length}</span>
          </div>
        </div>
      </div>

      {/* Recharge */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-800/60 border border-slate-700 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Plus className="h-5 w-5 text-emerald-400" />
            Add Money
          </h3>

          <div className="flex flex-wrap gap-2 mb-4">
            {presets.map(amount => (
              <button
                key={amount}
                onClick={() => {
                  setRechargeAmount(amount);
                  setCustomAmount('');
                }}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  rechargeAmount === amount && !customAmount
                    ? 'bg-emerald-500 text-slate-900'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                ₹{amount}
              </button>
            ))}
          </div>

          <div className="flex gap-2 mb-4">
            <input
              type="number"
              value={customAmount}
              onChange={e => {
                setCustomAmount(e.target.value);
                setRechargeAmount(0);
              }}
              placeholder="Custom amount"
              className="flex-1 bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
            />
            <button
              onClick={() => handleRecharge(customAmount ? parseInt(customAmount) : rechargeAmount)}
              disabled={recharging || (!customAmount && rechargeAmount === 0)}
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-semibold px-6 py-2.5 rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {recharging ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ArrowUpRight className="h-4 w-4" />
              )}
              Add
            </button>
          </div>
        </div>

        {/* Quick stats */}
        <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-emerald-400" />
            Wallet Stats
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-slate-400 text-sm">Current Balance</span>
              <span className="text-white font-semibold">₹{wallet?.balance.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400 text-sm">Total Spent</span>
              <span className="text-amber-400 font-semibold">₹{totalSpent.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400 text-sm">Trips</span>
              <span className="text-white font-semibold">{transactions.filter(t => t.status === 'completed').length}</span>
            </div>
            <div className="pt-3 border-t border-slate-700">
              <p className="text-xs text-slate-500">
                Last recharged: {wallet?.lastRecharged ? new Date(wallet.lastRecharged).toLocaleDateString() : 'Never'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Transaction History */}
      <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <History className="h-5 w-5 text-emerald-400" />
            Transaction History
          </h3>
        </div>

        {transactions.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            <History className="h-10 w-10 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No transactions yet</p>
          </div>
        ) : (
          <div className="space-y-2">
            {transactions.map(txn => {
              const isDebit = txn.status === 'completed';
              return (
                <div
                  key={txn.id}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-700/30 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${
                      isDebit ? 'bg-red-500/10' : 'bg-emerald-500/10'
                    }`}>
                      {isDebit ? (
                        <ArrowUpRight className="h-4 w-4 text-red-400" />
                      ) : (
                        <IndianRupee className="h-4 w-4 text-emerald-400" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm text-white font-medium">
                        {isDebit ? `Toll Pass - ${txn.boothName}` : 'Wallet Recharge'}
                      </p>
                      <p className="text-xs text-slate-500">
                        {txn.vehicleNo} · {new Date(txn.timestamp).toLocaleDateString()} {new Date(txn.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                  <span className={`font-semibold ${
                    isDebit ? 'text-red-400' : 'text-emerald-400'
                  }`}>
                    {isDebit ? '-' : '+'}₹{txn.amount}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
