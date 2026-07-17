'use server';

import { analyzeSymptoms } from '@/lib/ai';
import { getErrorMessage } from '@/lib/errors';

export async function runSymptomAnalysis(symptoms: string) {
  try {
    if (!symptoms.trim()) {
      return { error: 'Symptoms description cannot be empty' };
    }

    const triage = await analyzeSymptoms(symptoms);
    return { success: true, data: triage };
  } catch (error: unknown) {
    console.error('Error running symptom analysis:', error);
    return { error: getErrorMessage(error, 'AI analysis failed') };
  }
}
