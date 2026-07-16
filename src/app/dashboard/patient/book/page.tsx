import { createClient } from '@/lib/supabase/server';
import { db } from '@/lib/db';
import { redirect } from 'next/navigation';
import PatientBookingSystem from '@/components/features/PatientBookingSystem';

export default async function BookAppointmentPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/auth/login');

  const patientProfile = await db.patientProfile.findUnique({
    where: { userId: user.id },
  });

  if (!patientProfile) redirect('/auth/register-role');

  // Fetch all doctors with their hospital info
  const doctors = await db.doctorProfile.findMany({
    orderBy: { name: 'asc' },
    include: {
      hospital: true,
    },
  });

  // Fetch all hospitals
  const hospitals = await db.hospitalProfile.findMany({
    orderBy: { name: 'asc' },
  });

  // Fetch patient favorites
  const favorites = await db.favorite.findMany({
    where: { patientId: patientProfile.id },
    select: {
      doctorId: true,
      hospitalId: true,
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 font-sans">Book Consultation</h2>
        <p className="text-xs text-muted-foreground mt-0.5">Discover medical centers, doctors, and secure a consultation slot.</p>
      </div>
      <PatientBookingSystem
        doctors={doctors}
        hospitals={hospitals}
        favorites={favorites}
      />
    </div>
  );
}
