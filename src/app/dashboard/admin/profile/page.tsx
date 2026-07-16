import { createClient } from '@/lib/supabase/server';
import { db } from '@/lib/db';
import { redirect } from 'next/navigation';
import AdminProfileForm from '@/components/features/AdminProfileForm';

export default async function AdminProfilePage() {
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

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Hospital Organization Configuration</h2>
        <p className="text-xs text-muted-foreground mt-0.5">Maintain the operating parameters of your medical center.</p>
      </div>
      <AdminProfileForm hospital={adminProfile.hospital} />
    </div>
  );
}
