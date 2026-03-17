export type RehabPhase = 'early' | 'mid' | 'late';

export interface RehabExercise {
  id: string;
  name: string;
  body_part: string;
  injury_type: string[];
  phase: RehabPhase;
  sets: number;
  reps: string;
  description: string;
  equipment: string;
}

export interface InjuryClassification {
  bodyPart: string;
  injuryType: string;
  severity: 'mild' | 'moderate' | 'severe';
  phase: RehabPhase;
  restrictions: string[];
}

export interface RehabProgram {
  id: string;
  injury: InjuryClassification;
  phase: RehabPhase;
  exercises: RehabExercise[];
  daysPerWeek: number;
  durationWeeks: number;
  notes: string;
  generatedAt: string;
}

export interface MealPlan {
  calories: number;
  meals: Meal[];
  macros: {
    protein: number;
    carbs: number;
    fat: number;
  };
}

export interface Meal {
  name: string;
  time: string;
  ingredients: Ingredient[];
  calories: number;
  macros: {
    protein: number;
    carbs: number;
    fat: number;
  };
}

export interface Ingredient {
  name: string;
  amount: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}
