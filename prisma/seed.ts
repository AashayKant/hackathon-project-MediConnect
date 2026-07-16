import { PrismaClient, UserRole } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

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

  // 6. Create some reviews
  await prisma.review.createMany({
    data: [
      {
        patientId: (await prisma.patientProfile.findFirst())!.id,
        doctorId: (await prisma.doctorProfile.findFirst({ where: { name: 'Dr. Jane Smith' } }))!.id,
        hospitalId: hospital.id,
        rating: 5,
        comment: 'Dr. Smith was extremely professional and thorough in diagnosing my cardiac concerns. Highly recommended!',
      },
      {
        patientId: (await prisma.patientProfile.findFirst())!.id,
        doctorId: (await prisma.doctorProfile.findFirst({ where: { name: 'Dr. John Doe' } }))!.id,
        hospitalId: hospital.id,
        rating: 4,
        comment: 'Great pediatrician. He was patient and friendly with my child.',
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
