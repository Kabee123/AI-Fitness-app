import { NextRequest, NextResponse } from 'next/server';
import { generateRehabProgram } from '@/lib/engines/rehabEngine';
import { explainRehabProgram } from '@/ai/rehabGenerator';
import type { InjuryInput } from '@/lib/engines/rehabEngine';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as InjuryInput & { withAIExplanation?: boolean };

    if (!body.bodyPart || !body.description || !body.severity) {
      return NextResponse.json(
        { error: 'Missing required fields: bodyPart, description, severity' },
        { status: 400 }
      );
    }

    const program = generateRehabProgram(body);

    let explanation: string | undefined;
    if (body.withAIExplanation) {
      try {
        explanation = await explainRehabProgram(program);
      } catch {
        explanation = undefined;
      }
    }

    return NextResponse.json({ program, explanation });
  } catch (err) {
    console.error('generate-rehab error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
