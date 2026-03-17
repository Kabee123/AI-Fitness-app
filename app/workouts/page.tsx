'use client';

import { useState } from 'react';
import { Dumbbell, ChevronDown, Loader2, Sparkles, ChevronRight, ChevronUp, Info } from 'lucide-react';
import type { WorkoutProgram, WorkoutDay } from '@/models/Exercise';

type TrainingType = 'strength' | 'hypertrophy' | 'power' | 'soccer' | 'basketball';
type TrainingSplit = 'full_body' | 'upper_lower' | 'push_pull_legs';

interface FormState {
  trainingType: TrainingType;
  trainingSplit: TrainingSplit;
  daysPerWeek: number;
  equipment: string[];
  injuries: string[];
}

const TRAINING_TYPES: { value: TrainingType; label: string; desc: string }[] = [
  { value: 'strength', label: 'Strength', desc: 'Heavy loads, 3-6 reps, max force' },
  { value: 'hypertrophy', label: 'Hypertrophy', desc: 'Muscle growth, 8-15 reps' },
  { value: 'power', label: 'Power', desc: 'Explosive, 1-5 reps, velocity' },
  { value: 'soccer', label: 'Soccer Athletic', desc: 'Speed, agility, lower body power' },
  { value: 'basketball', label: 'Basketball Athletic', desc: 'Vertical, agility, full body power' },
];

const SPLITS: { value: TrainingSplit; label: string; desc: string }[] = [
  { value: 'full_body', label: 'Full Body', desc: 'All muscle groups each session' },
  { value: 'upper_lower', label: 'Upper/Lower', desc: 'Alternate upper and lower days' },
  { value: 'push_pull_legs', label: 'Push/Pull/Legs', desc: 'Group by movement pattern' },
];

const EQUIPMENT_OPTIONS = ['barbell', 'dumbbells', 'cable', 'machine', 'resistance_band', 'bodyweight', 'medicine_ball'];
const INJURY_OPTIONS = ['shoulder', 'knee', 'lower_back', 'elbow', 'ankle', 'hamstring', 'hip'];

function WorkoutDayCard({ day }: { day: WorkoutDay }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-4 hover:bg-gray-750 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-500/20 rounded-lg">
            <Dumbbell className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-left">
            <span className="font-semibold text-white">{day.day}</span>
            <div className="text-xs text-gray-400 mt-0.5 capitalize">{day.focus}</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs bg-gray-700 text-gray-300 px-2 py-1 rounded-lg">{day.totalSets} sets</span>
          {expanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronRight className="w-4 h-4 text-gray-400" />}
        </div>
      </button>

      {expanded && (
        <div className="border-t border-gray-700 p-4 space-y-3">
          {day.exercises.length === 0 ? (
            <p className="text-gray-400 text-sm">No exercises available with current equipment/injury restrictions.</p>
          ) : (
            day.exercises.map((ex, i) => (
              <div key={i} className="flex items-start justify-between py-2 border-b border-gray-700 last:border-0">
                <div>
                  <div className="font-medium text-white text-sm">{ex.exercise.name}</div>
                  <div className="text-xs text-gray-400 mt-0.5 capitalize">
                    {ex.exercise.primary_muscle} · {ex.exercise.equipment} · {ex.exercise.difficulty}
                  </div>
                </div>
                <div className="text-right text-sm ml-4">
                  <div className="text-purple-300 font-medium">{ex.sets} × {ex.reps}</div>
                  <div className="text-xs text-gray-400">rest: {ex.rest}</div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default function WorkoutsPage() {
  const [form, setForm] = useState<FormState>({
    trainingType: 'hypertrophy',
    trainingSplit: 'upper_lower',
    daysPerWeek: 4,
    equipment: ['barbell', 'dumbbells', 'cable', 'machine', 'bodyweight'],
    injuries: [],
  });
  const [loading, setLoading] = useState(false);
  const [program, setProgram] = useState<WorkoutProgram | null>(null);
  const [explanation, setExplanation] = useState('');
  const [error, setError] = useState('');

  const toggleEquipment = (item: string) => {
    setForm((f) => ({
      ...f,
      equipment: f.equipment.includes(item)
        ? f.equipment.filter((e) => e !== item)
        : [...f.equipment, item],
    }));
  };

  const toggleInjury = (item: string) => {
    setForm((f) => ({
      ...f,
      injuries: f.injuries.includes(item)
        ? f.injuries.filter((e) => e !== item)
        : [...f.injuries, item],
    }));
  };

  const handleGenerate = async (withAI = false) => {
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/generate-workout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, withAIExplanation: withAI }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setProgram(data.program);
      if (data.explanation) setExplanation(data.explanation);

      // Save to dashboard
      const firstDay = data.program.days[0];
      if (firstDay) {
        const stored = JSON.parse(localStorage.getItem('dashboardData') || '{}');
        localStorage.setItem('dashboardData', JSON.stringify({
          ...stored,
          todayWorkout: firstDay.day,
          workoutFocus: firstDay.focus,
        }));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="p-3 bg-purple-500/20 rounded-xl">
            <Dumbbell className="w-7 h-7 text-purple-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">Workout Generator</h1>
            <p className="text-gray-400">Generate a personalized training program</p>
          </div>
        </div>

        {/* Form */}
        <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 space-y-6">
          {/* Training Type */}
          <div>
            <label className="block text-sm text-gray-400 mb-3">Training Type</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {TRAINING_TYPES.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setForm({ ...form, trainingType: t.value })}
                  className={`p-3 rounded-xl border text-left transition-colors ${form.trainingType === t.value ? 'bg-purple-600 border-purple-500' : 'bg-gray-800 border-gray-700 hover:border-gray-500'}`}
                >
                  <div className="font-medium text-white text-sm">{t.label}</div>
                  <div className="text-xs text-gray-400 mt-0.5">{t.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Split */}
          <div>
            <label className="block text-sm text-gray-400 mb-3">Training Split</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {SPLITS.map((s) => (
                <button
                  key={s.value}
                  onClick={() => setForm({ ...form, trainingSplit: s.value })}
                  className={`p-3 rounded-xl border text-left transition-colors ${form.trainingSplit === s.value ? 'bg-purple-600 border-purple-500' : 'bg-gray-800 border-gray-700 hover:border-gray-500'}`}
                >
                  <div className="font-medium text-white text-sm">{s.label}</div>
                  <div className="text-xs text-gray-400 mt-0.5">{s.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Days per Week */}
          <div>
            <label className="block text-sm text-gray-400 mb-3">Days per Week: <span className="text-white font-bold">{form.daysPerWeek}</span></label>
            <input
              type="range"
              min={3}
              max={6}
              value={form.daysPerWeek}
              onChange={(e) => setForm({ ...form, daysPerWeek: Number(e.target.value) })}
              className="w-full accent-purple-500"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              {[3, 4, 5, 6].map((d) => <span key={d}>{d}</span>)}
            </div>
          </div>

          {/* Equipment */}
          <div>
            <label className="block text-sm text-gray-400 mb-3">Available Equipment</label>
            <div className="flex flex-wrap gap-2">
              {EQUIPMENT_OPTIONS.map((eq) => (
                <button
                  key={eq}
                  onClick={() => toggleEquipment(eq)}
                  className={`px-3 py-1.5 rounded-lg text-sm capitalize transition-colors ${form.equipment.includes(eq) ? 'bg-purple-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
                >
                  {eq.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* Injury Restrictions */}
          <div>
            <label className="block text-sm text-gray-400 mb-3">Injury Restrictions (optional)</label>
            <div className="flex flex-wrap gap-2">
              {INJURY_OPTIONS.map((inj) => (
                <button
                  key={inj}
                  onClick={() => toggleInjury(inj)}
                  className={`px-3 py-1.5 rounded-lg text-sm capitalize transition-colors ${form.injuries.includes(inj) ? 'bg-red-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
                >
                  {inj.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-900/30 border border-red-800 rounded-xl text-red-300 text-sm">{error}</div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => handleGenerate(false)}
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white px-6 py-3 rounded-xl font-semibold transition-colors"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Dumbbell className="w-4 h-4" />}
              Generate Program
            </button>
            <button
              onClick={() => handleGenerate(true)}
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-6 py-3 rounded-xl font-semibold transition-colors"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              Generate + AI Explanation
            </button>
          </div>
        </div>

        {/* Program Output */}
        {program && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Program Header */}
            <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-white">{program.name}</h2>
                  <p className="text-gray-400 mt-1">{program.split} · {program.daysPerWeek} days/week · {program.weeks} weeks</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className="bg-purple-900/40 text-purple-300 px-3 py-1 rounded-lg text-sm capitalize">{program.type}</span>
                  <span className="bg-gray-800 text-gray-300 px-3 py-1 rounded-lg text-sm">{program.days.length} sessions</span>
                </div>
              </div>
            </div>

            {/* AI Explanation */}
            {explanation && (
              <div className="bg-indigo-900/30 rounded-2xl p-6 border border-indigo-700">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-5 h-5 text-indigo-400" />
                  <h3 className="text-indigo-300 font-semibold">AI Coach Explanation</h3>
                </div>
                <p className="text-gray-300 leading-relaxed">{explanation}</p>
              </div>
            )}

            {/* Workout Days */}
            <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
              <h3 className="text-lg font-semibold text-white mb-4">Training Schedule</h3>
              <div className="space-y-3">
                {program.days.map((day, i) => (
                  <WorkoutDayCard key={i} day={day} />
                ))}
              </div>
              <div className="mt-4 p-3 bg-gray-800 rounded-xl flex items-start gap-2">
                <Info className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                <p className="text-xs text-gray-400">Rep ranges and sets are based on your training type. Adjust weights to maintain proper form throughout all sets. Progressive overload is key — aim to increase weight or reps each week.</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
