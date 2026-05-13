import { useState, useEffect } from 'react';
import { tollBoothApi, transactionApi } from '@/services/api';
import { TollBooth, TollTransaction } from '@/types';
import {
  Loader2,
  Road,
  Activity,
  CheckCircle,
  XCircle,
  Clock,
  Search,
} from 'lucide-react';

export default function OperatorDashboard() {
  const [booths, setBooths] = useState<TollBooth[]>([]);
  const [transactions, setTransactions] = useState<TollTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [b, t] = await Promise.all([
        tollBoothApi.getAll(),
        transactionApi.getRecent(50),
      ]);
      setBooths(b);
      setTransactions(t);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredTxns = transactions.filter(t =>
    t.vehicleNo.toLowerCase().includes(search.toLowerCase()) ||
    t.boothName.toLowerCase().includes(search.toLowerCase())
  );

  const activeBooths = booths.filter(b => b.status === 'active').length;
  const completedToday = transactions.filter(t => {
    const today = new Date().toDateString();
    return t.status === 'completed' && new Date(t.timestamp).toDateString() === today;
  }).length;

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
        <h1 className="text-2xl font-bold text-white">Operator Dashboard</h1>
        <p className="text-slate-400 text-sm mt-1">Monitor toll operations in real-time</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="h-9 w-9 bg-emerald-500/10 rounded-lg flex items-center justify-center">
              <Road className="h-4 w-4 text-emerald-400" />
            </div>
            <span className="text-slate-400 text-sm">Active Booths</span>
          </div>
          <p className="text-2xl font-bold text-white">{activeBooths}/{booths.length}</p>
        </div>

        <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="h-9 w-9 bg-blue-500/10 rounded-lg flex items-center justify-center">
              <Activity className="h-4 w-4 text-blue-400" />
            </div>
            <span className="text-slate-400 text-sm">Today's Passes</span>
          </div>
          <p className="text-2xl font-bold text-white">{completedToday}</p>
        </div>

        <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="h-9 w-9 bg-amber-500/10 rounded-lg flex items-center justify-center">
              <Clock className="h-4 w-4 text-amber-400" />
            </div>
            <span className="text-slate-400 text-sm">Recent Transactions</span>
          </div>
          <p className="text-2xl font-bold text-white">{transactions.length}</p>
        </div>
      </div>

      {/* Booth Status */}
      <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Road className="h-5 w-5 text-emerald-400" />
          Toll Booth Status
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {booths.map(booth => (
            <div key={booth.id} className={`flex items-center justify-between p-3 rounded-lg border ${
              booth.status === 'active'
                ? 'bg-emerald-500/5 border-emerald-500/20'
                : booth.status === 'maintenance'
                ? 'bg-amber-500/5 border-amber-500/20'
                : 'bg-slate-700/30 border-slate-600'
            }`}>
              <div>
                <p className="text-sm text-white font-medium">{booth.name}</p>
                <p className="text-xs text-slate-400">{booth.location}</p>
              </div>
              <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                booth.status === 'active'
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : booth.status === 'maintenance'
                  ? 'bg-amber-500/20 text-amber-300'
                  : 'bg-slate-500/20 text-slate-300'
              }`}>
                {booth.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Activity className="h-5 w-5 text-emerald-400" />
            Recent Transactions
          </h3>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search..."
              className="bg-slate-700/50 border border-slate-600 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-slate-400 border-b border-slate-700">
                <th className="text-left py-2 px-2 font-medium">Vehicle</th>
                <th className="text-left py-2 px-2 font-medium">Booth</th>
                <th className="text-right py-2 px-2 font-medium">Amount</th>
                <th className="text-center py-2 px-2 font-medium">Status</th>
                <th className="text-right py-2 px-2 font-medium">Time</th>
              </tr>
            </thead>
            <tbody>
              {filteredTxns.map(txn => (
                <tr key={txn.id} className="border-b border-slate-700/50 hover:bg-slate-700/30">
                  <td className="py-2 px-2 text-white font-medium">{txn.vehicleNo}</td>
                  <td className="py-2 px-2 text-slate-300 text-xs">{txn.boothName}</td>
                  <td className="py-2 px-2 text-right text-white">₹{txn.amount}</td>
                  <td className="py-2 px-2 text-center">
                    {txn.status === 'completed' ? (
                      <CheckCircle className="h-4 w-4 text-emerald-400 inline" />
                    ) : txn.status === 'failed' ? (
                      <XCircle className="h-4 w-4 text-red-400 inline" />
                    ) : (
                      <Clock className="h-4 w-4 text-amber-400 inline" />
                    )}
                  </td>
                  <td className="py-2 px-2 text-right text-slate-400 text-xs">
                    {new Date(txn.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
