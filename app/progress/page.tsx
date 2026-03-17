'use client';

import { useState, useEffect } from 'react';
import { TrendingUp, Plus, Trash2, Scale, Dumbbell } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface WeightEntry {
  date: string;
  weight: number;
}

interface StrengthEntry {
  date: string;
  exercise: string;
  weight: number;
  reps: number;
}

const EXERCISES = ['Barbell Squat', 'Deadlift', 'Barbell Bench Press', 'Overhead Press', 'Barbell Row'];

export default function ProgressPage() {
  const [weightLog, setWeightLog] = useState<WeightEntry[]>([]);
  const [strengthLog, setStrengthLog] = useState<StrengthEntry[]>([]);
  const [newWeight, setNewWeight] = useState('');
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [newStrengthExercise, setNewStrengthExercise] = useState('Barbell Squat');
  const [newStrengthWeight, setNewStrengthWeight] = useState('');
  const [newStrengthReps, setNewStrengthReps] = useState('');
  const [selectedExercise, setSelectedExercise] = useState('Barbell Squat');
  const [activeTab, setActiveTab] = useState<'weight' | 'strength'>('weight');

  useEffect(() => {
    try {
      const wl = localStorage.getItem('weightLog');
      const sl = localStorage.getItem('strengthLog');
      if (wl) setWeightLog(JSON.parse(wl));
      if (sl) setStrengthLog(JSON.parse(sl));
    } catch { /* ignore */ }
  }, []);

  const saveWeightLog = (log: WeightEntry[]) => {
    setWeightLog(log);
    localStorage.setItem('weightLog', JSON.stringify(log));
  };

  const saveStrengthLog = (log: StrengthEntry[]) => {
    setStrengthLog(log);
    localStorage.setItem('strengthLog', JSON.stringify(log));
  };

  const addWeight = () => {
    if (!newWeight || !newDate) return;
    const entry: WeightEntry = { date: newDate, weight: Number(newWeight) };
    const updated = [...weightLog, entry].sort((a, b) => a.date.localeCompare(b.date));
    saveWeightLog(updated);
    setNewWeight('');
  };

  const addStrength = () => {
    if (!newStrengthWeight || !newStrengthReps) return;
    const entry: StrengthEntry = {
      date: newDate,
      exercise: newStrengthExercise,
      weight: Number(newStrengthWeight),
      reps: Number(newStrengthReps),
    };
    const updated = [...strengthLog, entry].sort((a, b) => a.date.localeCompare(b.date));
    saveStrengthLog(updated);
    setNewStrengthWeight('');
    setNewStrengthReps('');
  };

  const strengthChartData = strengthLog
    .filter((e) => e.exercise === selectedExercise)
    .map((e) => ({
      date: e.date,
      weight: e.weight,
      volume: e.weight * e.reps,
    }));

  return (
    <div className="min-h-screen bg-gray-950 text-white p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-500/20 rounded-xl">
            <TrendingUp className="w-7 h-7 text-blue-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">Progress Tracker</h1>
            <p className="text-gray-400">Track weight, strength & training volume</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 bg-gray-900 p-1 rounded-xl border border-gray-800 w-fit">
          {([['weight', 'Body Weight', Scale], ['strength', 'Strength', Dumbbell]] as const).map(([tab, label, Icon]) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === tab ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              <Icon className="w-4 h-4" />{label}
            </button>
          ))}
        </div>

        {activeTab === 'weight' && (
          <div className="space-y-6">
            {/* Add Weight */}
            <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
              <h2 className="text-lg font-semibold text-white mb-4">Log Weight</h2>
              <div className="flex flex-wrap gap-3 items-end">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Date</label>
                  <input
                    type="date"
                    className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Weight (kg)</label>
                  <input
                    type="number"
                    placeholder="e.g. 80.5"
                    step="0.1"
                    className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors w-36"
                    value={newWeight}
                    onChange={(e) => setNewWeight(e.target.value)}
                  />
                </div>
                <button
                  onClick={addWeight}
                  className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-xl font-medium transition-colors"
                >
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>
            </div>

            {/* Weight Chart */}
            {weightLog.length > 1 && (
              <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
                <h3 className="text-lg font-semibold text-white mb-4">Weight Trend</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={weightLog}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="date" stroke="#6B7280" tick={{ fontSize: 11 }} />
                    <YAxis stroke="#6B7280" tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
                    <Tooltip contentStyle={{ background: '#1F2937', border: '1px solid #374151', borderRadius: '8px', color: '#fff' }} />
                    <Line type="monotone" dataKey="weight" stroke="#3B82F6" strokeWidth={2} dot={{ fill: '#3B82F6', r: 4 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Weight Log Table */}
            {weightLog.length > 0 && (
              <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
                <h3 className="text-lg font-semibold text-white mb-4">Weight Log</h3>
                <div className="space-y-2">
                  {[...weightLog].reverse().map((entry, i) => (
                    <div key={i} className="flex justify-between items-center py-2 border-b border-gray-800 last:border-0">
                      <span className="text-gray-400 text-sm">{entry.date}</span>
                      <div className="flex items-center gap-4">
                        <span className="text-white font-medium">{entry.weight} kg</span>
                        <button
                          onClick={() => saveWeightLog(weightLog.filter((_, j) => j !== weightLog.length - 1 - i))}
                          className="text-gray-600 hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {weightLog.length === 0 && (
              <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800 text-center">
                <Scale className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                <p className="text-gray-400">No weight entries yet. Start logging your weight above.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'strength' && (
          <div className="space-y-6">
            {/* Add Strength Entry */}
            <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
              <h2 className="text-lg font-semibold text-white mb-4">Log Strength</h2>
              <div className="flex flex-wrap gap-3 items-end">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Date</label>
                  <input
                    type="date"
                    className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Exercise</label>
                  <select
                    className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors"
                    value={newStrengthExercise}
                    onChange={(e) => setNewStrengthExercise(e.target.value)}
                  >
                    {EXERCISES.map((ex) => <option key={ex}>{ex}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Weight (kg)</label>
                  <input
                    type="number"
                    placeholder="100"
                    className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors w-24"
                    value={newStrengthWeight}
                    onChange={(e) => setNewStrengthWeight(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Reps</label>
                  <input
                    type="number"
                    placeholder="5"
                    className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors w-20"
                    value={newStrengthReps}
                    onChange={(e) => setNewStrengthReps(e.target.value)}
                  />
                </div>
                <button
                  onClick={addStrength}
                  className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-xl font-medium transition-colors"
                >
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>
            </div>

            {/* Strength Chart */}
            {strengthLog.length > 0 && (
              <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <h3 className="text-lg font-semibold text-white">Strength Trend</h3>
                  <select
                    className="bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white text-sm focus:outline-none"
                    value={selectedExercise}
                    onChange={(e) => setSelectedExercise(e.target.value)}
                  >
                    {EXERCISES.map((ex) => <option key={ex}>{ex}</option>)}
                  </select>
                </div>
                {strengthChartData.length > 1 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={strengthChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="date" stroke="#6B7280" tick={{ fontSize: 11 }} />
                      <YAxis stroke="#6B7280" tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
                      <Tooltip contentStyle={{ background: '#1F2937', border: '1px solid #374151', borderRadius: '8px', color: '#fff' }} />
                      <Line type="monotone" dataKey="weight" stroke="#8B5CF6" strokeWidth={2} name="Weight (kg)" dot={{ fill: '#8B5CF6', r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-gray-400 text-sm">Add at least 2 entries for {selectedExercise} to see a trend.</p>
                )}
              </div>
            )}

            {/* Strength Log */}
            {strengthLog.length > 0 && (
              <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
                <h3 className="text-lg font-semibold text-white mb-4">Strength Log</h3>
                <div className="space-y-2">
                  {[...strengthLog].reverse().map((entry, i) => (
                    <div key={i} className="flex justify-between items-center py-2 border-b border-gray-800 last:border-0">
                      <div>
                        <span className="text-white text-sm font-medium">{entry.exercise}</span>
                        <span className="text-gray-400 text-xs ml-2">{entry.date}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-purple-300 font-medium text-sm">{entry.weight}kg × {entry.reps}</span>
                        <button
                          onClick={() => saveStrengthLog(strengthLog.filter((_, j) => j !== strengthLog.length - 1 - i))}
                          className="text-gray-600 hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {strengthLog.length === 0 && (
              <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800 text-center">
                <Dumbbell className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                <p className="text-gray-400">No strength entries yet. Start logging your lifts above.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
