import type { RehabExercise, RehabPhase, InjuryClassification, RehabProgram } from '@/models/RehabExercise';
import rehabData from '@/datasets/rehab_exercises.json';

const rehabExercises = rehabData as RehabExercise[];

export interface InjuryInput {
  bodyPart: string;
  description: string;
  severity: 'mild' | 'moderate' | 'severe';
  phase?: RehabPhase;
}

// Map body parts to common injury types
const INJURY_MAP: Record<string, string[]> = {
  shoulder: ['rotator_cuff_irritation', 'shoulder_impingement', 'rotator_cuff_tear', 'frozen_shoulder', 'shoulder_instability'],
  knee: ['patellofemoral_pain', 'patellar_tendinopathy', 'acl_rehab', 'knee_sprain'],
  lower_back: ['lower_back_pain', 'disc_herniation'],
  ankle: ['ankle_sprain', 'ankle_instability', 'achilles_tendinopathy'],
  hip: ['hip_impingement', 'it_band_syndrome'],
  neck: ['neck_strain', 'cervical_disc'],
  hamstring: ['hamstring_strain'],
};

// Keywords to detect injury types from descriptions
const INJURY_KEYWORDS: Record<string, string> = {
  'rotator cuff': 'rotator_cuff_irritation',
  'impingement': 'shoulder_impingement',
  'frozen': 'frozen_shoulder',
  'patella': 'patellofemoral_pain',
  'acl': 'acl_rehab',
  'disc': 'disc_herniation',
  'herniation': 'disc_herniation',
  'achilles': 'achilles_tendinopathy',
  'tendinopathy': 'achilles_tendinopathy',
  'it band': 'it_band_syndrome',
  'hamstring strain': 'hamstring_strain',
  'sprain': 'ankle_sprain',
};

// Phase durations in weeks
const PHASE_DURATIONS: Record<RehabPhase, number> = {
  early: 2,
  mid: 4,
  late: 4,
};

// Restrictions per body part
const INJURY_RESTRICTIONS: Record<string, string[]> = {
  shoulder: ['shoulder', 'elbow'],
  knee: ['knee'],
  lower_back: ['lower_back'],
  ankle: ['ankle'],
  hip: ['hip', 'knee'],
  hamstring: ['hamstring', 'knee'],
  neck: ['shoulder'],
};

export function classifyInjury(input: InjuryInput): InjuryClassification {
  const bodyPart = input.bodyPart.toLowerCase();
  const description = input.description.toLowerCase();

  let injuryType = INJURY_MAP[bodyPart]?.[0] || 'general_pain';

  // Try to detect specific injury from description
  for (const [keyword, type] of Object.entries(INJURY_KEYWORDS)) {
    if (description.includes(keyword)) {
      injuryType = type;
      break;
    }
  }

  const phase: RehabPhase = input.phase || (input.severity === 'severe' ? 'early' : input.severity === 'moderate' ? 'mid' : 'late');
  const restrictions = INJURY_RESTRICTIONS[bodyPart] || [bodyPart];

  return {
    bodyPart,
    injuryType,
    severity: input.severity,
    phase,
    restrictions,
  };
}

export function getRehabExercises(
  bodyPart: string,
  injuryType: string,
  phase: RehabPhase
): RehabExercise[] {
  // First, try exact match
  let matches = rehabExercises.filter(
    (ex) =>
      ex.body_part === bodyPart &&
      ex.injury_type.includes(injuryType) &&
      ex.phase === phase
  );

  // Fall back to body part + phase match
  if (matches.length === 0) {
    matches = rehabExercises.filter(
      (ex) => ex.body_part === bodyPart && ex.phase === phase
    );
  }

  // Fall back to any matching body part
  if (matches.length === 0) {
    matches = rehabExercises.filter((ex) => ex.body_part === bodyPart);
  }

  return matches;
}

export function generateRehabProgram(input: InjuryInput): RehabProgram {
  const injury = classifyInjury(input);
  const exercises = getRehabExercises(injury.bodyPart, injury.injuryType, injury.phase);

  const phaseProgression: RehabPhase[] = ['early', 'mid', 'late'];
  const phaseIndex = phaseProgression.indexOf(injury.phase);
  const currentPhaseExercises = exercises.slice(0, 6);

  const notes = buildRehabNotes(injury);
  const daysPerWeek = injury.severity === 'severe' ? 2 : injury.severity === 'moderate' ? 3 : 5;
  const durationWeeks = PHASE_DURATIONS[injury.phase];

  return {
    id: `rehab_${Date.now()}`,
    injury,
    phase: injury.phase,
    exercises: currentPhaseExercises,
    daysPerWeek,
    durationWeeks,
    notes,
    generatedAt: new Date().toISOString(),
  };
}

function buildRehabNotes(injury: InjuryClassification): string {
  const phaseNotes: Record<RehabPhase, string> = {
    early: `Focus on pain reduction and restoring basic mobility. Avoid painful movements. Ice after sessions. All exercises should be pain-free (pain level < 3/10).`,
    mid: `Focus on restoring strength and neuromuscular control. Gradually increase load. Pain should not exceed 4/10 during exercise.`,
    late: `Return-to-sport phase. Focus on sport-specific movements, power, and function. Monitor for symptom recurrence.`,
  };

  return `${injury.bodyPart.charAt(0).toUpperCase() + injury.bodyPart.slice(1)} Rehab - ${injury.severity.charAt(0).toUpperCase() + injury.severity.slice(1)} Severity. ${phaseNotes[injury.phase]} Consult a physiotherapist before starting this program.`;
}
