export type Gender = 'male' | 'female';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'very_active';
export type Goal = 'cut' | 'bulk' | 'recomp';
export type TrainingType = 'strength' | 'hypertrophy' | 'power' | 'soccer' | 'basketball';
export type TrainingSplit = 'full_body' | 'upper_lower' | 'push_pull_legs';

export interface UserProfile {
  id: string;
  name: string;
  age: number;
  gender: Gender;
  weightKg: number;
  heightCm: number;
  activityLevel: ActivityLevel;
  goal: Goal;
  trainingType: TrainingType;
  trainingSplit: TrainingSplit;
  daysPerWeek: number;
  equipment: string[];
  injuries: string[];
  createdAt: string;
}

export interface NutritionTargets {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  bmr: number;
  tdee: number;
}

export interface WeightEntry {
  date: string;
  weightKg: number;
}

export interface StrengthEntry {
  date: string;
  exercise: string;
  weightKg: number;
  reps: number;
}
