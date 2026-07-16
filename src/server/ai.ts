'use server';

import { analyzeSymptoms } from '@/lib/ai';
import { db } from '@/lib/db';
import { createClient } from '@/lib/supabase/server';

export async function runSymptomAnalysis(symptoms: string) {
  try {
    if (!symptoms.trim()) {
      return { error: 'Symptoms description cannot be empty' };
    }

    const triage = await analyzeSymptoms(symptoms);
    return { success: true, data: triage };
  } catch (error: any) {
    console.error('Error running symptom analysis:', error);
    return { error: error.message || 'AI analysis failed' };
  }
}
