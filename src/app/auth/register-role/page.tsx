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
    <div className="min-h-screen w-full flex items-center justify-center bg-primary-dark px-4 py-12">
      <div className="w-full max-w-lg">
        <RegisterRoleForm hospitals={hospitals} />
      </div>
    </div>
  );
}
