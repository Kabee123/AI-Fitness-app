import { NextRequest, NextResponse } from 'next/server';
import { generateWorkoutProgram } from '@/lib/engines/workoutEngine';
import { explainWorkoutProgram } from '@/ai/workoutExplainer';
import type { UserProfile } from '@/models/User';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as Partial<UserProfile> & { withAIExplanation?: boolean };

    if (!body.trainingType || !body.trainingSplit || !body.daysPerWeek) {
      return NextResponse.json(
        { error: 'Missing required fields: trainingType, trainingSplit, daysPerWeek' },
        { status: 400 }
      );
    }

    const profile = {
      equipment: [],
      injuries: [],
      ...body,
    } as UserProfile;

    const program = generateWorkoutProgram(profile);

    let explanation: string | undefined;
    if (body.withAIExplanation) {
      try {
        explanation = await explainWorkoutProgram(program);
      } catch {
        explanation = undefined;
      }
    }

    return NextResponse.json({ program, explanation });
  } catch (err) {
    console.error('generate-workout error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
