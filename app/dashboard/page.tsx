'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Activity, Apple, Dumbbell, Heart, TrendingUp, Zap, ChevronRight, Target, Calendar } from 'lucide-react';

interface DashboardData {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  todayWorkout?: string;
  workoutFocus?: string;
  activeInjury?: string;
  weeklyStreak: number;
}

const DEFAULT_DASHBOARD: DashboardData = {
  calories: 2400,
  protein: 180,
  carbs: 240,
  fat: 80,
  todayWorkout: 'Upper Body A',
  workoutFocus: 'Chest, Back, Shoulders',
  weeklyStreak: 3,
};

function MacroBar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span className="text-gray-400">{label}</span>
        <span className="text-white font-medium">{value}g</span>
      </div>
      <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData>(DEFAULT_DASHBOARD);
  const [greeting, setGreeting] = useState('Good morning');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour >= 12 && hour < 17) setGreeting('Good afternoon');
    else if (hour >= 17) setGreeting('Good evening');

    const stored = localStorage.getItem('dashboardData');
    if (stored) {
      try { setData({ ...DEFAULT_DASHBOARD, ...JSON.parse(stored) }); } catch { /* ignore */ }
    }
  }, []);

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className="min-h-screen bg-gray-950 text-white p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white">{greeting} 👋</h1>
            <p className="text-gray-400 mt-1">{today}</p>
          </div>
          <div className="flex items-center gap-3 bg-gray-800 px-4 py-2 rounded-xl">
            <Zap className="text-yellow-400 w-5 h-5" />
            <span className="text-sm text-gray-300">
              <span className="text-yellow-400 font-bold">{data.weeklyStreak}</span> day streak
            </span>
          </div>
        </div>

        {/* Daily Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Calories Card */}
          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 col-span-1">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-orange-500/20 rounded-xl">
                  <Target className="w-5 h-5 text-orange-400" />
                </div>
                <span className="text-gray-300 font-medium">Daily Calories</span>
              </div>
            </div>
            <div className="text-4xl font-bold text-white mb-1">{data.calories.toLocaleString()}</div>
            <div className="text-gray-400 text-sm">kcal target</div>
            <div className="mt-4 space-y-3">
              <MacroBar label="Protein" value={data.protein} max={250} color="bg-blue-500" />
              <MacroBar label="Carbs" value={data.carbs} max={350} color="bg-green-500" />
              <MacroBar label="Fat" value={data.fat} max={120} color="bg-yellow-500" />
            </div>
          </div>

          {/* Today's Workout */}
          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 bg-purple-500/20 rounded-xl">
                <Dumbbell className="w-5 h-5 text-purple-400" />
              </div>
              <span className="text-gray-300 font-medium">Today's Workout</span>
            </div>
            {data.todayWorkout ? (
              <>
                <div className="text-2xl font-bold text-white mb-1">{data.todayWorkout}</div>
                <div className="text-gray-400 text-sm mb-4">{data.workoutFocus}</div>
                <Link
                  href="/workouts"
                  className="flex items-center gap-2 text-purple-400 text-sm hover:text-purple-300 transition-colors"
                >
                  View program <ChevronRight className="w-4 h-4" />
                </Link>
              </>
            ) : (
              <>
                <div className="text-gray-400 mb-4">No workout generated yet</div>
                <Link
                  href="/workouts"
                  className="inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  Generate Program <ChevronRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>

          {/* Quick Stats */}
          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 bg-green-500/20 rounded-xl">
                <TrendingUp className="w-5 h-5 text-green-400" />
              </div>
              <span className="text-gray-300 font-medium">Quick Stats</span>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b border-gray-800">
                <span className="text-gray-400 text-sm">Weekly streak</span>
                <span className="text-white font-bold">{data.weeklyStreak} days</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-800">
                <span className="text-gray-400 text-sm">Protein target</span>
                <span className="text-blue-400 font-bold">{data.protein}g</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-gray-400 text-sm">Calorie goal</span>
                <span className="text-orange-400 font-bold">{data.calories} kcal</span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <NavCard
            href="/nutrition"
            icon={<Apple className="w-8 h-8" />}
            title="Nutrition"
            description="Calorie calculator, macros & meal plans"
            color="from-green-600 to-emerald-700"
            iconBg="bg-green-500/20"
            iconColor="text-green-400"
          />
          <NavCard
            href="/workouts"
            icon={<Dumbbell className="w-8 h-8" />}
            title="Workouts"
            description="Strength, hypertrophy & sport programs"
            color="from-purple-600 to-violet-700"
            iconBg="bg-purple-500/20"
            iconColor="text-purple-400"
          />
          <NavCard
            href="/rehab"
            icon={<Heart className="w-8 h-8" />}
            title="Rehab"
            description="Injury classification & rehab protocols"
            color="from-red-600 to-rose-700"
            iconBg="bg-red-500/20"
            iconColor="text-red-400"
          />
          <NavCard
            href="/progress"
            icon={<Activity className="w-8 h-8" />}
            title="Progress"
            description="Track weight, strength & volume"
            color="from-blue-600 to-cyan-700"
            iconBg="bg-blue-500/20"
            iconColor="text-blue-400"
          />
        </div>

        {/* AI Coach Banner */}
        <div className="bg-linear-to-r from-indigo-900 to-purple-900 rounded-2xl p-6 border border-indigo-700">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-indigo-500/20 rounded-xl">
                <Zap className="w-8 h-8 text-indigo-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">AI Coach</h3>
                <p className="text-indigo-300 text-sm">Get personalized advice powered by AI</p>
              </div>
            </div>
            <Link
              href="/ai-coach"
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl font-medium transition-colors"
            >
              Chat with Coach <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function NavCard({
  href, icon, title, description, iconBg, iconColor,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  color: string;
  iconBg: string;
  iconColor: string;
}) {
  return (
    <Link href={href} className="group bg-gray-900 hover:bg-gray-800 rounded-2xl p-6 border border-gray-800 hover:border-gray-600 transition-all duration-200">
      <div className={`inline-flex p-3 rounded-xl ${iconBg} mb-4`}>
        <div className={iconColor}>{icon}</div>
      </div>
      <h3 className="font-bold text-white text-lg mb-1">{title}</h3>
      <p className="text-gray-400 text-sm">{description}</p>
      <div className="flex items-center gap-1 mt-3 text-gray-500 group-hover:text-gray-300 transition-colors text-sm">
        Open <ChevronRight className="w-4 h-4" />
      </div>
    </Link>
  );
}
