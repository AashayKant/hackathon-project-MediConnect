import { createClient } from '@/lib/supabase/server';
import { db } from '@/lib/db';
import { redirect } from 'next/navigation';
import HealthLocker from '@/components/features/HealthLocker';

export default async function PatientLockerPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/auth/login');

  const patient = await db.patientProfile.findUnique({
    where: { userId: user.id },
  });

  if (!patient) redirect('/auth/register-role');

  // Fetch all medical files for the patient
  const records = await db.medicalRecord.findMany({
    where: { patientId: patient.id },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 font-sans">Digital Health Locker</h2>
        <p className="text-xs text-muted-foreground mt-0.5 font-sans">
          Store prescriptions, reports, scans, and billing invoices securely.
        </p>
      </div>
      <HealthLocker records={records} />
    </div>
  );
}
