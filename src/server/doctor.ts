'use server';

import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth/session';
import { revalidatePath } from 'next/cache';

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

// Helper to get active doctor's profile
async function getDoctorProfile() {
  const user = await getCurrentUser();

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
    const doctor = await getDoctorProfile();

    const appointment = await db.appointment.findUnique({
      where: { id: appointmentId },
      select: { doctorId: true },
    });

    if (!appointment || appointment.doctorId !== doctor.id) {
      throw new Error('Appointment not found for this doctor');
    }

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
