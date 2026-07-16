import { createClient } from '@/lib/supabase/server';
import { db } from '@/lib/db';
import { redirect } from 'next/navigation';
import DoctorRoster from '@/components/features/DoctorRoster';

export default async function AdminDoctorsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/auth/login');

  const adminProfile = await db.adminProfile.findUnique({
    where: { userId: user.id },
    include: { hospital: true },
  });

  if (!adminProfile || !adminProfile.hospital) {
    redirect('/auth/register-role');
  }

  // Fetch doctors in this hospital
  const doctors = await db.doctorProfile.findMany({
    where: { hospitalId: adminProfile.hospital.id },
    orderBy: { name: 'asc' },
    include: {
      user: {
        select: { email: true },
      },
    },
  });

  return (
    <div className="space-y-6">
      <DoctorRoster doctors={doctors} departments={adminProfile.hospital.departments} />
    </div>
  );
}
