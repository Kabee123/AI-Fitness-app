import type { UserProfile, NutritionTargets } from '@/models/User';

const ACTIVITY_MULTIPLIERS: Record<string, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  very_active: 1.725,
};

const GOAL_ADJUSTMENTS: Record<string, number> = {
  cut: -400,
  bulk: 250,
  recomp: 0,
};

export function calculateBMR(
  weightKg: number,
  heightCm: number,
  age: number,
  gender: 'male' | 'female'
): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return gender === 'male' ? base + 5 : base - 161;
}

export function calculateTDEE(bmr: number, activityLevel: string): number {
  const multiplier = ACTIVITY_MULTIPLIERS[activityLevel] ?? 1.2;
  return Math.round(bmr * multiplier);
}

export function calculateNutrition(profile: UserProfile): NutritionTargets {
  const bmr = calculateBMR(
    profile.weightKg,
    profile.heightCm,
    profile.age,
    profile.gender
  );
  const tdee = calculateTDEE(bmr, profile.activityLevel);
  const goalAdjustment = GOAL_ADJUSTMENTS[profile.goal] ?? 0;
  const calories = Math.round(tdee + goalAdjustment);

  const weightLbs = profile.weightKg * 2.20462;
  const proteinG = Math.round(weightLbs * 1.0);
  const fatG = Math.round(weightLbs * 0.3);
  const proteinCalories = proteinG * 4;
  const fatCalories = fatG * 9;
  const carbCalories = Math.max(0, calories - proteinCalories - fatCalories);
  const carbsG = Math.round(carbCalories / 4);

  return {
    calories,
    proteinG,
    carbsG,
    fatG,
    bmr: Math.round(bmr),
    tdee,
  };
}

export interface MealTemplate {
  name: string;
  time: string;
  caloriePercent: number;
  proteinPercent: number;
  carbPercent: number;
  fatPercent: number;
}

const MEAL_TEMPLATES: MealTemplate[] = [
  { name: 'Breakfast', time: '8:00 AM', caloriePercent: 0.25, proteinPercent: 0.25, carbPercent: 0.3, fatPercent: 0.2 },
  { name: 'Mid-Morning Snack', time: '10:30 AM', caloriePercent: 0.1, proteinPercent: 0.1, carbPercent: 0.1, fatPercent: 0.1 },
  { name: 'Lunch', time: '1:00 PM', caloriePercent: 0.3, proteinPercent: 0.3, carbPercent: 0.3, fatPercent: 0.3 },
  { name: 'Pre-Workout / Afternoon Snack', time: '4:00 PM', caloriePercent: 0.1, proteinPercent: 0.1, carbPercent: 0.15, fatPercent: 0.05 },
  { name: 'Dinner', time: '7:00 PM', caloriePercent: 0.25, proteinPercent: 0.25, carbPercent: 0.15, fatPercent: 0.35 },
];

const HIGH_PROTEIN_FOODS = [
  { name: 'Chicken Breast', per100g: { calories: 165, protein: 31, carbs: 0, fat: 3.6 } },
  { name: 'Salmon Fillet', per100g: { calories: 208, protein: 20, carbs: 0, fat: 13 } },
  { name: 'Greek Yogurt', per100g: { calories: 97, protein: 9, carbs: 6, fat: 5 } },
  { name: 'Eggs', per100g: { calories: 155, protein: 13, carbs: 1.1, fat: 11 } },
  { name: 'Lean Ground Beef', per100g: { calories: 215, protein: 26, carbs: 0, fat: 12 } },
  { name: 'Tuna (canned)', per100g: { calories: 116, protein: 26, carbs: 0, fat: 1 } },
  { name: 'Cottage Cheese', per100g: { calories: 98, protein: 11, carbs: 3.4, fat: 4.3 } },
  { name: 'Turkey Breast', per100g: { calories: 135, protein: 30, carbs: 0, fat: 1 } },
  { name: 'Whey Protein Shake', per100g: { calories: 380, protein: 80, carbs: 5, fat: 5 } },
  { name: 'Tofu (firm)', per100g: { calories: 76, protein: 8, carbs: 2, fat: 4.5 } },
];

const CARB_SOURCES = [
  { name: 'White Rice', per100g: { calories: 130, protein: 2.7, carbs: 28, fat: 0.3 } },
  { name: 'Sweet Potato', per100g: { calories: 86, protein: 1.6, carbs: 20, fat: 0.1 } },
  { name: 'Oats', per100g: { calories: 389, protein: 17, carbs: 66, fat: 7 } },
  { name: 'Brown Rice', per100g: { calories: 216, protein: 4.5, carbs: 45, fat: 1.8 } },
  { name: 'Pasta (cooked)', per100g: { calories: 158, protein: 5.8, carbs: 31, fat: 0.9 } },
  { name: 'Banana', per100g: { calories: 89, protein: 1.1, carbs: 23, fat: 0.3 } },
  { name: 'Quinoa', per100g: { calories: 222, protein: 8, carbs: 39, fat: 4 } },
  { name: 'Bread (whole grain)', per100g: { calories: 247, protein: 13, carbs: 41, fat: 4.2 } },
];

const FAT_SOURCES = [
  { name: 'Avocado', per100g: { calories: 160, protein: 2, carbs: 9, fat: 15 } },
  { name: 'Almonds', per100g: { calories: 579, protein: 21, carbs: 22, fat: 50 } },
  { name: 'Olive Oil', per100g: { calories: 884, protein: 0, carbs: 0, fat: 100 } },
  { name: 'Peanut Butter', per100g: { calories: 588, protein: 25, carbs: 20, fat: 50 } },
  { name: 'Walnuts', per100g: { calories: 654, protein: 15, carbs: 14, fat: 65 } },
];

const VEGGIE_SOURCES = [
  { name: 'Broccoli', per100g: { calories: 34, protein: 2.8, carbs: 7, fat: 0.4 } },
  { name: 'Spinach', per100g: { calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4 } },
  { name: 'Bell Peppers', per100g: { calories: 31, protein: 1, carbs: 6, fat: 0.3 } },
  { name: 'Cucumber', per100g: { calories: 15, protein: 0.7, carbs: 3.6, fat: 0.1 } },
];

export interface GeneratedMeal {
  name: string;
  time: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  ingredients: { name: string; amountG: number; calories: number; protein: number; carbs: number; fat: number }[];
}

export function generateMealPlan(targets: NutritionTargets): GeneratedMeal[] {
  return MEAL_TEMPLATES.map((template) => {
    const mealCalories = Math.round(targets.calories * template.caloriePercent);
    const mealProtein = Math.round(targets.proteinG * template.proteinPercent);
    const mealCarbs = Math.round(targets.carbsG * template.carbPercent);
    const mealFat = Math.round(targets.fatG * template.fatPercent);

    const randProtein = HIGH_PROTEIN_FOODS[Math.floor(Math.random() * HIGH_PROTEIN_FOODS.length)];
    const randCarb = CARB_SOURCES[Math.floor(Math.random() * CARB_SOURCES.length)];
    const randFat = FAT_SOURCES[Math.floor(Math.random() * FAT_SOURCES.length)];
    const randVeg = VEGGIE_SOURCES[Math.floor(Math.random() * VEGGIE_SOURCES.length)];

    const proteinAmountG = Math.round((mealProtein / randProtein.per100g.protein) * 100);
    const carbAmountG = Math.round((mealCarbs / randCarb.per100g.carbs) * 100);
    const vegAmountG = 100;

    const ingredients = [
      {
        name: randProtein.name,
        amountG: proteinAmountG,
        calories: Math.round((proteinAmountG / 100) * randProtein.per100g.calories),
        protein: Math.round((proteinAmountG / 100) * randProtein.per100g.protein),
        carbs: Math.round((proteinAmountG / 100) * randProtein.per100g.carbs),
        fat: Math.round((proteinAmountG / 100) * randProtein.per100g.fat),
      },
      {
        name: randCarb.name,
        amountG: carbAmountG,
        calories: Math.round((carbAmountG / 100) * randCarb.per100g.calories),
        protein: Math.round((carbAmountG / 100) * randCarb.per100g.protein),
        carbs: Math.round((carbAmountG / 100) * randCarb.per100g.carbs),
        fat: Math.round((carbAmountG / 100) * randCarb.per100g.fat),
      },
      {
        name: randVeg.name,
        amountG: vegAmountG,
        calories: Math.round((vegAmountG / 100) * randVeg.per100g.calories),
        protein: Math.round((vegAmountG / 100) * randVeg.per100g.protein),
        carbs: Math.round((vegAmountG / 100) * randVeg.per100g.carbs),
        fat: Math.round((vegAmountG / 100) * randVeg.per100g.fat),
      },
    ];

    const totalCal = ingredients.reduce((s, i) => s + i.calories, 0);
    const totalPro = ingredients.reduce((s, i) => s + i.protein, 0);
    const totalCarb = ingredients.reduce((s, i) => s + i.carbs, 0);
    const totalFat = ingredients.reduce((s, i) => s + i.fat, 0);

    return {
      name: template.name,
      time: template.time,
      calories: totalCal,
      protein: totalPro,
      carbs: totalCarb,
      fat: totalFat,
      ingredients,
    };
  });
}
