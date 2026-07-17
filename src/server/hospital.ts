'use server';

import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth/session';
import { UserRole } from '@prisma/client';
import { revalidatePath } from 'next/cache';

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

// Helper to get active admin's hospital profile
async function getAdminHospital() {
  const user = await getCurrentUser();

  if (!user) throw new Error('Not authenticated');

  const adminProfile = await db.adminProfile.findUnique({
    where: { userId: user.id },
    include: { hospital: true },
  });

  if (!adminProfile || !adminProfile.hospital) {
    throw new Error('Hospital admin profile not found');
  }

  return adminProfile.hospital;
}

export async function updateHospitalProfile(data: {
  name: string;
  address: string;
  departments: string[];
  facilities: string[];
  consultationTimings: string;
}) {
  try {
    const hospital = await getAdminHospital();

    await db.hospitalProfile.update({
      where: { id: hospital.id },
      data: {
        name: data.name,
        address: data.address,
        departments: data.departments,
        facilities: data.facilities,
        consultationTimings: data.consultationTimings,
      },
    });

    revalidatePath('/dashboard/admin');
    return { success: true };
  } catch (error: unknown) {
    console.error('Error updating hospital profile:', error);
    return { error: getErrorMessage(error, 'Failed to update hospital profile') };
  }
}

export async function createDoctor(data: {
  email: string;
  name: string;
  qualification: string;
  experience: number;
  specialization: string;
  consultationFee: number;
  languages: string[];
}) {
  try {
    const hospital = await getAdminHospital();

    // 1. Create User in PostgreSQL (In a real app, this invites them. For MVP, we seed/create directly)
    // We create the user with a default email. Note that for Supabase auth, the doctor will log in with this email.
    // If the user already exists, we link them. Otherwise, we create them.
    const user = await db.user.upsert({
      where: { email: data.email },
      update: { role: UserRole.DOCTOR },
      create: {
        email: data.email,
        role: UserRole.DOCTOR,
      },
    });

    // 2. Create Doctor Profile
    const doctorProfile = await db.doctorProfile.upsert({
      where: { userId: user.id },
      update: {
        name: data.name,
        qualification: data.qualification,
        experience: Number(data.experience),
        specialization: data.specialization,
        consultationFee: Number(data.consultationFee),
        languages: data.languages,
        hospitalId: hospital.id,
      },
      create: {
        userId: user.id,
        name: data.name,
        qualification: data.qualification,
        experience: Number(data.experience),
        specialization: data.specialization,
        consultationFee: Number(data.consultationFee),
        languages: data.languages,
        hospitalId: hospital.id,
      },
    });

    // 3. Setup default availabilities (Mon-Fri, 9am - 12pm, 2pm - 5pm)
    const defaultAvailabilities = [];
    for (let day = 1; day <= 5; day++) {
      defaultAvailabilities.push(
        { dayOfWeek: day, startTime: '09:00', endTime: '12:00', isBlocked: false },
        { dayOfWeek: day, startTime: '14:00', endTime: '17:00', isBlocked: false }
      );
    }

    await db.doctorAvailability.deleteMany({ where: { doctorId: doctorProfile.id } });
    await db.doctorAvailability.createMany({
      data: defaultAvailabilities.map((avail) => ({
        ...avail,
        doctorId: doctorProfile.id,
      })),
    });

    revalidatePath('/dashboard/admin');
    return { success: true };
  } catch (error: unknown) {
    console.error('Error creating doctor:', error);
    return { error: getErrorMessage(error, 'Failed to register doctor') };
  }
}

export async function deleteDoctor(doctorId: string) {
  try {
    const hospital = await getAdminHospital();

    // Delete doctor profile (which will cascade delete their availabilities & cascade restrict/onDelete cascade user)
    // We keep the User record for simplicity or delete it. Since we set onDelete: Cascade in Prisma, deleting doctorProfile is clean.
    const doctor = await db.doctorProfile.findUnique({
      where: { id: doctorId },
      include: { user: true },
    });

    if (!doctor || doctor.hospitalId !== hospital.id) {
      throw new Error('Doctor not found for this hospital');
    }

    await db.doctorProfile.delete({
      where: { id: doctorId },
    });

    // Clean up User record
    await db.user.delete({
      where: { id: doctor.userId },
    });

    revalidatePath('/dashboard/admin');
    return { success: true };
  } catch (error: unknown) {
    console.error('Error deleting doctor:', error);
    return { error: getErrorMessage(error, 'Failed to remove doctor') };
  }
}
