import { db } from '@/lib/db';
import { createClient } from '@/lib/supabase/server';
import { UserRole } from '@prisma/client';
import { cookies } from 'next/headers';

export interface CurrentUser {
  id: string;
  email: string;
  user_metadata: {
    role?: UserRole;
  };
  isDemo?: boolean;
}

export const DEMO_PASSWORD = 'password';

export const DEMO_EMAILS = new Set([
  'patient@mediconnect.ai',
  'admin@mediconnect.ai',
  'dr.smith@mediconnect.ai',
]);

const DEMO_COOKIE_MAX_AGE = 60 * 60 * 8;

export async function setDemoSession(user: { id: string; email: string; role: UserRole }) {
  const cookieStore = await cookies();
  const options = {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: DEMO_COOKIE_MAX_AGE,
  };

  cookieStore.set('demo_user_id', user.id, options);
  cookieStore.set('demo_user_email', user.email, options);
  cookieStore.set('demo_user_role', user.role, options);
}

export async function clearDemoSession() {
  const cookieStore = await cookies();
  cookieStore.delete('demo_user_id');
  cookieStore.delete('demo_user_email');
  cookieStore.delete('demo_user_role');
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user?.email) {
    return {
      id: user.id,
      email: user.email,
      user_metadata: {
        role: user.user_metadata?.role,
      },
    };
  }

  const cookieStore = await cookies();
  const demoUserId = cookieStore.get('demo_user_id')?.value;
  const demoEmail = cookieStore.get('demo_user_email')?.value;
  const demoRole = cookieStore.get('demo_user_role')?.value as UserRole | undefined;

  if (!demoUserId || !demoEmail || !demoRole || !DEMO_EMAILS.has(demoEmail)) {
    return null;
  }

  const prismaUser = await db.user.findUnique({
    where: { id: demoUserId },
    select: { id: true, email: true, role: true },
  });

  if (!prismaUser || prismaUser.email !== demoEmail || prismaUser.role !== demoRole) {
    await clearDemoSession();
    return null;
  }

  return {
    id: prismaUser.id,
    email: prismaUser.email,
    user_metadata: {
      role: prismaUser.role,
    },
    isDemo: true,
  };
}
