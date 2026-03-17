// xAI Grok — OpenAI-compatible API
const XAI_BASE = 'https://api.x.ai/v1';
const MODEL = 'grok-3-mini';

export interface LLMMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

async function chat(messages: ChatMessage[], maxTokens: number): Promise<string> {
  const res = await fetch(`${XAI_BASE}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.XAI_API_KEY}`,
    },
    body: JSON.stringify({ model: MODEL, messages, max_tokens: maxTokens }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Grok API error ${res.status}: ${body}`);
  }

  const data = await res.json() as { choices: { message: { content: string } }[] };
  return data.choices[0]?.message?.content ?? '';
}

export async function generateCompletion(
  systemPrompt: string,
  userMessage: string,
  maxTokens = 1024
): Promise<string> {
  return chat(
    [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage },
    ],
    maxTokens
  );
}

export async function generateChat(
  systemPrompt: string,
  messages: LLMMessage[],
  maxTokens = 1024
): Promise<string> {
  return chat(
    [
      { role: 'system', content: systemPrompt },
      ...messages.map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content })),
    ],
    maxTokens
  );
}
