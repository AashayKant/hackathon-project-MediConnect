'use server';

import { analyzeSymptoms } from '@/lib/ai';

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'AI analysis failed';
}

export async function runSymptomAnalysis(symptoms: string) {
  try {
    if (!symptoms.trim()) {
      return { error: 'Symptoms description cannot be empty' };
    }

    const triage = await analyzeSymptoms(symptoms);
    return { success: true, data: triage };
  } catch (error: unknown) {
    console.error('Error running symptom analysis:', error);
    return { error: getErrorMessage(error) };
  }
}
