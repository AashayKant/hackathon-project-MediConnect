import { createClient } from '@/lib/supabase/server';
import { db } from '@/lib/db';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Stethoscope, Calendar, Heart, FolderLock, Plus, FileText, CheckCircle2, ShieldAlert, User } from 'lucide-react';
import Link from 'next/link';
import PatientAppointmentList from '@/components/features/PatientAppointmentList';

export default async function PatientDashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/auth/login');

  const patientProfile = await db.patientProfile.findUnique({
    where: { userId: user.id },
  });

  if (!patientProfile) redirect('/auth/register-role');

  const patientId = patientProfile.id;

  // 1. Fetch metrics
  const upcomingCount = await db.appointment.count({
    where: {
      patientId,
      status: { in: ['PENDING', 'CONFIRMED'] },
    },
  });

  const reportsCount = await db.medicalRecord.count({
    where: { patientId },
  });

  const favoritesCount = await db.favorite.count({
    where: { patientId },
  });

  // 2. Fetch Appointments
  const appointments = await db.appointment.findMany({
    where: { patientId },
    orderBy: { dateTime: 'asc' },
    include: {
      doctor: {
        include: { hospital: true },
      },
    },
  }) as any[]; // Cast for prop compatibility

  // 3. Fetch Recent Medical Records
  const recentRecords = await db.medicalRecord.findMany({
    where: { patientId },
    take: 3,
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-primary/10 to-secondary/10 dark:from-primary/20 dark:to-secondary/20 p-6 rounded-xl border border-slate-200/50 dark:border-slate-800/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Welcome back, {patientProfile.name}!</h2>
          <p className="text-xs text-muted-foreground mt-0.5">Explore hospitals, book appointments, or consult the AI Symptom Analyzer.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard/patient/book">
            <Button size="sm" className="flex items-center gap-1">
              <Plus className="h-4 w-4" />
              <span>Book Appointment</span>
            </Button>
          </Link>
          <Link href="/dashboard/patient/triage">
            <Button variant="outline" size="sm">AI Symptom Check</Button>
          </Link>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium leading-none">Upcoming Visits</p>
              <h3 className="text-xl font-bold mt-1 text-slate-850 dark:text-slate-50">{upcomingCount}</h3>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <FolderLock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium leading-none">Health Locker Files</p>
              <h3 className="text-xl font-bold mt-1 text-slate-850 dark:text-slate-50">{reportsCount}</h3>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Heart className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium leading-none">Saved Favorites</p>
              <h3 className="text-xl font-bold mt-1 text-slate-850 dark:text-slate-50">{favoritesCount}</h3>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400">
              <User className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium leading-none">Blood Group</p>
              <h3 className="text-xl font-bold mt-1 text-slate-850 dark:text-slate-50">{patientProfile.bloodGroup || 'N/A'}</h3>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Scheduled Appointments */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm font-semibold uppercase tracking-wider text-slate-500">Your Consultations</CardTitle>
            <CardDescription className="text-xs">History and status of your scheduled visits.</CardDescription>
          </CardHeader>
          <CardContent>
            <PatientAppointmentList appointments={appointments} />
          </CardContent>
        </Card>

        {/* Right Column: Health Locker Snippet */}
        <Card>
          <CardHeader className="flex flex-row justify-between items-center space-y-0">
            <div>
              <CardTitle className="text-sm font-semibold uppercase tracking-wider text-slate-500">Digital Health Locker</CardTitle>
              <CardDescription className="text-xs">Your secure reports.</CardDescription>
            </div>
            <Link href="/dashboard/patient/locker">
              <Button variant="ghost" size="icon" className="h-8 w-8 text-primary">
                <Plus className="h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentRecords.length > 0 ? (
              recentRecords.map((rec) => (
                <div key={rec.id} className="flex items-center justify-between p-3 rounded-lg border border-slate-100 dark:border-slate-850 hover:bg-slate-50 transition-all cursor-pointer">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-primary" />
                    <div>
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate block max-w-[120px]">{rec.fileName}</span>
                      <span className="text-[9px] text-muted-foreground leading-none">{rec.recordType} • {new Date(rec.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <span className="text-[10px] text-primary font-semibold hover:underline">View</span>
                </div>
              ))
            ) : (
              <div className="text-center py-6 text-xs text-muted-foreground bg-slate-50/40 dark:bg-slate-900/10 rounded-lg">
                No medical files uploaded.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ClockIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}
