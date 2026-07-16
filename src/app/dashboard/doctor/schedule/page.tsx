import { createClient } from '@/lib/supabase/server';
import { db } from '@/lib/db';
import { redirect } from 'next/navigation';
import DoctorCalendar from '@/components/features/DoctorCalendar';

export default async function DoctorSchedulePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/auth/login');

  const doctorProfile = await db.doctorProfile.findUnique({
    where: { userId: user.id },
  });

  if (!doctorProfile) redirect('/auth/register-role');

  // Fetch all appointments for the doctor
  const appointments = await db.appointment.findMany({
    where: { doctorId: doctorProfile.id },
    select: {
      id: true,
      dateTime: true,
      slot: true,
      status: true,
      patient: {
        select: { name: true },
      },
    },
  });

  // Map to flat structure for the calendar props
  const events = appointments.map((appt) => ({
    id: appt.id,
    patientName: appt.patient.name,
    dateTime: appt.dateTime,
    slot: appt.slot,
    status: appt.status,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 font-sans">Appointments Schedule</h2>
        <p className="text-xs text-muted-foreground mt-0.5">Manage and navigate your scheduled visits.</p>
      </div>
      <DoctorCalendar appointments={events} />
    </div>
  );
}
