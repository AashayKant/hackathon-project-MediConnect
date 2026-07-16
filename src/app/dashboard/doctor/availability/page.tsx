import { createClient } from '@/lib/supabase/server';
import { db } from '@/lib/db';
import { redirect } from 'next/navigation';
import DoctorAvailabilitySettings from '@/components/features/DoctorAvailabilitySettings';

export default async function DoctorAvailabilityPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/auth/login');

  const doctorProfile = await db.doctorProfile.findUnique({
    where: { userId: user.id },
  });

  if (!doctorProfile) redirect('/auth/register-role');

  // Fetch current availabilities
  const availabilities = await db.doctorAvailability.findMany({
    where: { doctorId: doctorProfile.id },
    orderBy: { dayOfWeek: 'asc' },
  });

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 font-sans">Availability Manager</h2>
        <p className="text-xs text-muted-foreground mt-0.5">Toggle active days and define consultation hours.</p>
      </div>
      <DoctorAvailabilitySettings initialAvailabilities={availabilities} />
    </div>
  );
}
