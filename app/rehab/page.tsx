'use client';

import { useState } from 'react';
import { Heart, Loader2, Sparkles, AlertTriangle, Info, Send } from 'lucide-react';
import type { RehabExercise } from '@/models/RehabExercise';
import type { AIInjuryClassification } from '@/ai/injuryClassifier';

interface RehabResult {
  classification: AIInjuryClassification;
  exercises: RehabExercise[];
  advice: string;
  meta: { durationWeeks: number; daysPerWeek: number };
}

const EXAMPLE_DESCRIPTIONS = [
  "Sharp pain in my left knee going down stairs for 3 weeks, started after a long run. Pain is about 6/10.",
  "My lower back has been stiff and aching for 2 months, mostly in the morning. Gets worse when I sit for a long time.",
  "Shoulder pain when I lift my arm overhead. Started after a heavy bench press session. Feels like deep shoulder pain, 5/10.",
  "Rolled my right ankle playing football last week. Swollen and tender on the outside, can bear weight but it hurts.",
];

function PhaseTag({ phase }: { phase: 'early' | 'mid' | 'late' }) {
  const styles = {
    early: 'bg-yellow-900/40 text-yellow-300 border border-yellow-800',
    mid: 'bg-blue-900/40 text-blue-300 border border-blue-800',
    late: 'bg-green-900/40 text-green-300 border border-green-800',
  };
  const labels = { early: 'Early Phase', mid: 'Mid Phase', late: 'Late Phase' };
  return (
    <span className={`${styles[phase]} px-2 py-0.5 rounded-lg text-xs font-medium`}>
      {labels[phase]}
    </span>
  );
}

function SeverityTag({ severity }: { severity: string }) {
  const styles: Record<string, string> = {
    mild: 'bg-yellow-900/40 text-yellow-300',
    moderate: 'bg-orange-900/40 text-orange-300',
    severe: 'bg-red-900/40 text-red-300',
  };
  return (
    <span className={`${styles[severity] ?? 'bg-gray-800 text-gray-300'} px-2 py-0.5 rounded-lg text-xs font-medium capitalize`}>
      {severity}
    </span>
  );
}

export default function RehabPage() {
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RehabResult | null>(null);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (description.trim().length < 10) {
      setError('Please describe your pain in more detail.');
      return;
    }
    setError('');
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch('/api/parse-pain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && e.ctrlKey) handleGenerate();
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-4 md:p-8">
      <div className="max-w-3xl mx-auto space-y-8">

        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="p-3 bg-red-500/20 rounded-xl">
            <Heart className="w-7 h-7 text-red-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">Rehab Planner</h1>
            <p className="text-gray-400">Describe your pain — AI classifies it and builds your rehab program</p>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="bg-amber-900/20 border border-amber-800 rounded-2xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 mt-0.5 shrink-0" />
          <p className="text-amber-300 text-sm">
            <strong>Medical disclaimer:</strong> This tool provides general rehabilitation guidance only. Always consult a licensed physiotherapist or doctor before starting. Seek immediate medical attention for suspected fractures, severe swelling, numbness, or bowel/bladder symptoms.
          </p>
        </div>

        {/* Input */}
        <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Describe your pain or injury
            </label>
            <textarea
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-red-500 transition-colors resize-none text-sm leading-relaxed"
              rows={5}
              placeholder="Describe where it hurts, when it started, what makes it worse or better, the pain level (1–10), and anything you know about how it happened…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <p className="text-xs text-gray-500 mt-1">Press Ctrl+Enter to generate · Be as specific as you can for better results</p>
          </div>

          {/* Examples */}
          <div>
            <p className="text-xs text-gray-500 mb-2">Example descriptions:</p>
            <div className="flex flex-col gap-2">
              {EXAMPLE_DESCRIPTIONS.map((ex, i) => (
                <button
                  key={i}
                  onClick={() => setDescription(ex)}
                  className="text-left text-xs text-gray-400 hover:text-gray-200 bg-gray-800 hover:bg-gray-750 border border-gray-700 hover:border-gray-600 rounded-lg px-3 py-2 transition-colors"
                >
                  "{ex}"
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-900/30 border border-red-800 rounded-xl text-red-300 text-sm">
              {error}
            </div>
          )}

          <button
            onClick={handleGenerate}
            disabled={loading || description.trim().length < 10}
            className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-3.5 rounded-xl font-semibold transition-colors"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                AI is analysing your pain…
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate Rehab Plan
              </>
            )}
          </button>
        </div>

        {/* Results */}
        {result && (
          <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">

            {/* Red flag banner */}
            {result.classification.redFlags && (
              <div className="bg-red-900/40 border border-red-700 rounded-2xl p-4 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-red-300 font-semibold text-sm">Red flag symptom detected</p>
                  <p className="text-red-400 text-sm mt-1">
                    {result.classification.redFlagReason ?? 'Please consult a doctor or A&E before starting any exercise.'}
                  </p>
                </div>
              </div>
            )}

            {/* Classification summary */}
            <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-4">AI Classification</h2>
              <p className="text-white text-base leading-relaxed mb-4">{result.classification.summary}</p>
              <div className="flex flex-wrap gap-2 mb-4">
                <span className="bg-gray-800 text-gray-200 border border-gray-700 px-3 py-1 rounded-lg text-sm capitalize font-medium">
                  {result.classification.bodyPart.replace('_', ' ')}
                </span>
                <span className="bg-gray-800 text-gray-300 border border-gray-700 px-3 py-1 rounded-lg text-sm capitalize">
                  {result.classification.injuryType.replace(/_/g, ' ')}
                </span>
                <SeverityTag severity={result.classification.severity} />
                <PhaseTag phase={result.classification.phase} />
              </div>
              <div className="flex flex-wrap gap-4 text-sm pt-4 border-t border-gray-800">
                <span className="text-gray-400">Program: <span className="text-white font-medium">{result.meta.durationWeeks} weeks</span></span>
                <span className="text-gray-400">Frequency: <span className="text-white font-medium">{result.meta.daysPerWeek}× / week</span></span>
                <span className="text-gray-400">Exercises: <span className="text-white font-medium">{result.exercises.length}</span></span>
              </div>
              {result.classification.restrictions.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="text-xs text-gray-500">Avoid:</span>
                  {result.classification.restrictions.map((r) => (
                    <span key={r} className="bg-red-900/30 text-red-300 border border-red-900 px-2 py-0.5 rounded-lg text-xs capitalize">
                      {r.replace(/_/g, ' ')}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* AI Advice */}
            <div className="bg-indigo-900/20 rounded-2xl p-6 border border-indigo-800">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-5 h-5 text-indigo-400" />
                <h3 className="text-indigo-300 font-semibold">Personalised Advice</h3>
              </div>
              <p className="text-gray-300 text-sm leading-relaxed">{result.advice}</p>
            </div>

            {/* Exercises */}
            <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
              <h3 className="text-lg font-semibold text-white mb-4">
                {result.classification.phase === 'early' ? 'Early Phase' : result.classification.phase === 'mid' ? 'Strength Restoration' : 'Return to Sport'} Exercises
              </h3>

              {result.exercises.length === 0 ? (
                <div className="text-center py-6">
                  <p className="text-gray-400 text-sm">No specific exercises found for this injury pattern. A physiotherapist can design a personalised program.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {result.exercises.map((ex, i) => (
                    <div key={i} className="bg-gray-800 rounded-xl p-4 border border-gray-700">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <span className="font-semibold text-white text-sm">{ex.name}</span>
                            <PhaseTag phase={ex.phase} />
                            <span className="text-xs text-gray-500 capitalize">{ex.equipment.replace('_', ' ')}</span>
                          </div>
                          <p className="text-sm text-gray-300 leading-relaxed mt-1">{ex.description}</p>
                        </div>
                        <div className="text-right text-sm whitespace-nowrap shrink-0">
                          <div className="text-red-300 font-semibold">{ex.sets} sets</div>
                          <div className="text-gray-400 text-xs mt-0.5">{ex.reps}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-4 flex items-start gap-2 p-3 bg-gray-800 rounded-xl">
                <Info className="w-4 h-4 text-gray-500 mt-0.5 shrink-0" />
                <p className="text-xs text-gray-400">
                  All exercises should be pain-free or below 3/10 pain. Stop and rest if pain increases. Progress only when current exercises feel comfortable for 2 consecutive sessions.
                </p>
              </div>
            </div>

            {/* Try again */}
            <button
              onClick={() => { setResult(null); setDescription(''); }}
              className="w-full py-3 rounded-xl border border-gray-700 text-gray-400 hover:text-white hover:border-gray-500 text-sm transition-colors"
            >
              Describe a different injury
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
