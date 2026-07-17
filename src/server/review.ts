'use server';

import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth/session';
import { revalidatePath } from 'next/cache';

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export async function submitReview(data: {
  doctorId?: string;
  hospitalId: string;
  rating: number;
  comment: string;
}) {
  try {
    const user = await getCurrentUser();

    if (!user) throw new Error('Not authenticated');

    const patient = await db.patientProfile.findUnique({
      where: { userId: user.id },
    });

    if (!patient) throw new Error('Patient profile not found');

    if (data.rating < 1 || data.rating > 5) {
      throw new Error('Rating must be between 1 and 5');
    }

    const completedVisit = await db.appointment.findFirst({
      where: {
        patientId: patient.id,
        hospitalId: data.hospitalId,
        doctorId: data.doctorId,
        status: 'COMPLETED',
      },
      select: { id: true },
    });

    if (!completedVisit) {
      throw new Error('You can review only completed visits from your account');
    }

    // Create review
    await db.review.create({
      data: {
        patientId: patient.id,
        doctorId: data.doctorId || null,
        hospitalId: data.hospitalId,
        rating: Number(data.rating),
        comment: data.comment,
      },
    });

    // Update Doctor average rating if reviewed
    if (data.doctorId) {
      const allDoctorReviews = await db.review.findMany({
        where: { doctorId: data.doctorId },
        select: { rating: true },
      });

      const avg =
        allDoctorReviews.reduce((acc, curr) => acc + curr.rating, 0) /
        allDoctorReviews.length;

      await db.doctorProfile.update({
        where: { id: data.doctorId },
        data: { averageRating: avg },
      });
    }

    revalidatePath('/dashboard/patient');
    if (data.doctorId) revalidatePath('/dashboard/doctor');
    revalidatePath('/dashboard/admin');

    return { success: true };
  } catch (error: unknown) {
    console.error('Error submitting review:', error);
    return { error: getErrorMessage(error, 'Failed to submit review') };
  }
}
