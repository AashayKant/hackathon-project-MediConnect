import { UserRole } from '@prisma/client';

export type AppRole = UserRole | keyof typeof UserRole;

export function dashboardPathForRole(role: AppRole) {
  switch (role) {
    case UserRole.PATIENT:
      return '/dashboard/patient';
    case UserRole.DOCTOR:
      return '/dashboard/doctor';
    case UserRole.HOSPITAL_ADMIN:
      return '/dashboard/admin';
    default:
      return '/auth/register-role';
  }
}
