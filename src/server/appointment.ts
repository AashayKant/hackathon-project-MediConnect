'use server';

import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth/session';
import { Prisma } from '@prisma/client';
import { revalidatePath } from 'next/cache';

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

// Helper to get active patient's profile
async function getPatientProfile() {
  const user = await getCurrentUser();

  if (!user) throw new Error('Not authenticated');

  const patientProfile = await db.patientProfile.findUnique({
    where: { userId: user.id },
  });

  if (!patientProfile) throw new Error('Patient profile not found');

  return patientProfile;
}

export async function createAppointment(data: {
  doctorId: string;
  hospitalId: string;
  date: string; // "YYYY-MM-DD"
  slot: string; // "HH:MM"
  symptoms?: string;
  triageScore?: string;
  triageColor?: string;
  triageReason?: string;
}) {
  try {
    const patient = await getPatientProfile();

    const doctor = await db.doctorProfile.findUnique({
      where: { id: data.doctorId },
      select: { hospitalId: true },
    });

    if (!doctor || doctor.hospitalId !== data.hospitalId) {
      throw new Error('Selected doctor does not belong to this hospital');
    }

    // Check if slot is already booked for this doctor on this day
    const bookingDate = new Date(data.date);
    bookingDate.setHours(0, 0, 0, 0);

    const existingBooking = await db.appointment.findFirst({
      where: {
        doctorId: data.doctorId,
        dateTime: bookingDate,
        slot: data.slot,
        status: {
          in: ['PENDING', 'CONFIRMED'],
        },
      },
    });

    if (existingBooking) {
      return { error: 'This time slot is no longer available. Please choose another one.' };
    }

    // Create Appointment
    const appointment = await db.appointment.create({
      data: {
        patientId: patient.id,
        doctorId: data.doctorId,
        hospitalId: data.hospitalId,
        dateTime: bookingDate,
        slot: data.slot,
        symptoms: data.symptoms || null,
        triageScore: data.triageScore || null,
        triageColor: data.triageColor || null,
        triageReason: data.triageReason || null,
      },
      include: {
        doctor: true,
        hospital: true,
      },
    });

    // Create Notifications
    // For doctor
    await db.notification.create({
      data: {
        userId: appointment.doctor.userId,
        title: 'New Appointment Booking',
        message: `Patient ${patient.name} has booked a slot on ${data.date} at ${data.slot}.`,
      },
    });

    // For patient
    await db.notification.create({
      data: {
        userId: patient.userId,
        title: 'Appointment Request Submitted',
        message: `Your appointment with ${appointment.doctor.name} at ${appointment.hospital.name} is requested for ${data.date} at ${data.slot}.`,
      },
    });

    revalidatePath('/dashboard/patient');
    revalidatePath('/dashboard/doctor');
    return { success: true, appointmentId: appointment.id };
  } catch (error: unknown) {
    console.error('Error creating appointment:', error);
    return { error: getErrorMessage(error, 'Failed to book appointment') };
  }
}

export async function fetchAvailableSlots(doctorId: string, dateString: string) {
  try {
    // 1. Get day of week (0 = Sunday, 6 = Saturday)
    const targetDate = new Date(dateString);
    const dayOfWeek = targetDate.getDay();

    // 2. Fetch doctor availability settings for this day of the week
    const availabilities = await db.doctorAvailability.findMany({
      where: {
        doctorId,
        dayOfWeek,
        isBlocked: false,
      },
    });

    if (availabilities.length === 0) {
      return { slots: [] }; // No slots configured for this weekday
    }

    // 3. Helper to generate 30-minute intervals
    // e.g. "09:00" to "12:00" -> ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30"]
    const generateSlotsForRange = (start: string, end: string) => {
      const slots = [];
      const [startHour, startMin] = start.split(':').map(Number);
      const [endHour, endMin] = end.split(':').map(Number);

      let currentHour = startHour;
      let currentMin = startMin;

      while (
        currentHour < endHour ||
        (currentHour === endHour && currentMin < endMin)
      ) {
        const hStr = String(currentHour).padStart(2, '0');
        const mStr = String(currentMin).padStart(2, '0');
        slots.push(`${hStr}:${mStr}`);

        // Add 30 minutes
        currentMin += 30;
        if (currentMin >= 60) {
          currentHour += 1;
          currentMin -= 60;
        }
      }
      return slots;
    };

    let allSlots: string[] = [];
    availabilities.forEach((avail) => {
      const slots = generateSlotsForRange(avail.startTime, avail.endTime);
      allSlots = [...allSlots, ...slots];
    });

    // 4. Fetch already booked slots for this doctor on this day
    const queryDate = new Date(dateString);
    queryDate.setHours(0, 0, 0, 0);

    const bookedAppointments = await db.appointment.findMany({
      where: {
        doctorId,
        dateTime: queryDate,
        status: {
          in: ['PENDING', 'CONFIRMED'],
        },
      },
      select: {
        slot: true,
      },
    });

    const bookedSlots = bookedAppointments.map((appt) => appt.slot);

    // 5. Filter out booked slots
    const freeSlots = allSlots.filter((slot) => !bookedSlots.includes(slot));

    return { slots: freeSlots };
  } catch (error: unknown) {
    console.error('Error fetching available slots:', error);
    return { error: getErrorMessage(error, 'Failed to retrieve availability slots'), slots: [] };
  }
}

export async function toggleFavorite(doctorId?: string, hospitalId?: string) {
  try {
    const patient = await getPatientProfile();

    if (!doctorId && !hospitalId) {
      throw new Error('Either doctorId or hospitalId must be provided');
    }

    const whereClause: Prisma.FavoriteWhereInput = { patientId: patient.id };
    if (doctorId) whereClause.doctorId = doctorId;
    if (hospitalId) whereClause.hospitalId = hospitalId;

    const existingFav = await db.favorite.findFirst({
      where: whereClause,
    });

    if (existingFav) {
      await db.favorite.delete({
        where: { id: existingFav.id },
      });
      revalidatePath('/dashboard/patient/favorites');
      return { success: true, favorited: false };
    } else {
      await db.favorite.create({
        data: {
          patientId: patient.id,
          doctorId,
          hospitalId,
        },
      });
      revalidatePath('/dashboard/patient/favorites');
      return { success: true, favorited: true };
    }
  } catch (error: unknown) {
    console.error('Error toggling favorite:', error);
    return { error: getErrorMessage(error, 'Failed to modify favorites') };
  }
}
