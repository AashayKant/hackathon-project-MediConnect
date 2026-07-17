'use server';

import { db } from '@/lib/db';
import { getErrorMessage } from '@/lib/errors';
import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

// Helper to get active doctor's profile
async function getDoctorProfile() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error('Not authenticated');

  const doctorProfile = await db.doctorProfile.findUnique({
    where: { userId: user.id },
  });

  if (!doctorProfile) throw new Error('Doctor profile not found');

  return doctorProfile;
}

export async function updateDoctorProfile(data: {
  name: string;
  qualification: string;
  experience: number;
  consultationFee: number;
  languages: string[];
}) {
  try {
    const doctor = await getDoctorProfile();

    await db.doctorProfile.update({
      where: { id: doctor.id },
      data: {
        name: data.name,
        qualification: data.qualification,
        experience: Number(data.experience),
        consultationFee: Number(data.consultationFee),
        languages: data.languages,
      },
    });

    revalidatePath('/dashboard/doctor');
    return { success: true };
  } catch (error: unknown) {
    console.error('Error updating doctor profile:', error);
    return { error: getErrorMessage(error, 'Failed to update profile') };
  }
}

export async function updateAvailability(
  slots: { dayOfWeek: number; startTime: string; endTime: string; isBlocked: boolean }[]
) {
  try {
    const doctor = await getDoctorProfile();

    // Re-create the availabilities in a transaction
    await db.$transaction([
      db.doctorAvailability.deleteMany({
        where: { doctorId: doctor.id },
      }),
      db.doctorAvailability.createMany({
        data: slots.map((slot) => ({
          ...slot,
          doctorId: doctor.id,
        })),
      }),
    ]);

    revalidatePath('/dashboard/doctor/availability');
    return { success: true };
  } catch (error: unknown) {
    console.error('Error updating availability:', error);
    return { error: getErrorMessage(error, 'Failed to update availability schedule') };
  }
}

export async function updateAppointmentStatus(appointmentId: string, status: 'CONFIRMED' | 'CANCELLED' | 'COMPLETED') {
  try {
    await db.appointment.update({
      where: { id: appointmentId },
      data: { status },
    });

    revalidatePath('/dashboard/doctor');
    revalidatePath('/dashboard/patient');
    return { success: true };
  } catch (error: unknown) {
    console.error('Error updating appointment status:', error);
    return { error: getErrorMessage(error, 'Failed to update appointment status') };
  }
}
