import { generateCompletion } from '@/lib/llmClient';

const CLASSIFICATION_SYSTEM = `You are a clinical sports physiotherapist. Analyse the patient's pain description and return ONLY a valid JSON object — no markdown, no extra text.

JSON schema:
{
  "bodyPart": one of ["shoulder","knee","lower_back","ankle","hip","hamstring","neck","elbow","wrist","calf","quad","groin","foot"],
  "injuryType": specific injury (e.g. "rotator_cuff_irritation", "patellofemoral_pain", "ankle_sprain", "disc_herniation", "hamstring_strain", "achilles_tendinopathy", "it_band_syndrome", "patellar_tendinopathy", "acl_rehab", "hip_impingement", "shoulder_impingement", "lower_back_pain"),
  "severity": "mild" | "moderate" | "severe",
  "phase": "early" | "mid" | "late",
  "restrictions": string[] (exercise types to avoid, e.g. ["overhead_pressing","squatting","running"]),
  "redFlags": boolean (true if fracture/neurological signs/non-mechanical pain/severe swelling/bowel-bladder issues suspected),
  "redFlagReason": string | null,
  "summary": string (1 sentence plain-English summary of the likely condition)
}

Phase guide: early = acute/new injury or severe pain; mid = sub-acute, pain reducing; late = chronic/returning to sport.`;

export interface AIInjuryClassification {
  bodyPart: string;
  injuryType: string;
  severity: 'mild' | 'moderate' | 'severe';
  phase: 'early' | 'mid' | 'late';
  restrictions: string[];
  redFlags: boolean;
  redFlagReason: string | null;
  summary: string;
}

export async function parsePainDescription(description: string): Promise<AIInjuryClassification> {
  const prompt = `Patient description: "${description}"

Classify this injury. Return ONLY the JSON object.`;

  const raw = await generateCompletion(CLASSIFICATION_SYSTEM, prompt, 600);

  // Extract JSON from the response (handles accidental markdown fences)
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('AI could not parse the pain description. Please try describing your pain in more detail.');
  }

  const parsed = JSON.parse(jsonMatch[0]) as AIInjuryClassification;

  // Normalise bodyPart to known keys the rehab engine understands
  const KNOWN_PARTS = ['shoulder','knee','lower_back','ankle','hip','hamstring','neck','elbow'];
  if (!KNOWN_PARTS.includes(parsed.bodyPart)) {
    // Map close matches
    const MAP: Record<string,string> = {
      wrist: 'elbow', calf: 'ankle', quad: 'knee', groin: 'hip', foot: 'ankle', back: 'lower_back',
    };
    parsed.bodyPart = MAP[parsed.bodyPart] ?? 'lower_back';
  }

  return parsed;
}
