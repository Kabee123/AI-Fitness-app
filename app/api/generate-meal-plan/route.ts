import { NextRequest, NextResponse } from 'next/server';
import { calculateNutrition } from '@/lib/engines/nutritionEngine';
import { generateAIMealPlan } from '@/ai/mealGenerator';
import type { UserProfile } from '@/models/User';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as Partial<UserProfile> & { preferences?: string };

    if (!body.weightKg || !body.heightCm || !body.age || !body.gender || !body.activityLevel || !body.goal) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const targets = calculateNutrition(body as UserProfile);
    const mealPlan = await generateAIMealPlan(targets, body.preferences ?? '');

    return NextResponse.json({ targets, mealPlan });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
