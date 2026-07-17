export type AppRole = 'PATIENT' | 'DOCTOR' | 'HOSPITAL_ADMIN';

export function dashboardPathForRole(role: string) {
  if (role === 'PATIENT') return '/dashboard/patient';
  if (role === 'DOCTOR') return '/dashboard/doctor';
  if (role === 'HOSPITAL_ADMIN') return '/dashboard/admin';
  return '/auth/register-role';
}
