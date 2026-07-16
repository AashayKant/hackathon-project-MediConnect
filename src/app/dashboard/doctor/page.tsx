import { createClient } from '@/lib/supabase/server';
import { db } from '@/lib/db';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import DoctorAppointmentList from '@/components/features/DoctorAppointmentList';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Stethoscope, Calendar, CheckCircle2, Star, Clock } from 'lucide-react';

export default async function DoctorDashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/auth/login');

  const doctorProfile = await db.doctorProfile.findUnique({
    where: { userId: user.id },
    include: { hospital: true },
  });

  if (!doctorProfile) redirect('/auth/register-role');

  const doctorId = doctorProfile.id;

  // 1. Fetch metrics
  const totalBookings = await db.appointment.count({
    where: { doctorId },
  });

  const pendingCount = await db.appointment.count({
    where: { doctorId, status: 'PENDING' },
  });

  const completedCount = await db.appointment.count({
    where: { doctorId, status: 'COMPLETED' },
  });

  const averageRating = doctorProfile.averageRating
    ? Number(doctorProfile.averageRating.toFixed(1))
    : 0.0;

  // 2. Fetch Today's Appointments (00:00 to 23:59)
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

  const todayAppointments = await db.appointment.findMany({
    where: {
      doctorId,
      dateTime: {
        gte: todayStart,
        lte: todayEnd,
      },
    },
    orderBy: { dateTime: 'asc' },
    include: {
      patient: true,
    },
  });

  // 3. Fetch All Active Appointments (PENDING or CONFIRMED)
  const activeAppointments = await db.appointment.findMany({
    where: {
      doctorId,
      status: {
        in: ['PENDING', 'CONFIRMED'],
      },
    },
    orderBy: { dateTime: 'asc' },
    include: {
      patient: true,
    },
  });

  // 4. Fetch Completed Appointments
  const completedAppointments = await db.appointment.findMany({
    where: {
      doctorId,
      status: 'COMPLETED',
    },
    orderBy: { dateTime: 'desc' },
    include: {
      patient: true,
    },
  });

  return (
    <div className="space-y-6">
      {/* Greeting Banner */}
      <div className="bg-gradient-to-r from-primary/10 to-secondary/10 dark:from-primary/20 dark:to-secondary/20 p-6 rounded-xl border border-slate-200/50 dark:border-slate-800/50 flex flex-col justify-center">
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Good Day, {doctorProfile.name}!</h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Here is your clinical dashboard. You have {todayAppointments.filter((a) => a.status !== 'CANCELLED').length} consultations scheduled for today.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium leading-none">Total Bookings</p>
              <h3 className="text-xl font-bold mt-1 text-slate-850 dark:text-slate-50">{totalBookings}</h3>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium leading-none">Pending Approvals</p>
              <h3 className="text-xl font-bold mt-1 text-slate-850 dark:text-slate-50">{pendingCount}</h3>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium leading-none">Visited Patients</p>
              <h3 className="text-xl font-bold mt-1 text-slate-850 dark:text-slate-50">{completedCount}</h3>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Star className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium leading-none">Patient Rating</p>
              <h3 className="text-xl font-bold mt-1 text-slate-850 dark:text-slate-50">{averageRating} / 5</h3>
            </div>
          </div>
        </Card>
      </div>

      {/* Appointment Tab Lists */}
      <Tabs defaultValue="today" className="w-full">
        <TabsList className="w-full max-w-md grid grid-cols-3">
          <TabsTrigger value="today">Today&apos;s Schedule ({todayAppointments.length})</TabsTrigger>
          <TabsTrigger value="active">Active Backlog ({activeAppointments.length})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({completedAppointments.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="today" className="space-y-4">
          <div className="flex items-center gap-1 text-xs text-slate-500 mb-1">
            <Stethoscope className="h-4 w-4 text-primary" />
            <span>Consultations matching today&apos;s calendar date</span>
          </div>
          <DoctorAppointmentList appointments={todayAppointments} />
        </TabsContent>

        <TabsContent value="active" className="space-y-4">
          <div className="flex items-center gap-1 text-xs text-slate-500 mb-1">
            <Clock className="h-4 w-4 text-indigo-500" />
            <span>All upcoming pending and confirmed appointments</span>
          </div>
          <DoctorAppointmentList appointments={activeAppointments} />
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          <div className="flex items-center gap-1 text-xs text-slate-500 mb-1">
            <CheckCircle2 className="h-4 w-4 text-teal-500" />
            <span>Completed patient consultations</span>
          </div>
          <DoctorAppointmentList appointments={completedAppointments} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
