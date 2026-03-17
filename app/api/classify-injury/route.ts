import { NextRequest, NextResponse } from 'next/server';
import { classifyInjury } from '@/lib/engines/rehabEngine';
import { parsePainDescription } from '@/ai/injuryClassifier';
import { getInjuryAdvice } from '@/ai/rehabGenerator';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as {
      bodyPart: string;
      description: string;
      severity: 'mild' | 'moderate' | 'severe';
      useAI?: boolean;
    };

    if (!body.bodyPart || !body.description || !body.severity) {
      return NextResponse.json(
        { error: 'Missing required fields: bodyPart, description, severity' },
        { status: 400 }
      );
    }

    const deterministicResult = classifyInjury({
      bodyPart: body.bodyPart,
      description: body.description,
      severity: body.severity,
    });

    let aiResult = null;
    let advice = null;

    if (body.useAI) {
      try {
        [aiResult, advice] = await Promise.all([
          parsePainDescription(body.description),
          getInjuryAdvice(body.bodyPart, body.description),
        ]);
      } catch {
        // AI features are optional
      }
    }

    return NextResponse.json({
      classification: deterministicResult,
      aiClassification: aiResult,
      advice,
    });
  } catch (err) {
    console.error('classify-injury error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
