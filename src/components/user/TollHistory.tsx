import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { transactionApi } from '@/services/api';
import { TollTransaction } from '@/types';
import {
  History,
  Loader2,
  Search,
} from 'lucide-react';

export default function TollHistory() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<TollTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  const loadData = async () => {
    setLoading(true);
    try {
      const t = await transactionApi.getMyTransactions(user!.id);
      setTransactions(t);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = transactions.filter(txn => {
    const matchesSearch = txn.vehicleNo.toLowerCase().includes(search.toLowerCase()) ||
      txn.boothName.toLowerCase().includes(search.toLowerCase());
    const matchesType = typeFilter === 'all' || txn.vehicleType === typeFilter;
    return matchesSearch && matchesType;
  });

  const totalAmount = filtered
    .filter(t => t.status === 'completed')
    .reduce((s, t) => s + t.amount, 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Toll History</h1>
        <p className="text-slate-400 text-sm mt-1">View all your toll transactions</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-4">
          <p className="text-slate-400 text-xs font-medium">Total Trips</p>
          <p className="text-2xl font-bold text-white mt-1">
            {filtered.filter(t => t.status === 'completed').length}
          </p>
        </div>
        <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-4">
          <p className="text-slate-400 text-xs font-medium">Total Spent</p>
          <p className="text-2xl font-bold text-amber-400 mt-1">₹{totalAmount.toLocaleString()}</p>
        </div>
        <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-4">
          <p className="text-slate-400 text-xs font-medium">Failed Transactions</p>
          <p className="text-2xl font-bold text-red-400 mt-1">
            {filtered.filter(t => t.status === 'failed').length}
          </p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by vehicle or booth..."
            className="w-full bg-slate-800/60 border border-slate-700 rounded-lg pl-10 pr-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
          />
        </div>
        <select
          value={typeFilter}
          onChange={e => setTypeFilter(e.target.value)}
          className="bg-slate-800/60 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
        >
          <option value="all">All Types</option>
          <option value="car">Car</option>
          <option value="motorcycle">Motorcycle</option>
          <option value="van">Van</option>
          <option value="bus">Bus</option>
          <option value="truck">Truck</option>
        </select>
      </div>

      {/* Transactions */}
      {filtered.length === 0 ? (
        <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-12 text-center">
          <History className="h-12 w-12 mx-auto text-slate-600 mb-3" />
          <p className="text-slate-400 text-sm">No transactions found</p>
        </div>
      ) : (
        <div className="bg-slate-800/60 border border-slate-700 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-slate-400 border-b border-slate-700 bg-slate-800/80">
                  <th className="text-left py-3 px-4 font-medium">Vehicle</th>
                  <th className="text-left py-3 px-4 font-medium">Type</th>
                  <th className="text-left py-3 px-4 font-medium">Booth</th>
                  <th className="text-left py-3 px-4 font-medium">Location</th>
                  <th className="text-right py-3 px-4 font-medium">Amount</th>
                  <th className="text-right py-3 px-4 font-medium">Date</th>
                  <th className="text-center py-3 px-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(txn => (
                  <tr key={txn.id} className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors">
                    <td className="py-3 px-4 text-white font-medium">{txn.vehicleNo}</td>
                    <td className="py-3 px-4">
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
                    <td className="py-3 px-4 text-slate-300">{txn.boothName}</td>
                    <td className="py-3 px-4 text-slate-400 text-xs">{txn.boothLocation}</td>
                    <td className="py-3 px-4 text-right font-medium text-white">₹{txn.amount}</td>
                    <td className="py-3 px-4 text-right text-slate-400 text-xs">
                      {new Date(txn.timestamp).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        txn.status === 'completed'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : txn.status === 'failed'
                          ? 'bg-red-500/20 text-red-300'
                          : 'bg-amber-500/20 text-amber-300'
                      }`}>
                        {txn.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
