export interface WorkoutLog {
  id: string;
  date: string;
  programId?: string;
  dayName: string;
  exercises: LoggedExercise[];
  duration?: number;
  notes?: string;
}

export interface LoggedExercise {
  exerciseName: string;
  sets: LoggedSet[];
}

export interface LoggedSet {
  setNumber: number;
  reps: number;
  weightKg: number;
  completed: boolean;
}
