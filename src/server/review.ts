'use server';

import { db } from '@/lib/db';
import { getErrorMessage } from '@/lib/errors';
import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function submitReview(data: {
  doctorId?: string;
  hospitalId: string;
  rating: number;
  comment: string;
}) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) throw new Error('Not authenticated');

    const patient = await db.patientProfile.findUnique({
      where: { userId: user.id },
    });

    if (!patient) throw new Error('Patient profile not found');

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
