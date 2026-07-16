import { db } from '@/lib/db';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import PrescriptionDigitizer from '@/components/features/PrescriptionDigitizer';

export default async function DoctorDigitizerPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/auth/login');

  // Fetch all patients for selection list
  const patients = await db.patientProfile.findMany({
    select: {
      id: true,
      name: true,
    },
    orderBy: {
      name: 'asc',
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 font-sans">AI Prescription Digitization</h2>
        <p className="text-xs text-muted-foreground mt-0.5 font-sans">
          Upload handwritten notes to transcribe them instantly via OCR into digital patient lockers.
        </p>
      </div>
      <PrescriptionDigitizer patients={patients} />
    </div>
  );
}
