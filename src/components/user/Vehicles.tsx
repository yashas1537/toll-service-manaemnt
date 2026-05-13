import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { vehicleApi } from '@/services/api';
import { Vehicle, VehicleType } from '@/types';
import {
  Car,
  Plus,
  Loader2,
  Bike,
  Truck,
  Bus,
  Package,
} from 'lucide-react';

const typeIcons: Record<VehicleType, any> = {
  car: Car,
  motorcycle: Bike,
  truck: Truck,
  bus: Bus,
  van: Package,
};

const typeColors: Record<VehicleType, string> = {
  car: 'bg-blue-500/10 text-blue-400',
  motorcycle: 'bg-emerald-500/10 text-emerald-400',
  truck: 'bg-amber-500/10 text-amber-400',
  bus: 'bg-purple-500/10 text-purple-400',
  van: 'bg-rose-500/10 text-rose-400',
};

export default function VehiclesPage() {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    vehicleNo: '',
    type: 'car' as VehicleType,
    model: '',
    color: '',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) loadVehicles();
  }, [user]);

  const loadVehicles = async () => {
    setLoading(true);
    try {
      const v = await vehicleApi.getMyVehicles(user!.id);
      setVehicles(v);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const newVehicle = await vehicleApi.register({
        vehicleNo: formData.vehicleNo.toUpperCase(),
        type: formData.type,
        ownerId: user!.id,
        model: formData.model,
        color: formData.color,
      });
      setVehicles(prev => [...prev, newVehicle]);
      setShowForm(false);
      setFormData({ vehicleNo: '', type: 'car', model: '', color: '' });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">My Vehicles</h1>
          <p className="text-slate-400 text-sm mt-1">Manage your registered vehicles</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-semibold px-4 py-2.5 rounded-lg transition-colors flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Add Vehicle
        </button>
      </div>

      {/* Add Vehicle Form */}
      {showForm && (
        <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Register New Vehicle</h3>
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-300 px-4 py-3 rounded-lg text-sm mb-4">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Vehicle Number*</label>
              <input
                type="text"
                value={formData.vehicleNo}
                onChange={e => setFormData(prev => ({ ...prev, vehicleNo: e.target.value }))}
                placeholder="ABC-1234"
                className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Vehicle Type*</label>
              <select
                value={formData.type}
                onChange={e => setFormData(prev => ({ ...prev, type: e.target.value as VehicleType }))}
                className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                required
              >
                <option value="car">Car</option>
                <option value="motorcycle">Motorcycle</option>
                <option value="van">Van</option>
                <option value="bus">Bus</option>
                <option value="truck">Truck</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Model</label>
              <input
                type="text"
                value={formData.model}
                onChange={e => setFormData(prev => ({ ...prev, model: e.target.value }))}
                placeholder="Toyota Camry"
                className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Color</label>
              <input
                type="text"
                value={formData.color}
                onChange={e => setFormData(prev => ({ ...prev, color: e.target.value }))}
                placeholder="Silver"
                className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              />
            </div>
            <div className="sm:col-span-2 flex gap-2">
              <button
                type="submit"
                disabled={submitting}
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-semibold px-6 py-2.5 rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Register Vehicle
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="bg-slate-700 hover:bg-slate-600 text-slate-300 px-6 py-2.5 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Vehicle List */}
      {vehicles.length === 0 ? (
        <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-12 text-center">
          <Car className="h-12 w-12 mx-auto text-slate-600 mb-3" />
          <p className="text-slate-400 text-sm">No vehicles registered yet</p>
          <button
            onClick={() => setShowForm(true)}
            className="text-emerald-400 hover:text-emerald-300 text-sm font-medium mt-2"
          >
            Register your first vehicle
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {vehicles.map(vehicle => {
            const Icon = typeIcons[vehicle.type] || Car;
            const colorClass = typeColors[vehicle.type] || 'bg-slate-500/10 text-slate-400';
            return (
              <div
                key={vehicle.id}
                className="bg-slate-800/60 border border-slate-700 rounded-xl p-5 hover:border-slate-600 transition-colors group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`h-12 w-12 rounded-xl ${colorClass} flex items-center justify-center`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="text-xs uppercase px-2 py-1 rounded-full bg-slate-700 text-slate-400">
                    {vehicle.type}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white tracking-wider">{vehicle.vehicleNo}</h3>
                {vehicle.model && <p className="text-sm text-slate-400 mt-1">{vehicle.model}</p>}
                {vehicle.color && <p className="text-xs text-slate-500 mt-0.5">{vehicle.color}</p>}
                <p className="text-xs text-slate-600 mt-3">
                  Added {new Date(vehicle.createdAt).toLocaleDateString()}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
