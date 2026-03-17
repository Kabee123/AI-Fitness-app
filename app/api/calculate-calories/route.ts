import { NextRequest, NextResponse } from 'next/server';
import { calculateNutrition } from '@/lib/engines/nutritionEngine';
import type { UserProfile } from '@/models/User';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as Partial<UserProfile>;

    if (!body.weightKg || !body.heightCm || !body.age || !body.gender || !body.activityLevel || !body.goal) {
      return NextResponse.json(
        { error: 'Missing required fields: weightKg, heightCm, age, gender, activityLevel, goal' },
        { status: 400 }
      );
    }

    const targets = calculateNutrition(body as UserProfile);
    return NextResponse.json({ targets });
  } catch (err) {
    console.error('calculate-calories error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
