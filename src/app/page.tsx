import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Shield, Sparkles, Stethoscope, Building, FolderLock, Star, Heart, ArrowRight, User } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-100 selection:bg-teal-500 selection:text-white">
      {/* Top Navigation */}
      <nav className="flex h-16 w-full items-center justify-between px-6 lg:px-16 border-b border-slate-200/60 dark:border-slate-900 bg-white/70 dark:bg-slate-950/70 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md shadow-primary/20">
            <Shield className="h-4.5 w-4.5" />
          </div>
          <span className="font-extrabold text-sm tracking-tight">MediConnect <span className="text-primary font-semibold">AI</span></span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/auth/login">
            <Button variant="ghost" size="sm">Sign In</Button>
          </Link>
          <Link href="/auth/signup">
            <Button size="sm">Get Started</Button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative py-20 lg:py-28 px-6 lg:px-16 flex flex-col items-center text-center overflow-hidden">
        {/* Decorative Blurs */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-80 h-80 rounded-full bg-secondary/5 blur-3xl pointer-events-none" />

        <div className="max-w-3xl space-y-6 z-10">
          <div className="inline-flex items-center gap-1.5 bg-primary/10 text-primary px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider animate-pulse">
            <Sparkles className="h-3 w-3" />
            <span>AI-Powered Healthcare Ecosystem</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-none text-slate-900 dark:text-slate-50">
            Connecting Patients, Doctors & Hospitals in <span className="text-primary bg-clip-text">One Smart Hub</span>
          </h1>

          <p className="text-sm sm:text-base text-muted-foreground max-w-xl mx-auto leading-relaxed">
            MediConnect AI digitizes clinical bookings, automates symptom triaging, transcribes prescriptions with OCR, and structures medical records securely.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-4">
            <Link href="/auth/signup">
              <Button size="lg" className="w-full sm:w-auto flex items-center gap-1.5 shadow-md shadow-primary/10">
                <span>Create Free Account</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/auth/login">
              <Button variant="outline" size="lg" className="w-full sm:w-auto border-slate-350">
                Explore Demo Portals
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 bg-white dark:bg-slate-900/40 border-y border-slate-200/50 dark:border-slate-900 px-6 lg:px-16">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Intelligent Healthcare Features</h2>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              Empowering clinical operators and users with smart digital workflows.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <div className="p-6 rounded-xl border border-slate-200/60 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/40 space-y-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400">
                <Sparkles className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-850 dark:text-slate-50">AI Symptom Triage</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Describe symptoms to get immediate color-coded clinical urgency classification (Low, Medium, High) and specialist directions.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-6 rounded-xl border border-slate-200/60 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/40 space-y-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-500/10 text-violet-650 dark:text-violet-400">
                <Stethoscope className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-850 dark:text-slate-50">OCR Prescription Digitizer</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Doctors can snap a photo of handwritten scripts. The AI transcribes drugs, dosage, and warnings directly into patient files.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-6 rounded-xl border border-slate-200/60 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/40 space-y-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-650 dark:text-indigo-400">
                <FolderLock className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-850 dark:text-slate-50">Digital Health Locker</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                A secure repository for patients to store lab reports, scan PDFs, medical receipts, and history, fully linked to profiles.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Role Showcase section */}
      <section className="py-20 px-6 lg:px-16 text-center space-y-12 max-w-5xl mx-auto">
        <div className="space-y-2">
          <h2 className="text-2xl font-bold">Supported User Portals</h2>
          <p className="text-xs text-muted-foreground">Unified platform with specialized workspaces for each ecosystem role.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-950 space-y-3 flex flex-col items-center">
            <User className="h-8 w-8 text-emerald-600 dark:text-emerald-450" />
            <h3 className="text-sm font-bold">Patient Portal</h3>
            <p className="text-[11px] text-muted-foreground leading-relaxed">Search hospitals, filter doctors, book availability slots, analyze symptoms, and rate clinics.</p>
          </div>
          <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-950 space-y-3 flex flex-col items-center">
            <Stethoscope className="h-8 w-8 text-violet-600 dark:text-violet-450" />
            <h3 className="text-sm font-bold">Doctor Portal</h3>
            <p className="text-[11px] text-muted-foreground leading-relaxed">View scheduled appointments in FullCalendar, toggle weekly availability timings, and run AI script digitizing.</p>
          </div>
          <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-950 space-y-3 flex flex-col items-center">
            <Building className="h-8 w-8 text-blue-600 dark:text-blue-450" />
            <h3 className="text-sm font-bold">Hospital Admin</h3>
            <p className="text-[11px] text-muted-foreground leading-relaxed">Control clinic locations, update operating departments, register doctors, and monitor booking analytics.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200/60 dark:border-slate-900 py-8 text-center text-xs text-slate-500">
        <p>&copy; {new Date().getFullYear()} MediConnect AI. Created for Hackathon Demonstrations.</p>
      </footer>
    </div>
  );
}
