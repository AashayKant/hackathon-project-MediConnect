import SymptomTriage from '@/components/features/SymptomTriage';

export default function PatientTriagePage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 font-sans">AI Symptom Triage Center</h2>
        <p className="text-xs text-muted-foreground mt-0.5 font-sans">
          Obtain automated assessments of clinical urgency and department directions.
        </p>
      </div>
      <SymptomTriage />
    </div>
  );
}
