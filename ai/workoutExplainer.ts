import { generateCompletion } from '@/lib/llmClient';
import type { WorkoutProgram } from '@/models/Exercise';

const SYSTEM_PROMPT = `You are an expert personal trainer and strength coach. Your role is to explain workout programs clearly and motivationally to athletes of all levels. Keep explanations concise, science-backed, and practical. Use plain language without excessive jargon.`;

export async function explainWorkoutProgram(program: WorkoutProgram): Promise<string> {
  const summary = program.days.map((day) => {
    const exList = day.exercises.map((e) => `${e.exercise.name} (${e.sets}x${e.reps})`).join(', ');
    return `${day.day} (${day.focus}): ${exList}`;
  }).join('\n');

  const prompt = `Explain this ${program.type} training program to an athlete in 3-4 sentences. Mention the training split, the purpose of this approach, and what results they can expect over ${program.weeks} weeks.

Program: ${program.name}
Split: ${program.split}
Days per week: ${program.daysPerWeek}
${summary}`;

  return generateCompletion(SYSTEM_PROMPT, prompt, 512);
}

export async function explainExercise(exerciseName: string, muscleGroup: string): Promise<string> {
  const prompt = `Briefly explain how to perform ${exerciseName} correctly (targeting ${muscleGroup}) in 2-3 sentences. Include the primary benefit and one common mistake to avoid.`;
  return generateCompletion(SYSTEM_PROMPT, prompt, 256);
}

export async function getWorkoutCoachTip(context: string): Promise<string> {
  const prompt = `Based on this workout context, give one actionable coaching tip (2-3 sentences):\n${context}`;
  return generateCompletion(SYSTEM_PROMPT, prompt, 200);
}
