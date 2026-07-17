'use server';

import { db } from '@/lib/db';
import {
  clearDemoSession,
  DEMO_EMAILS,
  DEMO_PASSWORD,
  getCurrentUser,
  setDemoSession,
} from '@/lib/auth/session';
import { dashboardPathForRole } from '@/lib/routes';
import { createClient } from '@/lib/supabase/server';
import { UserRole } from '@prisma/client';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';

// Zod schemas for validation
const signupSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

const resetPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export type AuthActionState = {
  error?: string;
  success?: string;
};

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'An unexpected error occurred.';
}

export async function signUp(formData: FormData): Promise<AuthActionState> {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  const result = signupSchema.safeParse({ email, password });
  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/auth/callback`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  return { success: 'Check your email to verify your account, or proceed to log in!' };
}

export async function signIn(formData: FormData): Promise<AuthActionState> {
  const email = (formData.get('email') as string).trim().toLowerCase();
  const password = formData.get('password') as string;

  const result = loginSchema.safeParse({ email, password });
  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  if (DEMO_EMAILS.has(email) && password === DEMO_PASSWORD) {
    const demoUser = await db.user.findUnique({
      where: { email },
      select: { id: true, email: true, role: true },
    });

    if (demoUser) {
      await setDemoSession(demoUser);
      redirect(dashboardPathForRole(demoUser.role));
    }
  }

  const supabase = await createClient();
  const { error, data } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: error.message };
  }

  const user = data.user;
  const role = user?.user_metadata?.role;

  if (role) {
    redirect(dashboardPathForRole(role));
  } else {
    redirect('/auth/register-role');
  }
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  await clearDemoSession();
  redirect('/auth/login');
}

export async function requestPasswordReset(formData: FormData): Promise<AuthActionState> {
  const email = formData.get('email') as string;

  const result = resetPasswordSchema.safeParse({ email });
  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  const supabase = await createClient();
  const redirectTo = `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/auth/callback`;
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });

  if (error) {
    return { error: error.message };
  }

  return { success: 'If an account exists for this email, a reset link has been sent.' };
}

export async function setupProfile(data: {
  role: UserRole;
  name: string;
  phone?: string;
  dob?: string;
  gender?: string;
  bloodGroup?: string;
  // Doctor properties
  qualification?: string;
  experience?: number;
  specialization?: string;
  consultationFee?: number;
  languages?: string[];
  hospitalId?: string;
  // Admin properties
  hospitalName?: string;
  hospitalAddress?: string;
}) {
  const user = await getCurrentUser();

  if (!user) {
    return { error: 'Not authenticated' };
  }

  if (user.isDemo) {
    return { error: 'Demo profiles are already configured.' };
  }

  try {
    // 1. Sync User role in PostgreSQL
    const prismaUser = await db.user.upsert({
      where: { email: user.email! },
      update: { role: data.role },
      create: {
        id: user.id,
        email: user.email,
        role: data.role,
      },
    });

    // 2. Create the role-specific profile in PostgreSQL
    if (data.role === UserRole.PATIENT) {
      await db.patientProfile.upsert({
        where: { userId: prismaUser.id },
        update: {
          name: data.name,
          phone: data.phone,
          dob: data.dob ? new Date(data.dob) : undefined,
          gender: data.gender,
          bloodGroup: data.bloodGroup,
        },
        create: {
          userId: prismaUser.id,
          name: data.name,
          phone: data.phone,
          dob: data.dob ? new Date(data.dob) : null,
          gender: data.gender,
          bloodGroup: data.bloodGroup,
        },
      });
    } else if (data.role === UserRole.DOCTOR) {
      if (!data.hospitalId) {
        return { error: 'Please select a hospital' };
      }
      await db.doctorProfile.upsert({
        where: { userId: prismaUser.id },
        update: {
          name: data.name,
          qualification: data.qualification || '',
          experience: Number(data.experience || 0),
          specialization: data.specialization || '',
          consultationFee: Number(data.consultationFee || 0),
          languages: data.languages || [],
          hospitalId: data.hospitalId,
        },
        create: {
          userId: prismaUser.id,
          name: data.name,
          qualification: data.qualification || '',
          experience: Number(data.experience || 0),
          specialization: data.specialization || '',
          consultationFee: Number(data.consultationFee || 0),
          languages: data.languages || [],
          hospitalId: data.hospitalId,
        },
      });
    } else if (data.role === UserRole.HOSPITAL_ADMIN) {
      if (!data.hospitalName || !data.hospitalAddress) {
        return { error: 'Hospital name and address are required' };
      }
      const adminProfile = await db.adminProfile.upsert({
        where: { userId: prismaUser.id },
        update: { name: data.name },
        create: {
          userId: prismaUser.id,
          name: data.name,
        },
      });

      await db.hospitalProfile.upsert({
        where: { adminId: adminProfile.id },
        update: {
          name: data.hospitalName,
          address: data.hospitalAddress,
        },
        create: {
          adminId: adminProfile.id,
          name: data.hospitalName,
          address: data.hospitalAddress,
          departments: ['General Medicine'],
          facilities: ['Consultation'],
        },
      });
    }

    // 3. Update Supabase Auth User Metadata (to protect routes on the Edge)
    const { error: metadataError } = await supabase.auth.updateUser({
      data: { role: data.role },
    });

    if (metadataError) {
      return { error: `Failed to update metadata: ${metadataError.message}` };
    }

    revalidatePath('/dashboard');
    return { success: true };
  } catch (error: unknown) {
    console.error('Error setting up profile:', error);
    return { error: getErrorMessage(error) };
  }
}
