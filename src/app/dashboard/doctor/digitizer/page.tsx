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

  const doctorProfile = await db.doctorProfile.findUnique({
    where: { userId: user.id },
  });

  if (!doctorProfile) redirect('/auth/register-role');

  // Doctors can issue prescriptions only for patients linked to their appointments.
  const appointments = await db.appointment.findMany({
    where: {
      doctorId: doctorProfile.id,
      status: { in: ['CONFIRMED', 'COMPLETED'] },
    },
    orderBy: {
      patient: {
        name: 'asc',
      },
    },
    select: {
      patient: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  const patients = Array.from(
    new Map(appointments.map((appointment) => [appointment.patient.id, appointment.patient])).values()
  );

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
