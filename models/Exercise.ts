export interface Exercise {
  id: string;
  name: string;
  primary_muscle: string;
  secondary_muscles: string[];
  movement_pattern: string;
  equipment: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  injury_restrictions: string[];
}

export interface WorkoutSet {
  sets: number;
  reps: string;
  rest: string;
  weight?: string;
  notes?: string;
}

export interface WorkoutExercise {
  exercise: Exercise;
  sets: number;
  reps: string;
  rest: string;
  weight?: string;
  notes?: string;
}

export interface WorkoutDay {
  day: string;
  focus: string;
  exercises: WorkoutExercise[];
  totalSets: number;
}

export interface WorkoutProgram {
  id: string;
  name: string;
  type: string;
  split: string;
  daysPerWeek: number;
  weeks: number;
  days: WorkoutDay[];
  generatedAt: string;
}
