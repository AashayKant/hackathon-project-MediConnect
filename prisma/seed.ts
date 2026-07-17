import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppointmentStatus, PrismaClient, RecordType, UserRole } from '@prisma/client';

const prisma = new PrismaClient();

const demoPassword = process.env.DEMO_USER_PASSWORD || 'password';

const demoUsers = [
  { email: 'patient@mediconnect.ai', role: UserRole.PATIENT },
  { email: 'admin@mediconnect.ai', role: UserRole.HOSPITAL_ADMIN },
  { email: 'dr.smith@mediconnect.ai', role: UserRole.DOCTOR },
  { email: 'dr.doe@mediconnect.ai', role: UserRole.DOCTOR },
  { email: 'dr.lee@mediconnect.ai', role: UserRole.DOCTOR },
] as const;

function createSupabaseAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey || serviceRoleKey === 'your-supabase-service-role-key') {
    console.warn(
      'SUPABASE_SERVICE_ROLE_KEY is not configured. Prisma demo rows will be seeded, but demo login users will not be created in Supabase Auth.'
    );
    return null;
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

async function findAuthUserIdByEmail(supabase: SupabaseClient, email: string) {
  let page = 1;
  const perPage = 100;

  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage });
    if (error) throw error;

    const user = data.users.find((item) => item.email?.toLowerCase() === email.toLowerCase());
    if (user) return user.id;
    if (data.users.length < perPage) return null;

    page += 1;
  }
}

async function ensureAuthUser(
  supabase: SupabaseClient | null,
  user: { email: string; role: UserRole }
) {
  if (!supabase) return null;

  const existingUserId = await findAuthUserIdByEmail(supabase, user.email);

  if (existingUserId) {
    const { error } = await supabase.auth.admin.updateUserById(existingUserId, {
      password: demoPassword,
      email_confirm: true,
      user_metadata: { role: user.role },
    });

    if (error) throw error;
    return existingUserId;
  }

  const { data, error } = await supabase.auth.admin.createUser({
    email: user.email,
    password: demoPassword,
    email_confirm: true,
    user_metadata: { role: user.role },
  });

  if (error) throw error;
  return data.user.id;
}

function dateAt(daysFromToday: number, hour: number, minute = 0) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  date.setHours(hour, minute, 0, 0);
  return date;
}

async function main() {
  console.log('Seeding database...');

  const supabaseAdmin = createSupabaseAdminClient();
  const authIds = new Map<string, string>();

  for (const user of demoUsers) {
    const authId = await ensureAuthUser(supabaseAdmin, user);
    if (authId) authIds.set(user.email, authId);
  }

  if (supabaseAdmin) {
    console.log(`Synced ${authIds.size} Supabase Auth demo users. Password: ${demoPassword}`);
  }

  // 1. Clean up existing database
  await prisma.favorite.deleteMany({});
  await prisma.notification.deleteMany({});
  await prisma.medicalRecord.deleteMany({});
  await prisma.review.deleteMany({});
  await prisma.appointment.deleteMany({});
  await prisma.doctorAvailability.deleteMany({});
  await prisma.doctorProfile.deleteMany({});
  await prisma.hospitalProfile.deleteMany({});
  await prisma.adminProfile.deleteMany({});
  await prisma.patientProfile.deleteMany({});
  await prisma.user.deleteMany({});

  console.log('Cleared existing data.');

  // 2. Create Patient User & Profile
  const patientUser = await prisma.user.create({
    data: {
      ...(authIds.get('patient@mediconnect.ai') ? { id: authIds.get('patient@mediconnect.ai') } : {}),
      email: 'patient@mediconnect.ai',
      role: UserRole.PATIENT,
      patientProfile: {
        create: {
          name: 'Alex Johnson',
          phone: '+1 555-0199',
          dob: new Date('1990-05-15'),
          gender: 'Male',
          bloodGroup: 'O+',
          medicalHistory: 'Mild asthma, seasonal allergies.',
        },
      },
    },
  });
  console.log('Seeded patient user:', patientUser.email);

  // 3. Create Admin User & Profile
  const adminUser = await prisma.user.create({
    data: {
      ...(authIds.get('admin@mediconnect.ai') ? { id: authIds.get('admin@mediconnect.ai') } : {}),
      email: 'admin@mediconnect.ai',
      role: UserRole.HOSPITAL_ADMIN,
      adminProfile: {
        create: {
          name: 'Sarah Connor',
        },
      },
    },
    include: {
      adminProfile: true,
    },
  });

  const adminProfileId = adminUser.adminProfile!.id;

  // 4. Create Hospital Profile
  const hospital = await prisma.hospitalProfile.create({
    data: {
      adminId: adminProfileId,
      name: 'City Central Hospital',
      logoUrl: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=120&auto=format&fit=crop&q=60',
      address: '123 Health Ave, Medical District, NY 10001',
      latitude: 40.748817,
      longitude: -73.985428,
      departments: ['Cardiology', 'Pediatrics', 'General Medicine', 'Orthopedics', 'Dermatology'],
      facilities: ['24/7 Emergency', 'ICU', 'Radiology (X-Ray/MRI)', 'Pharmacy', 'Ambulance Service'],
      consultationTimings: 'Mon-Sun: 08:00 - 20:00',
    },
  });
  console.log('Seeded hospital:', hospital.name);

  // 5. Create Doctor Users & Profiles
  const doctor1 = await prisma.user.create({
    data: {
      ...(authIds.get('dr.smith@mediconnect.ai') ? { id: authIds.get('dr.smith@mediconnect.ai') } : {}),
      email: 'dr.smith@mediconnect.ai',
      role: UserRole.DOCTOR,
      doctorProfile: {
        create: {
          name: 'Dr. Jane Smith',
          qualification: 'MD, FACC (Cardiology)',
          experience: 12,
          specialization: 'Cardiology',
          consultationFee: 150.0,
          languages: ['English', 'Spanish'],
          hospitalId: hospital.id,
          availabilities: {
            createMany: {
              data: [
                { dayOfWeek: 1, startTime: '09:00', endTime: '12:00' }, // Mon
                { dayOfWeek: 1, startTime: '14:00', endTime: '17:00' },
                { dayOfWeek: 3, startTime: '09:00', endTime: '12:00' }, // Wed
                { dayOfWeek: 3, startTime: '14:00', endTime: '17:00' },
                { dayOfWeek: 5, startTime: '09:00', endTime: '12:00' }, // Fri
              ],
            },
          },
        },
      },
    },
  });

  const doctor2 = await prisma.user.create({
    data: {
      ...(authIds.get('dr.doe@mediconnect.ai') ? { id: authIds.get('dr.doe@mediconnect.ai') } : {}),
      email: 'dr.doe@mediconnect.ai',
      role: UserRole.DOCTOR,
      doctorProfile: {
        create: {
          name: 'Dr. John Doe',
          qualification: 'MD (Pediatrics)',
          experience: 8,
          specialization: 'Pediatrics',
          consultationFee: 100.0,
          languages: ['English', 'French'],
          hospitalId: hospital.id,
          availabilities: {
            createMany: {
              data: [
                { dayOfWeek: 2, startTime: '10:00', endTime: '13:00' }, // Tue
                { dayOfWeek: 2, startTime: '15:00', endTime: '18:00' },
                { dayOfWeek: 4, startTime: '10:00', endTime: '13:00' }, // Thu
                { dayOfWeek: 4, startTime: '15:00', endTime: '18:00' },
              ],
            },
          },
        },
      },
    },
  });

  const doctor3 = await prisma.user.create({
    data: {
      ...(authIds.get('dr.lee@mediconnect.ai') ? { id: authIds.get('dr.lee@mediconnect.ai') } : {}),
      email: 'dr.lee@mediconnect.ai',
      role: UserRole.DOCTOR,
      doctorProfile: {
        create: {
          name: 'Dr. Michael Lee',
          qualification: 'MS (Orthopedics)',
          experience: 15,
          specialization: 'Orthopedics',
          consultationFee: 120.0,
          languages: ['English', 'Mandarin'],
          hospitalId: hospital.id,
          availabilities: {
            createMany: {
              data: [
                { dayOfWeek: 1, startTime: '08:30', endTime: '11:30' }, // Mon
                { dayOfWeek: 4, startTime: '13:00', endTime: '16:00' }, // Thu
              ],
            },
          },
        },
      },
    },
  });

  console.log('Seeded doctors:', doctor1.email, doctor2.email, doctor3.email);

  const patient = (await prisma.patientProfile.findFirst({
    where: { userId: patientUser.id },
  }))!;
  const cardiologist = (await prisma.doctorProfile.findFirst({
    where: { userId: doctor1.id },
  }))!;
  const pediatrician = (await prisma.doctorProfile.findFirst({
    where: { userId: doctor2.id },
  }))!;
  const orthopedist = (await prisma.doctorProfile.findFirst({
    where: { userId: doctor3.id },
  }))!;

  // 6. Create demo appointments for all important dashboard states
  await prisma.appointment.createMany({
    data: [
      {
        patientId: patient.id,
        doctorId: cardiologist.id,
        hospitalId: hospital.id,
        dateTime: dateAt(1, 9),
        slot: '09:00',
        status: AppointmentStatus.CONFIRMED,
        symptoms: 'Shortness of breath after climbing stairs',
        triageScore: 'MEDIUM',
        triageColor: 'yellow',
        triageReason: 'Symptoms may need evaluation within 24-48 hours.',
      },
      {
        patientId: patient.id,
        doctorId: pediatrician.id,
        hospitalId: hospital.id,
        dateTime: dateAt(3, 10, 30),
        slot: '10:30',
        status: AppointmentStatus.PENDING,
        symptoms: 'Fever and sore throat for 3 days',
        triageScore: 'MEDIUM',
        triageColor: 'yellow',
        triageReason: 'Possible active infection requiring consultation.',
      },
      {
        patientId: patient.id,
        doctorId: orthopedist.id,
        hospitalId: hospital.id,
        dateTime: dateAt(-10, 14),
        slot: '14:00',
        status: AppointmentStatus.COMPLETED,
        symptoms: 'Recurring knee pain after exercise',
        triageScore: 'LOW',
        triageColor: 'green',
        triageReason: 'Mild musculoskeletal symptoms suitable for routine care.',
      },
    ],
  });

  // 7. Create demo health locker content
  await prisma.medicalRecord.createMany({
    data: [
      {
        patientId: patient.id,
        recordType: RecordType.REPORT,
        fileName: 'Blood Test - July Panel.pdf',
        fileUrl: 'https://example.com/demo/blood-test.pdf',
        digitizedText: 'CBC normal. Vitamin D borderline low. Follow up recommended.',
      },
      {
        patientId: patient.id,
        recordType: RecordType.PRESCRIPTION,
        fileName: 'Orthopedic Prescription.json',
        digitizedText: JSON.stringify({
          diagnosis: 'Runner knee strain',
          instructions: 'Rest, ice after activity, and begin light physiotherapy.',
          doctorNotes: 'Return if swelling increases or pain persists beyond two weeks.',
          medications: [
            { name: 'Ibuprofen', dosage: '400mg', frequency: 'Twice daily after meals', duration: '5 days' },
          ],
        }),
      },
      {
        patientId: patient.id,
        recordType: RecordType.BILL,
        fileName: 'Consultation Receipt - Orthopedics.pdf',
        fileUrl: 'https://example.com/demo/orthopedics-bill.pdf',
      },
    ],
  });

  await prisma.favorite.createMany({
    data: [
      { patientId: patient.id, doctorId: cardiologist.id },
      { patientId: patient.id, hospitalId: hospital.id },
    ],
  });

  // 8. Create some reviews
  await prisma.review.createMany({
    data: [
      {
        patientId: patient.id,
        doctorId: cardiologist.id,
        hospitalId: hospital.id,
        rating: 5,
        comment: 'Dr. Smith was extremely professional and thorough in diagnosing my cardiac concerns. Highly recommended!',
      },
      {
        patientId: patient.id,
        doctorId: pediatrician.id,
        hospitalId: hospital.id,
        rating: 4,
        comment: 'Great pediatrician. He was patient and friendly with my child.',
      },
      {
        patientId: patient.id,
        doctorId: orthopedist.id,
        hospitalId: hospital.id,
        rating: 5,
        comment: 'Clear explanation and a practical recovery plan.',
      },
    ],
  });

  await prisma.notification.createMany({
    data: [
      {
        userId: patientUser.id,
        title: 'Appointment Confirmed',
        message: `Your appointment with ${cardiologist.name} is confirmed for tomorrow at 09:00.`,
      },
      {
        userId: cardiologist.userId,
        title: 'Upcoming Consultation',
        message: `${patient.name} is scheduled tomorrow with medium triage priority.`,
      },
      {
        userId: adminUser.id,
        title: 'New Booking Activity',
        message: 'City Central Hospital has new patient appointment activity in the demo data.',
      },
    ],
  });

  // Calculate and update doctor average ratings
  const doctors = await prisma.doctorProfile.findMany({ include: { reviews: true } });
  for (const doc of doctors) {
    if (doc.reviews.length > 0) {
      const avg = doc.reviews.reduce((acc, curr) => acc + curr.rating, 0) / doc.reviews.length;
      await prisma.doctorProfile.update({
        where: { id: doc.id },
        data: { averageRating: avg },
      });
    }
  }

  console.log('Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
