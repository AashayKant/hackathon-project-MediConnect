import { createClient } from '@/lib/supabase/server';
import { dashboardPathForRole } from '@/lib/routes';
import { redirect } from 'next/navigation';

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth/login');
  }

  const role = user.user_metadata?.role;

  if (role) {
    redirect(dashboardPathForRole(role));
  } else {
    redirect('/auth/register-role');
  }
}
