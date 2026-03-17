'use client';

import { useState } from 'react';
import { Apple, Calculator, ChevronDown, Loader2, Sparkles, Info, UtensilsCrossed } from 'lucide-react';
import type { NutritionTargets } from '@/models/User';
import type { AIMealPlan, AIMeal } from '@/ai/mealGenerator';

interface FormState {
  age: string;
  gender: 'male' | 'female';
  weightKg: string;
  heightCm: string;
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'very_active';
  goal: 'cut' | 'bulk' | 'recomp';
  preferences: string;
}

const ACTIVITY_LABELS: Record<string, string> = {
  sedentary: 'Sedentary (desk job, little exercise)',
  light: 'Light (1–3 days/week)',
  moderate: 'Moderate (3–5 days/week)',
  very_active: 'Very Active (6–7 days/week)',
};

const GOAL_LABELS: Record<string, string> = {
  cut: 'Cut (lose fat, −400 kcal)',
  bulk: 'Bulk (build muscle, +250 kcal)',
  recomp: 'Recomp (maintain weight)',
};

function MacroCircle({ label, value, unit, color }: { label: string; value: number; unit: string; color: string }) {
  return (
    <div className={`flex flex-col items-center p-4 rounded-2xl ${color}`}>
      <span className="text-3xl font-bold text-white">{value}</span>
      <span className="text-xs text-white/70 mt-0.5">{unit}</span>
      <span className="text-sm text-white/80 font-medium mt-1">{label}</span>
    </div>
  );
}

function MealCard({ meal }: { meal: AIMeal }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full p-4 text-left hover:bg-gray-750 transition-colors"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold uppercase tracking-widest text-gray-500">{meal.name}</span>
              <span className="text-xs text-gray-500">{meal.time}</span>
            </div>
            <div className="font-semibold text-white mt-0.5">{meal.dishName}</div>
          </div>
          <span className="text-orange-400 font-bold text-sm whitespace-nowrap">{meal.calories} kcal</span>
        </div>
        <div className="flex gap-3 mt-2 text-xs">
          <span className="bg-blue-900/40 text-blue-300 px-2 py-0.5 rounded-lg">P {meal.protein}g</span>
          <span className="bg-green-900/40 text-green-300 px-2 py-0.5 rounded-lg">C {meal.carbs}g</span>
          <span className="bg-yellow-900/40 text-yellow-300 px-2 py-0.5 rounded-lg">F {meal.fat}g</span>
        </div>
      </button>

      {open && (
        <div className="border-t border-gray-700 p-4 space-y-3">
          <div className="space-y-1.5">
            {meal.ingredients.map((ing, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span className="text-gray-300">{ing.name}</span>
                <div className="flex items-center gap-3 text-right">
                  <span className="text-gray-500 text-xs">{ing.amount}</span>
                  <span className="text-gray-400 text-xs w-16 text-right">{ing.calories} kcal</span>
                </div>
              </div>
            ))}
          </div>
          {meal.cookingNotes && (
            <div className="flex items-start gap-2 pt-2 border-t border-gray-700">
              <UtensilsCrossed className="w-3.5 h-3.5 text-gray-500 mt-0.5 shrink-0" />
              <p className="text-xs text-gray-400 italic">{meal.cookingNotes}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function NutritionPage() {
  const [form, setForm] = useState<FormState>({
    age: '',
    gender: 'male',
    weightKg: '',
    heightCm: '',
    activityLevel: 'moderate',
    goal: 'recomp',
    preferences: '',
  });
  const [loading, setLoading] = useState(false);
  const [targets, setTargets] = useState<NutritionTargets | null>(null);
  const [mealPlan, setMealPlan] = useState<AIMealPlan | null>(null);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!form.age || !form.weightKg || !form.heightCm) {
      setError('Please fill in age, weight, and height.');
      return;
    }
    setError('');
    setLoading(true);
    setMealPlan(null);

    try {
      const res = await fetch('/api/generate-meal-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          age: Number(form.age),
          gender: form.gender,
          weightKg: Number(form.weightKg),
          heightCm: Number(form.heightCm),
          activityLevel: form.activityLevel,
          goal: form.goal,
          preferences: form.preferences,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setTargets(data.targets);
      setMealPlan(data.mealPlan);

      // persist to dashboard
      localStorage.setItem('dashboardData', JSON.stringify({
        calories: data.targets.calories,
        protein: data.targets.proteinG,
        carbs: data.targets.carbsG,
        fat: data.targets.fatG,
      }));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-4 md:p-8">
      <div className="max-w-3xl mx-auto space-y-8">

        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="p-3 bg-green-500/20 rounded-xl">
            <Apple className="w-7 h-7 text-green-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">Nutrition Planner</h1>
            <p className="text-gray-400">Personalised calories, macros & AI-generated meal plan</p>
          </div>
        </div>

        {/* Form */}
        <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 space-y-5">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <Calculator className="w-5 h-5 text-green-400" /> Your Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Age</label>
              <input
                type="number"
                placeholder="25"
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Gender</label>
              <div className="flex gap-3">
                {(['male', 'female'] as const).map((g) => (
                  <button
                    key={g}
                    onClick={() => setForm({ ...form, gender: g })}
                    className={`flex-1 py-3 rounded-xl border font-medium capitalize transition-colors ${form.gender === g ? 'bg-green-600 border-green-500 text-white' : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500'}`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Weight (kg)</label>
              <input
                type="number"
                placeholder="80"
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                value={form.weightKg}
                onChange={(e) => setForm({ ...form, weightKg: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Height (cm)</label>
              <input
                type="number"
                placeholder="178"
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                value={form.heightCm}
                onChange={(e) => setForm({ ...form, heightCm: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Activity Level</label>
              <div className="relative">
                <select
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white appearance-none focus:outline-none focus:border-green-500 transition-colors"
                  value={form.activityLevel}
                  onChange={(e) => setForm({ ...form, activityLevel: e.target.value as FormState['activityLevel'] })}
                >
                  {Object.entries(ACTIVITY_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
                <ChevronDown className="absolute right-3 top-3.5 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Goal</label>
              <div className="relative">
                <select
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white appearance-none focus:outline-none focus:border-green-500 transition-colors"
                  value={form.goal}
                  onChange={(e) => setForm({ ...form, goal: e.target.value as FormState['goal'] })}
                >
                  {Object.entries(GOAL_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
                <ChevronDown className="absolute right-3 top-3.5 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Preferences */}
          <div>
            <label className="block text-sm text-gray-400 mb-1">
              Dietary preferences <span className="text-gray-600">(optional)</span>
            </label>
            <input
              type="text"
              placeholder="e.g. vegetarian, no dairy, high-protein breakfast, Mediterranean style, no fish…"
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors text-sm"
              value={form.preferences}
              onChange={(e) => setForm({ ...form, preferences: e.target.value })}
            />
          </div>

          {error && (
            <div className="p-3 bg-red-900/30 border border-red-800 rounded-xl text-red-300 text-sm">{error}</div>
          )}

          <button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white px-6 py-3.5 rounded-xl font-semibold transition-colors"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                AI is building your meal plan…
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate Meal Plan
              </>
            )}
          </button>
        </div>

        {/* Results */}
        {targets && mealPlan && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">

            {/* Macro targets */}
            <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
              <h2 className="text-lg font-semibold text-white mb-5">Daily Targets</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                <MacroCircle label="Calories" value={targets.calories} unit="kcal" color="bg-orange-600" />
                <MacroCircle label="Protein" value={targets.proteinG} unit="grams" color="bg-blue-600" />
                <MacroCircle label="Carbs" value={targets.carbsG} unit="grams" color="bg-green-600" />
                <MacroCircle label="Fat" value={targets.fatG} unit="grams" color="bg-yellow-600" />
              </div>
              <div className="flex flex-wrap gap-4 text-sm pt-4 border-t border-gray-800 text-gray-400">
                <span>BMR: <span className="text-white font-medium">{targets.bmr} kcal</span></span>
                <span>TDEE: <span className="text-white font-medium">{targets.tdee} kcal</span></span>
                <span>Actual plan total: <span className="text-white font-medium">{mealPlan.totalCalories} kcal</span></span>
              </div>
            </div>

            {/* Meal plan */}
            <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-semibold text-white">Your Meal Plan</h2>
                <div className="flex gap-2 text-xs">
                  <span className="bg-blue-900/40 text-blue-300 px-2 py-1 rounded-lg">P {mealPlan.totalProtein}g</span>
                  <span className="bg-green-900/40 text-green-300 px-2 py-1 rounded-lg">C {mealPlan.totalCarbs}g</span>
                  <span className="bg-yellow-900/40 text-yellow-300 px-2 py-1 rounded-lg">F {mealPlan.totalFat}g</span>
                </div>
              </div>
              <div className="space-y-3">
                {mealPlan.meals.map((meal, i) => (
                  <MealCard key={i} meal={meal} />
                ))}
              </div>
              <div className="mt-4 flex items-start gap-2 p-3 bg-gray-800 rounded-xl">
                <Info className="w-4 h-4 text-gray-500 mt-0.5 shrink-0" />
                <p className="text-xs text-gray-400">
                  Tap any meal to see its full ingredient breakdown. Adjust portion sizes to match your preferences — the macros are targets, not rules. Regenerate for a fresh set of meals.
                </p>
              </div>
            </div>

            {/* Regenerate */}
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="w-full py-3 rounded-xl border border-gray-700 text-gray-400 hover:text-white hover:border-gray-500 text-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              Regenerate meal plan
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
