# MediConnect AI - Implementation Plan

MediConnect AI is an AI-powered central healthcare platform connecting Patients, Doctors, and Hospital Admins. This MVP is designed to be highly polished, responsive, and functional for a 24-72 hour hackathon demo, leveraging Next.js 15, Supabase, Prisma, and Gemini/OpenAI API.

---

## Step 1: High-Level System Architecture

We will implement a unified web architecture optimized for fast development, easy deployment, and zero-infra overhead:

```mermaid
graph TD
    Client[Next.js Client-Side App / Tailwind / shadcn]
    Server[Next.js Server / Server Actions & API Routes]
    Auth[Supabase Auth]
    DB[(PostgreSQL - Supabase)]
    AI[Gemini / OpenAI API]
    Storage[Supabase Storage - PDF/Images]
    Email[Resend API]

    Client -->|User Interaction| Server
    Client -->|Direct Auth Session| Auth
    Server -->|ORM Queries| DB
    Server -->|AI Analysis & Triage| AI
    Server -->|File Upload/Retrieval| Storage
    Server -->|Transactional Emails| Email
```

### Technical Strategy
*   **Monorepo Backend & Frontend**: Next.js 15 App Router handles UI, API endpoints, Server Actions, and Auth middleware.
*   **Database**: PostgreSQL hosted on Supabase, connected via Prisma ORM for type safety and fast querying.
*   **Authentication**: Supabase Auth (Email/Password) with custom metadata to establish role-based routing (Patient, Doctor, Admin).
*   **Storage**: Supabase Storage buckets for PDFs (medical reports) and Images (handwritten prescriptions, hospital logos).
*   **AI Engine**: Gemini 2.5 Flash / Pro API (via standard library) to run the AI Triage, Symptom Analyzer, OCR, and AI Chatbot.
*   **Component System**: `shadcn/ui` components (Radix primitives) styled with a modern Tailwind medical palette (slate-900 backgrounds, emerald/teal accents, violet primary colors).

---

## Step 2: Database Design (Prisma Schema)

Here is the robust database design supporting all MVP features. We will place the schema inside `prisma/schema.prisma` in Step 6.

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

enum UserRole {
  PATIENT
  DOCTOR
  HOSPITAL_ADMIN
}

enum AppointmentStatus {
  PENDING
  CONFIRMED
  CANCELLED
  COMPLETED
}

enum RecordType {
  PRESCRIPTION
  REPORT
  BILL
}

model User {
  id            String          @id @default(uuid())
  email         String          @unique
  role          UserRole
  createdAt     DateTime        @default(now())
  updatedAt     DateTime        @updatedAt

  // Profiles
  patientProfile PatientProfile?
  doctorProfile  DoctorProfile?
  adminProfile   AdminProfile?
  notifications  Notification[]
}

model PatientProfile {
  id             String          @id @default(uuid())
  userId         String          @unique
  user           User            @relation(fields: [userId], references: [id], onDelete: Cascade)
  name           String
  phone          String?
  dob            DateTime?
  gender         String?
  bloodGroup     String?
  medicalHistory String?         // Text field for static history

  // Relations
  appointments   Appointment[]
  reviews        Review[]
  medicalRecords MedicalRecord[]
  favorites      Favorite[]
}

model HospitalProfile {
  id                 String          @id @default(uuid())
  adminId            String          @unique
  admin              AdminProfile    @relation(fields: [adminId], references: [id], onDelete: Cascade)
  name               String
  logoUrl            String?
  address            String
  latitude           Float?
  longitude          Float?
  departments        String[]        // Array of department names
  facilities         String[]        // Array of facility names
  consultationTimings String?         // e.g. "Mon-Sat: 09:00 - 18:00"

  // Relations
  doctors            DoctorProfile[]
  appointments       Appointment[]
  reviews            Review[]
  favorites          Favorite[]
}

model AdminProfile {
  id        String           @id @default(uuid())
  userId    String           @unique
  user      User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  name      String
  hospital  HospitalProfile?
}

model DoctorProfile {
  id             String          @id @default(uuid())
  userId         String          @unique
  user           User            @relation(fields: [userId], references: [id], onDelete: Cascade)
  name           String
  qualification  String
  experience     Int             // Years of experience
  specialization String
  consultationFee Float
  languages      String[]        // Spoken languages
  averageRating  Float           @default(0.0)

  // Hospital Relation
  hospitalId     String
  hospital       HospitalProfile @relation(fields: [hospitalId], references: [id], onDelete: Cascade)

  // Relations
  appointments   Appointment[]
  availabilities DoctorAvailability[]
  reviews        Review[]
  favorites      Favorite[]
}

model DoctorAvailability {
  id        String        @id @default(uuid())
  doctorId  String
  doctor    DoctorProfile @relation(fields: [doctorId], references: [id], onDelete: Cascade)
  dayOfWeek Int           // 0 (Sunday) to 6 (Saturday)
  startTime String        // "HH:MM" format
  endTime   String        // "HH:MM" format
  isBlocked Boolean       @default(false)
}

model Appointment {
  id             String            @id @default(uuid())
  patientId      String
  patient        PatientProfile    @relation(fields: [patientId], references: [id], onDelete: Cascade)
  doctorId       String
  doctor         DoctorProfile     @relation(fields: [doctorId], references: [id], onDelete: Cascade)
  hospitalId     String
  hospital       HospitalProfile   @relation(fields: [hospitalId], references: [id], onDelete: Cascade)
  dateTime       DateTime
  slot           String            // e.g. "09:30"
  status         AppointmentStatus @default(PENDING)
  
  // AI Triage & Assessment
  triageScore    String?           // "LOW", "MEDIUM", "HIGH"
  triageColor    String?           // "green", "yellow", "red"
  triageReason   String?           // AI triage rationale
  symptoms       String?           // Input symptoms

  // Follow-up Info
  isFollowUp     Boolean           @default(false)
  parentAppointmentId String?

  createdAt      DateTime          @default(now())
  updatedAt      DateTime          @updatedAt
}

model Review {
  id         String          @id @default(uuid())
  patientId  String
  patient    PatientProfile  @relation(fields: [patientId], references: [id], onDelete: Cascade)
  doctorId   String?
  doctor     DoctorProfile?  @relation(fields: [doctorId], references: [id], onDelete: Cascade)
  hospitalId String?
  hospital   HospitalProfile @relation(fields: [hospitalId], references: [id], onDelete: Cascade)
  rating     Int             // 1-5
  comment    String?
  createdAt  DateTime        @default(now())
}

model MedicalRecord {
  id            String          @id @default(uuid())
  patientId     String
  patient       PatientProfile  @relation(fields: [patientId], references: [id], onDelete: Cascade)
  recordType    RecordType
  fileUrl       String?         // Supabase bucket link
  fileName      String
  digitizedText String?         // Output of OCR extraction
  createdAt     DateTime        @default(now())
}

model Notification {
  id        String   @id @default(uuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  title     String
  message   String
  isRead    Boolean  @default(false)
  createdAt DateTime @default(now())
}

model Favorite {
  id         String           @id @default(uuid())
  patientId  String
  patient    PatientProfile   @relation(fields: [patientId], references: [id], onDelete: Cascade)
  hospitalId String?
  hospital   HospitalProfile? @relation(fields: [hospitalId], references: [id], onDelete: Cascade)
  doctorId   String?
  doctor     DoctorProfile?   @relation(fields: [doctorId], references: [id], onDelete: Cascade)
}
```

---

## Step 3: Folder Structure

The project will use the standard Next.js 15 src-directory App Router structure:

```
medi-connect-ai/
├── prisma/
│   ├── schema.prisma        # Database models
│   └── seed.ts              # Initial hospitals, doctors, and user seed data
├── public/                  # Static assets
└── src/
    ├── app/                 # Next.js App Router (Layouts & Pages)
    │   ├── api/             # API Route Handlers (OCR, Chatbot, AI Recommendation)
    │   ├── auth/            # Auth pages (login, signup, forgot-password, register-role)
    │   ├── dashboard/       # Dashboard root page (role detection and redirect)
    │   │   ├── patient/     # Patient-specific dashboard pages
    │   │   ├── doctor/      # Doctor-specific dashboard pages
    │   │   └── admin/       # Hospital Admin-specific dashboard pages
    │   ├── layout.tsx       # Root layout with Toast, Theme, and Query providers
    │   └── page.tsx         # Modern landing page
    ├── components/          # Reusable React components
    │   ├── ui/              # shadcn/ui components (button, card, dialog, etc.)
    │   ├── auth/            # Auth forms & role selectors
    │   ├── chatbot/         # Sticky AI assistant widget
    │   ├── dashboard/       # Sidebar, Header, stats cards
    │   └── features/        # Feature-specific elements (booking, triage, ocr, reviews)
    ├── hooks/               # Custom hooks (useMediaQuery, useToast)
    ├── lib/                 # Core utilities
    │   ├── ai.ts            # Configured AI client (Gemini/OpenAI wrapper)
    │   ├── db.ts            # Prisma client singleton
    │   ├── supabase.ts      # Supabase client configurations
    │   └── utils.ts         # Utility functions (cn class merger)
    ├── server/              # Next.js Server Actions
    │   ├── appointment.ts   # Booking, calendar status, triage save actions
    │   ├── auth.ts          # Supabase-Prisma user sync & login actions
    │   ├── hospital.ts      # Hospital and Doctor profiles & updates
    │   └── records.ts       # Upload, OCR digitization, and file locker actions
    └── middleware.ts        # Next.js route protection & role redirect middleware
```

---

## Step 4: Authentication Flow

We will implement a hybrid authentication strategy combining **Supabase Auth** (for session management) and **Prisma PostgreSQL Sync** (for relational links):

1.  **Signup / Sign-in**: Users register/log in via a single unified dashboard portal (`/auth/login` and `/auth/signup`).
2.  **Role Selection**: First-time signups are redirected to `/auth/register-role` where they choose their profile:
    *   **Patient**: Standard patient profile setup.
    *   **Doctor**: Prompted to select their registered hospital and complete fields.
    *   **Hospital Admin**: Prompted to input their hospital organization details.
3.  **Role Syncing**: The `auth.signUp` callback triggers a server action that creates a matching user record in the Prisma `User` table, complete with the chosen role profile.
4.  **Route Protection (Middleware)**:
    *   `/dashboard/patient/*` is restricted to `UserRole = PATIENT`.
    *   `/dashboard/doctor/*` is restricted to `UserRole = DOCTOR`.
    *   `/dashboard/admin/*` is restricted to `UserRole = HOSPITAL_ADMIN`.
    *   Unauthorized attempts redirect to `/auth/login` or their respective authorized dashboards.

---

## Step 5: Complete UI Flow

We will build a high-fidelity dashboard navigation utilizing a sleek dark/light mode responsive layout:

*   **Landing Page (`/`)**: A premium, clean healthcare portal with live booking previews, feature highlights, and clear call-to-actions.
*   **Patient Dashboard (`/dashboard/patient`)**:
    *   *Home*: Active/upcoming appointments, health alert notifications, quick AI Symptom Analyser entry point.
    *   *Book Appointment*: Google Maps discovery, filter by specialization/fee/rating, slot calendar.
    *   *AI Health Triage*: Dedicated step-by-step triage card giving Low/Medium/High triage evaluations.
    *   *Digital Health Locker*: Upload files, view OCR-processed medical records/prescriptions, view bills.
    *   *Reviews*: Modal/form to rate completed appointments.
*   **Doctor Dashboard (`/dashboard/doctor`)**:
    *   *Appointments*: FullCalendar view of scheduled patient visits.
    *   *Availability*: Checkboxes for days (Mon-Sun), time slot blocks, and vacation days.
    *   *OCR digitizer*: Camera or upload field for handwritten prescriptions, converting it instantly via AI to a digital form.
*   **Admin Dashboard (`/dashboard/admin`)**:
    *   *Hospital Settings*: Logo upload, address, lat/lng (maps configuration), departments, facilities.
    *   *Doctor Roster*: Create and list doctors linked to the hospital, adjusting their schedules.
    *   *Analytics*: Dynamic Recharts showing appointments booked, monthly revenue, and average ratings.

---

## Step 6: Project Setup & Module Development Roadmap

To execute this quickly, we will set up the repository, configure Prisma, and build out the modules incrementally:

*   **Step 6.1**: Setup Next.js 15 workspace, install dependencies, configure Tailwind, and set up Prisma schema.
*   **Step 6.2**: Seed the database with mock hospital profiles, doctor profiles, and availabilities for instant testing.
*   **Step 6.3**: Implement Auth (Supabase client, signup/login forms, middleware, and Prisma profile sync).
*   **Step 6.4**: Build the Hospital & Doctor search and calendar booking system.
*   **Step 6.5**: Create the Patient, Doctor, and Admin Dashboards.
*   **Step 6.6**: Integrate AI services (Symptom Analyzer & Triage Score cards, and the floating AI Assistant chatbot).
*   **Step 6.7**: Add OCR Prescription Digitization and the Digital Health Locker.
*   **Step 6.8**: Add Rating System and Email Notifications.

---

## Verification Plan

### Automated Tests & Checks
*   Verify Next.js build: `npm run build`
*   Verify Prisma schema compliance: `npx prisma validate`
*   Run linting check: `npm run lint`

### Manual Verification
*   **Authentication**: Sign up as Patient, Doctor, and Admin to verify database entries and middleware routing.
*   **Booking**: Verify that booking a slot makes it unavailable for subsequent patient views.
*   **AI Triage**: Input dummy symptoms (mild cold vs chest pain) and check that color tags (green vs red) align correctly.
*   **OCR**: Upload a mockup prescription image to check text parsing.
