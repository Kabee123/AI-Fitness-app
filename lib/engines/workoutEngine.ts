import type { Exercise, WorkoutDay, WorkoutExercise, WorkoutProgram } from '@/models/Exercise';
import type { UserProfile } from '@/models/User';
import exercisesData from '@/datasets/exercises.json';

const exercises = exercisesData as Exercise[];

// Weekly volume targets (sets per muscle group)
const WEEKLY_VOLUME: Record<string, number> = {
  chest: 12,
  back: 14,
  quads: 12,
  hamstrings: 10,
  shoulders: 10,
  biceps: 8,
  triceps: 8,
  glutes: 10,
  core: 8,
  calves: 6,
};

// Rep ranges per training goal
const REP_RANGES: Record<string, { reps: string; rest: string }> = {
  strength: { reps: '3-6', rest: '3-5 min' },
  hypertrophy: { reps: '8-15', rest: '60-90 sec' },
  power: { reps: '1-5', rest: '3-5 min' },
  soccer: { reps: '8-12', rest: '60-90 sec' },
  basketball: { reps: '6-10', rest: '90-120 sec' },
};

// Sport-specific muscle priority
const SPORT_PRIORITY: Record<string, string[]> = {
  soccer: ['quads', 'hamstrings', 'glutes', 'calves', 'core'],
  basketball: ['quads', 'glutes', 'shoulders', 'core', 'calves'],
  strength: ['chest', 'back', 'quads', 'hamstrings', 'shoulders'],
  hypertrophy: ['chest', 'back', 'quads', 'hamstrings', 'shoulders', 'biceps', 'triceps'],
  power: ['quads', 'hamstrings', 'glutes', 'back', 'shoulders'],
};

// Split day definitions
const SPLIT_DEFINITIONS: Record<string, Record<number, { day: string; muscles: string[] }[]>> = {
  full_body: {
    3: [
      { day: 'Day A', muscles: ['chest', 'back', 'quads', 'hamstrings', 'core'] },
      { day: 'Day B', muscles: ['shoulders', 'back', 'quads', 'glutes', 'core'] },
      { day: 'Day C', muscles: ['chest', 'back', 'hamstrings', 'biceps', 'triceps'] },
    ],
    4: [
      { day: 'Day A', muscles: ['chest', 'back', 'quads', 'core'] },
      { day: 'Day B', muscles: ['shoulders', 'back', 'hamstrings', 'core'] },
      { day: 'Day C', muscles: ['chest', 'quads', 'glutes', 'core'] },
      { day: 'Day D', muscles: ['back', 'hamstrings', 'shoulders', 'core'] },
    ],
  },
  upper_lower: {
    4: [
      { day: 'Upper A', muscles: ['chest', 'back', 'shoulders', 'biceps', 'triceps'] },
      { day: 'Lower A', muscles: ['quads', 'hamstrings', 'glutes', 'calves', 'core'] },
      { day: 'Upper B', muscles: ['chest', 'back', 'shoulders', 'biceps', 'triceps'] },
      { day: 'Lower B', muscles: ['quads', 'hamstrings', 'glutes', 'calves', 'core'] },
    ],
    5: [
      { day: 'Upper A', muscles: ['chest', 'back', 'shoulders', 'triceps'] },
      { day: 'Lower A', muscles: ['quads', 'hamstrings', 'glutes', 'calves'] },
      { day: 'Upper B', muscles: ['chest', 'back', 'biceps', 'shoulders'] },
      { day: 'Lower B', muscles: ['quads', 'hamstrings', 'glutes', 'core'] },
      { day: 'Full Body', muscles: ['chest', 'back', 'quads', 'core'] },
    ],
  },
  push_pull_legs: {
    6: [
      { day: 'Push A', muscles: ['chest', 'shoulders', 'triceps'] },
      { day: 'Pull A', muscles: ['back', 'biceps', 'rear_delts'] },
      { day: 'Legs A', muscles: ['quads', 'hamstrings', 'glutes', 'calves', 'core'] },
      { day: 'Push B', muscles: ['chest', 'shoulders', 'triceps'] },
      { day: 'Pull B', muscles: ['back', 'biceps', 'rear_delts'] },
      { day: 'Legs B', muscles: ['quads', 'hamstrings', 'glutes', 'calves', 'core'] },
    ],
    5: [
      { day: 'Push', muscles: ['chest', 'shoulders', 'triceps'] },
      { day: 'Pull', muscles: ['back', 'biceps'] },
      { day: 'Legs', muscles: ['quads', 'hamstrings', 'glutes', 'calves', 'core'] },
      { day: 'Upper', muscles: ['chest', 'back', 'shoulders', 'arms'] },
      { day: 'Lower', muscles: ['quads', 'hamstrings', 'glutes'] },
    ],
  },
};

function getAvailableExercises(
  muscle: string,
  equipment: string[],
  injuries: string[],
  difficulty?: string
): Exercise[] {
  return exercises.filter((ex) => {
    const matchesMuscle = ex.primary_muscle === muscle;
    const equipOk =
      equipment.length === 0 ||
      equipment.includes('all') ||
      equipment.includes(ex.equipment) ||
      ex.equipment === 'bodyweight';
    const injuryOk = !ex.injury_restrictions.some((r) => injuries.includes(r));
    return matchesMuscle && equipOk && injuryOk;
  });
}

function selectExercisesForMuscle(
  muscle: string,
  targetSets: number,
  equipment: string[],
  injuries: string[],
  repRange: string,
  rest: string
): WorkoutExercise[] {
  const available = getAvailableExercises(muscle, equipment, injuries);
  if (available.length === 0) return [];

  const numExercises = Math.min(Math.ceil(targetSets / 3), available.length, 3);
  const setsPerExercise = Math.ceil(targetSets / numExercises);

  const selected = available.slice(0, numExercises);
  return selected.map((ex) => ({
    exercise: ex,
    sets: Math.min(setsPerExercise, 4),
    reps: repRange,
    rest,
  }));
}

export function generateWorkoutProgram(profile: UserProfile): WorkoutProgram {
  const split = profile.trainingSplit || 'upper_lower';
  const days = profile.daysPerWeek || 4;
  const trainingType = profile.trainingType || 'hypertrophy';
  const repConfig = REP_RANGES[trainingType] || REP_RANGES.hypertrophy;

  const splitDefs = SPLIT_DEFINITIONS[split];
  const closestDays = splitDefs
    ? Object.keys(splitDefs)
        .map(Number)
        .reduce((prev, curr) => (Math.abs(curr - days) < Math.abs(prev - days) ? curr : prev))
    : 4;
  const dayTemplates = splitDefs?.[closestDays] || SPLIT_DEFINITIONS.upper_lower[4];

  const workoutDays: WorkoutDay[] = dayTemplates.map((template) => {
    const dayExercises: WorkoutExercise[] = [];

    template.muscles.forEach((muscle) => {
      const weeklyTarget = WEEKLY_VOLUME[muscle] || 8;
      const setsPerSession = Math.round(weeklyTarget / Math.max(1, dayTemplates.filter((d) => d.muscles.includes(muscle)).length));
      const exs = selectExercisesForMuscle(
        muscle,
        setsPerSession,
        profile.equipment || [],
        profile.injuries || [],
        repConfig.reps,
        repConfig.rest
      );
      dayExercises.push(...exs);
    });

    const totalSets = dayExercises.reduce((sum, ex) => sum + ex.sets, 0);

    return {
      day: template.day,
      focus: template.muscles.join(', '),
      exercises: dayExercises,
      totalSets,
    };
  });

  const programNames: Record<string, string> = {
    strength: 'Strength Builder',
    hypertrophy: 'Hypertrophy Program',
    power: 'Power Development',
    soccer: 'Soccer Athletic Program',
    basketball: 'Basketball Athletic Program',
  };

  const splitNames: Record<string, string> = {
    full_body: 'Full Body',
    upper_lower: 'Upper/Lower',
    push_pull_legs: 'Push/Pull/Legs',
  };

  return {
    id: `workout_${Date.now()}`,
    name: programNames[trainingType] || 'Training Program',
    type: trainingType,
    split: splitNames[split] || split,
    daysPerWeek: days,
    weeks: 8,
    days: workoutDays,
    generatedAt: new Date().toISOString(),
  };
}

export function getSportSpecificProgram(sport: 'soccer' | 'basketball', profile: UserProfile): WorkoutProgram {
  const sportProfile = {
    ...profile,
    trainingType: sport as 'soccer' | 'basketball',
    trainingSplit: 'upper_lower' as 'upper_lower',
    daysPerWeek: Math.min(profile.daysPerWeek, 4),
  };
  return generateWorkoutProgram(sportProfile);
}
