import { createClient } from '@/lib/supabase/server';
import { db } from '@/lib/db';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import AnalyticsChart from '@/components/dashboard/AnalyticsChart';
import { Stethoscope, Calendar, Star, Building2, User } from 'lucide-react';
import Link from 'next/link';

export default async function AdminDashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/auth/login');

  const adminProfile = await db.adminProfile.findUnique({
    where: { userId: user.id },
    include: { hospital: true },
  });

  if (!adminProfile || !adminProfile.hospital) {
    redirect('/auth/register-role');
  }

  const hospitalId = adminProfile.hospital.id;

  // 1. Fetch metrics
  const doctorsCount = await db.doctorProfile.count({
    where: { hospitalId },
  });

  const appointmentsCount = await db.appointment.count({
    where: { hospitalId },
  });

  const completedCount = await db.appointment.count({
    where: { hospitalId, status: 'COMPLETED' },
  });

  // Calculate Average Doctor Rating for this hospital
  const ratingAggregate = await db.review.aggregate({
    where: { hospitalId },
    _avg: {
      rating: true,
    },
  });

  const averageRating = ratingAggregate._avg.rating
    ? Number(ratingAggregate._avg.rating.toFixed(1))
    : 0.0;

  // 2. Fetch Recent Appointments
  const recentAppointments = await db.appointment.findMany({
    where: { hospitalId },
    take: 5,
    orderBy: { dateTime: 'desc' },
    include: {
      patient: true,
      doctor: true,
    },
  });

  // 3. Prepare Chart Data (Last 7 days of bookings)
  const chartData = [];
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const today = new Date();
  
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(today.getDate() - i);
    const dayLabel = days[d.getDay()];
    
    // Start and end of the day in query
    const startOfDay = new Date(d.setHours(0, 0, 0, 0));
    const endOfDay = new Date(d.setHours(23, 59, 59, 999));

    const count = await db.appointment.count({
      where: {
        hospitalId,
        createdAt: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
    });

    chartData.push({ day: dayLabel, count });
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-primary/10 to-secondary/10 dark:from-primary/20 dark:to-secondary/20 p-6 rounded-xl border border-slate-200/50 dark:border-slate-800/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Welcome, {adminProfile.name}!</h2>
          <p className="text-xs text-muted-foreground mt-0.5">Here is the active operational status of {adminProfile.hospital.name}.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard/admin/doctors">
            <Button size="sm">Manage Doctors</Button>
          </Link>
          <Link href="/dashboard/admin/profile">
            <Button variant="outline" size="sm">Edit Profile</Button>
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400">
              <Stethoscope className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium leading-none">Roster Doctors</p>
              <h3 className="text-xl font-bold mt-1 text-slate-850 dark:text-slate-50">{doctorsCount}</h3>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium leading-none">Total Bookings</p>
              <h3 className="text-xl font-bold mt-1 text-slate-850 dark:text-slate-50">{appointmentsCount}</h3>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Star className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium leading-none">Average Rating</p>
              <h3 className="text-xl font-bold mt-1 text-slate-850 dark:text-slate-50">{averageRating} / 5</h3>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium leading-none">Departments</p>
              <h3 className="text-xl font-bold mt-1 text-slate-850 dark:text-slate-50">{adminProfile.hospital.departments.length}</h3>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Analytics Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm font-semibold uppercase tracking-wider text-slate-500">Booking Velocity</CardTitle>
            <CardDescription className="text-xs">Number of new appointments created in the last 7 days.</CardDescription>
          </CardHeader>
          <CardContent>
            <AnalyticsChart data={chartData} />
          </CardContent>
        </Card>

        {/* Right Column: Hospital Quick Facts */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold uppercase tracking-wider text-slate-500">Departments & Facilities</CardTitle>
            <CardDescription className="text-xs">Listed clinical operations.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Active Specialties</span>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {adminProfile.hospital.departments.map((dept) => (
                  <span key={dept} className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded-full font-medium">
                    {dept}
                  </span>
                ))}
              </div>
            </div>
            <div className="border-t border-slate-100 dark:border-slate-850 pt-3">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Hospital Facilities</span>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {adminProfile.hospital.facilities.map((fac) => (
                  <span key={fac} className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">
                    {fac}
                  </span>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bottom Full Row: Recent Appointments */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-sm font-semibold uppercase tracking-wider text-slate-500">Recent Appointment Bookings</CardTitle>
            <CardDescription className="text-xs">Latest scheduled consultations.</CardDescription>
          </CardHeader>
          <CardContent>
            {recentAppointments.length > 0 ? (
              <div className="overflow-x-auto w-full">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800/80 text-slate-400 font-bold uppercase tracking-wider">
                      <th className="py-2.5">Patient</th>
                      <th className="py-2.5">Doctor</th>
                      <th className="py-2.5">Date & Time</th>
                      <th className="py-2.5">Triage Status</th>
                      <th className="py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentAppointments.map((appt) => (
                      <tr key={appt.id} className="border-b border-slate-100/50 dark:border-slate-800/40 hover:bg-slate-50 dark:hover:bg-slate-900/10">
                        <td className="py-3 font-semibold text-slate-850 dark:text-slate-100">
                          <div className="flex items-center gap-1.5">
                            <User className="h-3 w-3 text-slate-400" />
                            {appt.patient.name}
                          </div>
                        </td>
                        <td className="py-3 text-muted-foreground">{appt.doctor.name}</td>
                        <td className="py-3">
                          {new Date(appt.dateTime).toLocaleDateString()} @ {appt.slot}
                        </td>
                        <td className="py-3">
                          {appt.triageScore ? (
                            <span
                              className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                                appt.triageColor === 'red'
                                  ? 'bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400'
                                  : appt.triageColor === 'yellow'
                                  ? 'bg-yellow-100 dark:bg-yellow-950/40 text-yellow-600 dark:text-yellow-400'
                                  : 'bg-green-100 dark:bg-green-950/40 text-green-600 dark:text-green-400'
                              }`}
                            >
                              {appt.triageScore} Priority
                            </span>
                          ) : (
                            <span className="text-[10px] text-muted-foreground">None</span>
                          )}
                        </td>
                        <td className="py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                              appt.status === 'CONFIRMED'
                                ? 'bg-teal-100 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400'
                                : appt.status === 'PENDING'
                                ? 'bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400'
                                : appt.status === 'CANCELLED'
                                ? 'bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {appt.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-6 text-xs text-muted-foreground">
                No appointments booked yet.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
