import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { tollBoothApi, vehicleApi, walletApi } from '@/services/api';
import { TollBooth, Vehicle, Wallet, TollTransaction } from '@/types';
import {
  Road,
  Loader2,
  Camera,
  CreditCard,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Car,
  Scan,
} from 'lucide-react';

export default function TollBoothSimulation() {
  const { user } = useAuth();
  const [booths, setBooths] = useState<TollBooth[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedBooth, setSelectedBooth] = useState('');
  const [selectedVehicle, setSelectedVehicle] = useState('');
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    transaction?: TollTransaction;
    wallet?: Wallet;
    message: string;
  } | null>(null);
  const [showScanner, setShowScanner] = useState(false);
  const [scanInput, setScanInput] = useState('');

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [b, v, w] = await Promise.all([
        tollBoothApi.getAll(),
        vehicleApi.getMyVehicles(user!.id),
        walletApi.getWallet(user!.id),
      ]);
      setBooths(b.filter(booth => booth.status === 'active'));
      setVehicles(v);
      setWallet(w || null);
      if (v.length > 0) setSelectedVehicle(v[0].id);
      if (b.length > 0) setSelectedBooth(b[0].id);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePass = async () => {
    if (!selectedBooth || !selectedVehicle) return;
    setProcessing(true);
    setResult(null);

    try {
      const vehicle = vehicles.find(v => v.id === selectedVehicle);
      if (!vehicle) throw new Error('Please select a vehicle');

      const res = await tollBoothApi.processPass(
        vehicle.vehicleNo,
        selectedBooth,
        user!.id
      );
      setResult({
        success: true,
        transaction: res.transaction,
        wallet: res.wallet,
        message: `Toll pass successful! ₹${res.transaction.amount} deducted.`,
      });
      setWallet(res.wallet);
    } catch (err: any) {
      setResult({
        success: false,
        message: err.message || 'Transaction failed',
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleScanPass = async () => {
    if (!selectedBooth || !scanInput.trim()) return;
    setProcessing(true);
    setResult(null);

    try {
      const res = await tollBoothApi.processPass(
        scanInput.trim().toUpperCase(),
        selectedBooth,
        user!.id
      );
      setResult({
        success: true,
        transaction: res.transaction,
        wallet: res.wallet,
        message: `Toll pass successful! ₹${res.transaction.amount} deducted.`,
      });
      setWallet(res.wallet);
      setScanInput('');
      setShowScanner(false);
    } catch (err: any) {
      setResult({
        success: false,
        message: err.message || 'Transaction failed',
      });
    } finally {
      setProcessing(false);
    }
  };

  const selectedVehicleData = vehicles.find(v => v.id === selectedVehicle);
  const selectedBoothData = booths.find(b => b.id === selectedBooth);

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
        <h1 className="text-2xl font-bold text-white">Toll Booth Simulator</h1>
        <p className="text-slate-400 text-sm mt-1">Simulate passing through a toll booth</p>
      </div>

      {/* Wallet Status */}
      <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <CreditCard className="h-5 w-5 text-emerald-400" />
          <span className="text-sm text-slate-300">Wallet Balance:</span>
        </div>
        <span className="text-xl font-bold text-white">₹{wallet?.balance.toLocaleString() || 0}</span>
      </div>

      {/* Main Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Controls */}
        <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Road className="h-5 w-5 text-emerald-400" />
            Select Route
          </h3>

          {/* Booth Selection */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Toll Booth</label>
            <select
              value={selectedBooth}
              onChange={e => setSelectedBooth(e.target.value)}
              className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
            >
              {booths.map(booth => (
                <option key={booth.id} value={booth.id}>
                  {booth.name} - {booth.location}
                </option>
              ))}
            </select>
          </div>

          {selectedBoothData && (
            <div className="bg-slate-700/30 rounded-lg p-3 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Car:</span>
                <span className="text-white">₹{selectedBoothData.rates.car}</span>
              </div>
              <div className="flex justify-between text-sm mt-1">
                <span className="text-slate-400">Motorcycle:</span>
                <span className="text-white">₹{selectedBoothData.rates.motorcycle}</span>
              </div>
              <div className="flex justify-between text-sm mt-1">
                <span className="text-slate-400">Truck:</span>
                <span className="text-white">₹{selectedBoothData.rates.truck}</span>
              </div>
              <div className="flex justify-between text-sm mt-1">
                <span className="text-slate-400">Bus:</span>
                <span className="text-white">₹{selectedBoothData.rates.bus}</span>
              </div>
              <div className="flex justify-between text-sm mt-1">
                <span className="text-slate-400">Van:</span>
                <span className="text-white">₹{selectedBoothData.rates.van}</span>
              </div>
            </div>
          )}

          {/* Manual Vehicle Selection */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Select Vehicle</label>
            <select
              value={selectedVehicle}
              onChange={e => setSelectedVehicle(e.target.value)}
              className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
            >
              {vehicles.length === 0 && <option value="">No vehicles registered</option>}
              {vehicles.map(v => (
                <option key={v.id} value={v.id}>
                  {v.vehicleNo} ({v.type})
                </option>
              ))}
            </select>
          </div>

          {selectedVehicleData && selectedBoothData && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-3 mb-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-300">Toll Fee for {selectedVehicleData.type}:</span>
                <span className="text-xl font-bold text-emerald-400">
                  ₹{selectedBoothData.rates[selectedVehicleData.type]}
                </span>
              </div>
            </div>
          )}

          <button
            onClick={handlePass}
            disabled={processing || !selectedBooth || !selectedVehicle || vehicles.length === 0}
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-semibold py-3 rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2 text-lg"
          >
            {processing ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <ArrowRight className="h-5 w-5" />
            )}
            {processing ? 'Processing...' : 'Pass Through Toll'}
          </button>

          {/* Quick Scan Button */}
          <button
            onClick={() => setShowScanner(!showScanner)}
            className="w-full mt-2 bg-slate-700 hover:bg-slate-600 text-slate-300 font-medium py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <Scan className="h-4 w-4" />
            {showScanner ? 'Hide Scanner' : 'Scan Vehicle Number'}
          </button>

          {showScanner && (
            <div className="mt-3 p-3 bg-slate-700/30 rounded-lg">
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Enter Vehicle Number</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={scanInput}
                  onChange={e => setScanInput(e.target.value)}
                  placeholder="ABC-1234"
                  className="flex-1 bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 uppercase"
                />
                <button
                  onClick={handleScanPass}
                  disabled={processing || !scanInput.trim()}
                  className="bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-semibold px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
                >
                  {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
                </button>
              </div>
              <p className="text-xs text-slate-500 mt-1">Simulates QR/RFID scanning</p>
            </div>
          )}
        </div>

        {/* Right: Result */}
        <div className="bg-slate-800/60 border border-slate-700 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Camera className="h-5 w-5 text-emerald-400" />
            Transaction Result
          </h3>

          {!result ? (
            <div className="text-center py-12">
              <Car className="h-16 w-16 mx-auto text-slate-700 mb-3" />
              <p className="text-slate-500 text-sm">Select a booth and vehicle to simulate a toll pass</p>
              <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-600">
                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                System Ready
              </div>
            </div>
          ) : (
            <div className={result.success ? '' : ''}>
              {/* Result Header */}
              <div className={`rounded-xl p-6 mb-4 text-center ${
                result.success
                  ? 'bg-emerald-500/10 border border-emerald-500/30'
                  : 'bg-red-500/10 border border-red-500/30'
              }`}>
                {result.success ? (
                  <CheckCircle2 className="h-12 w-12 mx-auto text-emerald-400 mb-2" />
                ) : (
                  <XCircle className="h-12 w-12 mx-auto text-red-400 mb-2" />
                )}
                <p className={`text-lg font-semibold ${result.success ? 'text-emerald-300' : 'text-red-300'}`}>
                  {result.success ? 'Toll Pass Successful!' : 'Transaction Failed'}
                </p>
                <p className="text-sm text-slate-400 mt-1">{result.message}</p>
              </div>

              {result.success && result.transaction && (
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Transaction ID</span>
                    <span className="text-slate-300 font-mono text-xs">{result.transaction.id}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Vehicle</span>
                    <span className="text-white font-medium">{result.transaction.vehicleNo}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Booth</span>
                    <span className="text-white">{result.transaction.boothName}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Amount</span>
                    <span className="text-emerald-400 font-bold">₹{result.transaction.amount}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">New Balance</span>
                    <span className="text-white font-bold">₹{result.wallet?.balance.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Time</span>
                    <span className="text-slate-300 text-xs">
                      {new Date(result.transaction.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
