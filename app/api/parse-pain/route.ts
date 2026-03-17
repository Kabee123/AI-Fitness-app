import { NextRequest, NextResponse } from 'next/server';
import { parsePainDescription } from '@/ai/injuryClassifier';
import { getRehabExercises } from '@/lib/engines/rehabEngine';
import { generateCompletion } from '@/lib/llmClient';
import type { RehabPhase } from '@/models/RehabExercise';

const ADVICE_SYSTEM = `You are a licensed physiotherapist. Write clear, warm, actionable advice for a patient based on their injury classification and rehab program. Keep it to 4-5 sentences. Cover: what their condition likely is, what the rehab focuses on, what they should avoid, and when to seek medical attention.`;

export async function POST(req: NextRequest) {
  try {
    const { description } = await req.json() as { description: string };

    if (!description || description.trim().length < 10) {
      return NextResponse.json(
        { error: 'Please describe your pain in more detail (at least a sentence).' },
        { status: 400 }
      );
    }

    // Step 1: AI classifies the free-text pain description
    const classification = await parsePainDescription(description);

    // Step 2: Deterministic exercise lookup using AI-extracted fields
    const exercises = getRehabExercises(
      classification.bodyPart,
      classification.injuryType,
      classification.phase as RehabPhase
    );

    // Step 3: AI writes personalised advice referencing the actual exercises
    const exList = exercises.slice(0, 6).map((e) => e.name).join(', ');
    const advicePrompt = `Patient description: "${description}"

Classification: ${classification.bodyPart} injury — ${classification.injuryType.replace(/_/g, ' ')}, ${classification.severity} severity, ${classification.phase} phase.
Prescribed exercises: ${exList || 'general mobility work'}.
${classification.redFlags ? `Red flag reason: ${classification.redFlagReason}` : ''}

Write personalised rehab advice for this patient.`;

    const advice = await generateCompletion(ADVICE_SYSTEM, advicePrompt, 400);

    // Phase durations
    const durations: Record<RehabPhase, number> = { early: 2, mid: 4, late: 4 };
    const freqMap: Record<string, number> = { severe: 2, moderate: 3, mild: 5 };

    return NextResponse.json({
      classification,
      exercises: exercises.slice(0, 6),
      advice,
      meta: {
        durationWeeks: durations[classification.phase as RehabPhase] ?? 4,
        daysPerWeek: freqMap[classification.severity] ?? 3,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
