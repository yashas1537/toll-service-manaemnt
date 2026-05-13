import { useState, useEffect } from 'react';
import { tollBoothApi } from '@/services/api';
import { TollBooth } from '@/types';
import {
  Road,
  Loader2,
  MapPin,
  Power,
  Wrench,
  Activity,
} from 'lucide-react';

export default function ManageBooths() {
  const [booths, setBooths] = useState<TollBooth[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    loadBooths();
  }, []);

  const loadBooths = async () => {
    setLoading(true);
    try {
      const b = await tollBoothApi.getAll();
      setBooths(b);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = async (booth: TollBooth) => {
    setUpdating(booth.id);
    try {
      const newStatus = booth.status === 'active' ? 'maintenance' : 'active';
      const updated = await tollBoothApi.updateStatus(booth.id, newStatus);
      setBooths(prev => prev.map(b => b.id === updated.id ? updated : b));
    } catch (err: any) {
      alert(err.message);
    } finally {
      setUpdating(null);
    }
  };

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
        <h1 className="text-2xl font-bold text-white">Manage Toll Booths</h1>
        <p className="text-slate-400 text-sm mt-1">Monitor and control toll booth operations</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {booths.map(booth => (
          <div
            key={booth.id}
            className={`bg-slate-800/60 border rounded-xl p-5 transition-colors ${
              booth.status === 'active'
                ? 'border-emerald-500/30'
                : booth.status === 'maintenance'
                ? 'border-amber-500/30'
                : 'border-slate-600'
            }`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className={`h-3 w-3 rounded-full ${
                  booth.status === 'active' ? 'bg-emerald-400 animate-pulse' :
                  booth.status === 'maintenance' ? 'bg-amber-400' : 'bg-slate-500'
                }`} />
                <span className={`text-sm font-medium capitalize ${
                  booth.status === 'active' ? 'text-emerald-300' :
                  booth.status === 'maintenance' ? 'text-amber-300' : 'text-slate-400'
                }`}>
                  {booth.status}
                </span>
              </div>
              <div className="h-10 w-10 bg-slate-700 rounded-lg flex items-center justify-center">
                <Road className="h-5 w-5 text-slate-400" />
              </div>
            </div>

            <h3 className="text-lg font-bold text-white">{booth.name}</h3>
            <div className="flex items-center gap-1 text-sm text-slate-400 mt-1">
              <MapPin className="h-3.5 w-3.5" />
              {booth.location}
            </div>

            <div className="mt-4 pt-4 border-t border-slate-700">
              <div className="grid grid-cols-2 gap-2 text-xs">
                {Object.entries(booth.rates).map(([type, rate]) => (
                  <div key={type} className="flex justify-between bg-slate-700/30 px-2 py-1 rounded">
                    <span className="text-slate-400 capitalize">{type}</span>
                    <span className="text-white font-medium">₹{rate}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                <Activity className="h-3 w-3 inline mr-1" />
                {booth.totalVehiclesPassed} vehicles
              </span>
              <button
                onClick={() => toggleStatus(booth)}
                disabled={updating === booth.id}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1 ${
                  booth.status === 'active'
                    ? 'bg-amber-500/20 text-amber-300 hover:bg-amber-500/30'
                    : 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                }`}
              >
                {updating === booth.id ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : booth.status === 'active' ? (
                  <Wrench className="h-3 w-3" />
                ) : (
                  <Power className="h-3 w-3" />
                )}
                {booth.status === 'active' ? 'Set Maintenance' : 'Activate'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
