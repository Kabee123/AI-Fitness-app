import { generateCompletion } from '@/lib/llmClient';
import type { NutritionTargets } from '@/models/User';

const MEAL_PLAN_SYSTEM = `You are a registered sports dietitian. Generate a full day meal plan that precisely hits the given calorie and macro targets.

Return ONLY a valid JSON array of meal objects — no markdown, no extra text. Each meal must follow this exact schema:
{
  "name": string,           // meal slot e.g. "Breakfast", "Lunch", "Dinner", "Morning Snack", "Pre-Workout Snack"
  "dishName": string,       // appealing dish name e.g. "Greek Yogurt Protein Bowl with Berries"
  "time": string,           // suggested time e.g. "8:00 AM"
  "calories": number,
  "protein": number,        // grams
  "carbs": number,          // grams
  "fat": number,            // grams
  "ingredients": [
    {
      "name": string,       // specific ingredient e.g. "Rolled Oats"
      "amount": string,     // human-readable e.g. "80g" or "2 large"
      "calories": number,
      "protein": number,
      "carbs": number,
      "fat": number
    }
  ],
  "cookingNotes": string    // 1-sentence preparation tip
}

Rules:
- Include exactly 5 meals: Breakfast, Morning Snack, Lunch, Afternoon/Pre-Workout Snack, Dinner
- The sum of all meal macros must be within 5% of the daily targets
- Use real whole foods with realistic portion sizes
- Variety: use different protein sources across meals
- Ingredients per meal: 4–7 items
- Make meals that taste good and are practical to prepare`;

export interface AIMealIngredient {
  name: string;
  amount: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface AIMeal {
  name: string;
  dishName: string;
  time: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  ingredients: AIMealIngredient[];
  cookingNotes: string;
}

export interface AIMealPlan {
  meals: AIMeal[];
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
}

export async function generateAIMealPlan(
  targets: NutritionTargets,
  preferences: string = ''
): Promise<AIMealPlan> {
  const prefLine = preferences.trim()
    ? `\nDietary preferences / restrictions: ${preferences.trim()}`
    : '';

  const prompt = `Daily targets:
- Calories: ${targets.calories} kcal
- Protein: ${targets.proteinG}g
- Carbohydrates: ${targets.carbsG}g
- Fat: ${targets.fatG}g${prefLine}

Generate a balanced, delicious full-day meal plan hitting these targets. Return the JSON array only.`;

  const raw = await generateCompletion(MEAL_PLAN_SYSTEM, prompt, 2000);

  const jsonMatch = raw.match(/\[[\s\S]*\]/);
  if (!jsonMatch) {
    throw new Error('AI could not generate a meal plan. Please try again.');
  }

  const meals = JSON.parse(jsonMatch[0]) as AIMeal[];

  const totalCalories = meals.reduce((s, m) => s + m.calories, 0);
  const totalProtein = meals.reduce((s, m) => s + m.protein, 0);
  const totalCarbs = meals.reduce((s, m) => s + m.carbs, 0);
  const totalFat = meals.reduce((s, m) => s + m.fat, 0);

  return { meals, totalCalories, totalProtein, totalCarbs, totalFat };
}

export async function explainMealPlan(targets: NutritionTargets, meals: AIMeal[]): Promise<string> {
  const SYSTEM = `You are a registered sports dietitian. Explain nutrition plans clearly and motivationally.`;
  const mealList = meals.map((m) => `${m.name}: ${m.dishName} (${m.calories} kcal, ${m.protein}g P, ${m.carbs}g C, ${m.fat}g F)`).join('\n');
  const prompt = `Explain this meal plan to an athlete in 3 sentences. Mention why the macro split fits their goal and give one practical tip.\n\nTargets: ${targets.calories} kcal | P: ${targets.proteinG}g | C: ${targets.carbsG}g | F: ${targets.fatG}g\n\n${mealList}`;
  return generateCompletion(SYSTEM, prompt, 300);
}

export async function getNutritionTip(goal: string, bodyweightKg: number): Promise<string> {
  const SYSTEM = `You are a sports dietitian.`;
  return generateCompletion(SYSTEM, `Give one specific, actionable nutrition tip (2-3 sentences) for a ${bodyweightKg}kg athlete whose goal is to ${goal}.`, 200);
}
