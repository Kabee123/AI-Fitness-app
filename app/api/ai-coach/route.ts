import { NextRequest, NextResponse } from 'next/server';
import { generateChat } from '@/lib/llmClient';
import type { LLMMessage } from '@/lib/llmClient';

const COACH_SYSTEM_PROMPT = `You are an elite AI fitness coach with expertise in:
- Strength and conditioning programming
- Sports nutrition and meal planning
- Injury rehabilitation and prevention
- Athletic performance for soccer and basketball

You provide personalized, evidence-based advice. Be concise, practical, and motivational.
Always prioritize safety and recommend professional consultation for medical concerns.
Keep responses to 3-5 sentences unless asked for more detail.`;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as {
      messages: LLMMessage[];
      context?: {
        goal?: string;
        trainingType?: string;
        injuries?: string[];
      };
    };

    if (!body.messages || body.messages.length === 0) {
      return NextResponse.json({ error: 'messages array required' }, { status: 400 });
    }

    const systemPrompt = body.context
      ? `${COACH_SYSTEM_PROMPT}\n\nUser context: Goal: ${body.context.goal || 'not specified'}, Training: ${body.context.trainingType || 'not specified'}, Injuries: ${body.context.injuries?.join(', ') || 'none'}`
      : COACH_SYSTEM_PROMPT;

    const reply = await generateChat(systemPrompt, body.messages, 512);
    return NextResponse.json({ reply });
  } catch (err) {
    console.error('ai-coach error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
