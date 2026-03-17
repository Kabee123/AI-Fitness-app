import { generateCompletion } from '@/lib/llmClient';
import type { RehabProgram } from '@/models/RehabExercise';

const SYSTEM_PROMPT = `You are a licensed physiotherapist and sports medicine specialist. Provide clear, evidence-based rehabilitation guidance. Always emphasize the importance of consulting a medical professional for serious injuries. Be encouraging but realistic about recovery timelines.`;

export async function explainRehabProgram(program: RehabProgram): Promise<string> {
  const exList = program.exercises.map((e) => `${e.name} (${e.sets} sets x ${e.reps})`).join(', ');

  const prompt = `Explain this rehabilitation program to the patient in 3-4 sentences. Include what phase they are in, the goal of this phase, and encourage realistic expectations.

Injury: ${program.injury.bodyPart} - ${program.injury.injuryType.replace(/_/g, ' ')}
Severity: ${program.injury.severity}
Phase: ${program.phase}
Duration: ${program.durationWeeks} weeks, ${program.daysPerWeek} days/week
Exercises: ${exList}`;

  return generateCompletion(SYSTEM_PROMPT, prompt, 512);
}

export async function getInjuryAdvice(bodyPart: string, description: string): Promise<string> {
  const prompt = `A person has described the following issue: "${description}" in their ${bodyPart}. Give general guidance (not a diagnosis) in 2-3 sentences about what they should do initially and when to seek professional help.`;
  return generateCompletion(SYSTEM_PROMPT, prompt, 300);
}

export async function explainRehabExercise(exerciseName: string, injuryContext: string): Promise<string> {
  const prompt = `Explain why ${exerciseName} is beneficial for ${injuryContext} in 2-3 sentences. Include the therapeutic benefit and any precautions.`;
  return generateCompletion(SYSTEM_PROMPT, prompt, 200);
}
