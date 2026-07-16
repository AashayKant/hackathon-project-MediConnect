export const dynamic = 'force-dynamic';

import { db } from '@/lib/db';
import RegisterRoleForm from '@/components/auth/RegisterRoleForm';

export default async function RegisterRolePage() {
  const hospitals = await db.hospitalProfile.findMany({
    select: {
      id: true,
      name: true,
    },
    orderBy: {
      name: 'asc',
    },
  });

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-radial from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 px-4 py-12 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-80 h-80 rounded-full bg-secondary/10 blur-3xl pointer-events-none" />

      <div className="w-full max-w-lg z-10">
        <RegisterRoleForm hospitals={hospitals} />
      </div>
    </div>
  );
}
