import Link from 'next/link';
import { Zap, Apple, Dumbbell, Heart, TrendingUp, ChevronRight, Shield, Brain, Target } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Hero */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-linear-to-br from-indigo-900/30 via-gray-950 to-purple-900/20 pointer-events-none" />
        <div className="relative max-w-5xl mx-auto px-6 py-20 md:py-32 text-center">
          <div className="inline-flex items-center gap-2 bg-indigo-900/40 border border-indigo-700 px-4 py-2 rounded-full text-sm text-indigo-300 mb-8">
            <Zap className="w-4 h-4" /> AI-Powered Fitness Platform
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-white mb-6 leading-tight">
            Train Smarter.<br />
            <span className="text-transparent bg-clip-text bg-linear-to-r from-indigo-400 to-purple-400">
              Recover Faster.
            </span>
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10">
            Your complete AI fitness platform — personalized workout programs, nutrition plans, and injury rehab protocols powered by artificial intelligence.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-4 rounded-2xl font-bold text-lg transition-colors"
            >
              Get Started <ChevronRight className="w-5 h-5" />
            </Link>
            <Link
              href="/workouts"
              className="inline-flex items-center justify-center gap-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 text-white px-8 py-4 rounded-2xl font-bold text-lg transition-colors"
            >
              Generate Workout
            </Link>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="max-w-5xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center text-white mb-12">Everything you need to reach your goals</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <FeatureCard
            icon={<Apple className="w-7 h-7 text-green-400" />}
            bg="bg-green-500/10"
            title="Nutrition Planning"
            description="Precise calorie & macro calculation using Mifflin-St Jeor BMR formula. Personalized for your goal — cut, bulk, or recomp."
            href="/nutrition"
          />
          <FeatureCard
            icon={<Dumbbell className="w-7 h-7 text-purple-400" />}
            bg="bg-purple-500/10"
            title="Workout Programs"
            description="Strength, hypertrophy, power, soccer & basketball training. Full body, Upper/Lower, and Push/Pull/Legs splits."
            href="/workouts"
          />
          <FeatureCard
            icon={<Heart className="w-7 h-7 text-red-400" />}
            bg="bg-red-500/10"
            title="Rehab Protocols"
            description="AI-classified injury assessment with evidence-based rehabilitation programs. Early, mid, and late phase protocols."
            href="/rehab"
          />
          <FeatureCard
            icon={<TrendingUp className="w-7 h-7 text-blue-400" />}
            bg="bg-blue-500/10"
            title="Progress Tracking"
            description="Log body weight and strength metrics over time. Visualize your progress with interactive charts."
            href="/progress"
          />
          <FeatureCard
            icon={<Brain className="w-7 h-7 text-indigo-400" />}
            bg="bg-indigo-500/10"
            title="AI Coach Chat"
            description="Chat with an AI coach powered by Claude. Get personalized advice on training, nutrition, and recovery."
            href="/ai-coach"
          />
          <FeatureCard
            icon={<Shield className="w-7 h-7 text-teal-400" />}
            bg="bg-teal-500/10"
            title="Injury-Aware Training"
            description="Workouts automatically adapt based on your injury restrictions, ensuring safe and effective training."
            href="/workouts"
          />
        </div>
      </div>

      {/* Training Types */}
      <div className="bg-gray-900 border-y border-gray-800">
        <div className="max-w-5xl mx-auto px-6 py-16">
          <h2 className="text-3xl font-bold text-center text-white mb-4">Built for every athlete</h2>
          <p className="text-center text-gray-400 mb-12">Training programs designed for specific goals and sports</p>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { label: 'Strength', sub: '3–6 reps · Heavy', color: 'from-red-900/40 to-red-800/20 border-red-800' },
              { label: 'Hypertrophy', sub: '8–15 reps · Volume', color: 'from-purple-900/40 to-purple-800/20 border-purple-800' },
              { label: 'Power', sub: '1–5 reps · Explosive', color: 'from-yellow-900/40 to-yellow-800/20 border-yellow-800' },
              { label: 'Soccer', sub: 'Speed · Agility', color: 'from-green-900/40 to-green-800/20 border-green-800' },
              { label: 'Basketball', sub: 'Vertical · Power', color: 'from-orange-900/40 to-orange-800/20 border-orange-800' },
            ].map((t) => (
              <div key={t.label} className={`bg-linear-to-br ${t.color} border rounded-2xl p-4 text-center`}>
                <div className="font-bold text-white">{t.label}</div>
                <div className="text-xs text-gray-400 mt-1">{t.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="max-w-5xl mx-auto px-6 py-20 text-center">
        <div className="bg-linear-to-br from-indigo-900/50 to-purple-900/40 border border-indigo-800 rounded-3xl p-12">
          <Target className="w-12 h-12 text-indigo-400 mx-auto mb-4" />
          <h2 className="text-3xl font-bold text-white mb-4">Ready to transform your training?</h2>
          <p className="text-gray-400 mb-8">Generate your first workout program in seconds. No signup required.</p>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-4 rounded-2xl font-bold text-lg transition-colors"
          >
            Open Dashboard <ChevronRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

function FeatureCard({
  icon, bg, title, description, href,
}: {
  icon: React.ReactNode;
  bg: string;
  title: string;
  description: string;
  href: string;
}) {
  return (
    <Link href={href} className="group bg-gray-900 hover:bg-gray-800 border border-gray-800 hover:border-gray-600 rounded-2xl p-6 transition-all duration-200">
      <div className={`inline-flex p-3 rounded-xl ${bg} mb-4`}>{icon}</div>
      <h3 className="font-bold text-white text-lg mb-2">{title}</h3>
      <p className="text-gray-400 text-sm leading-relaxed">{description}</p>
      <div className="flex items-center gap-1 mt-4 text-gray-500 group-hover:text-indigo-400 transition-colors text-sm">
        Learn more <ChevronRight className="w-3 h-3" />
      </div>
    </Link>
  );
}
