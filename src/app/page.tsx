import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Shield, Sparkles, Stethoscope, Building, FolderLock, ArrowRight, User } from 'lucide-react';
import ThemeToggle from '@/components/theme/ThemeToggle';

export default function Home() {
  return (
    <div className="min-h-screen bg-cloud text-foreground dark:bg-[#0F3660] dark:text-white font-sans selection:bg-[#E8A33D] selection:text-[#1A2333]">
      {/* Top Navigation */}
      <nav className="flex h-16 w-full items-center justify-between px-6 lg:px-16 border-b border-border bg-white sticky top-0 z-50 dark:border-[#1B4F8C] dark:bg-[#0F3660]">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E8A33D] text-[#1A2333] shadow-md">
            <Shield className="h-4.5 w-4.5" />
          </div>
          <span className="font-extrabold text-sm tracking-tight text-foreground dark:text-white">MediConnect <span className="text-primary dark:text-[#E8A33D] font-semibold">AI</span></span>
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link href="/auth/login">
            <Button variant="ghost" size="sm" className="text-foreground hover:bg-primary-light hover:text-primary dark:text-white dark:hover:bg-[#1B4F8C] dark:hover:text-white">Sign In</Button>
          </Link>
          <Link href="/auth/signup">
            <Button size="sm" className="dark:bg-[#E8A33D] dark:text-[#1A2333] dark:hover:bg-[#F0A63A]">Get Started</Button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative py-20 lg:py-28 px-6 lg:px-16 flex flex-col items-center text-center overflow-hidden bg-primary-light dark:bg-[#0F3660]">
        <div className="max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-1.5 bg-[#1B4F8C] text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border border-[#3B82C4]">
            <Sparkles className="h-3 w-3" />
            <span>AI-Powered Healthcare Ecosystem</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-none text-foreground dark:text-white">
            Connecting Patients, Doctors & Hospitals in <span className="text-primary dark:text-[#E8A33D]">One Smart Hub</span>
          </h1>

          <p className="text-sm sm:text-base text-slate dark:text-[#E2E8F0] max-w-xl mx-auto leading-relaxed">
            MediConnect AI digitizes clinical bookings, automates symptom triaging, transcribes prescriptions with OCR, and structures medical records securely.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-4">
            <Link href="/auth/signup">
              <Button size="lg" className="w-full sm:w-auto flex items-center gap-1.5 dark:bg-[#E8A33D] dark:text-[#1A2333] dark:hover:bg-[#F0A63A] shadow-md">
                <span>Create Free Account</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/auth/login">
              <Button variant="outline" size="lg" className="w-full sm:w-auto dark:border-white/30 dark:bg-white/10 dark:text-white dark:hover:bg-white dark:hover:text-[#0F3660]">
                Explore Demo Portals
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 bg-cloud border-y border-primary px-6 lg:px-16 text-foreground">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold text-foreground">Intelligent Healthcare Features</h2>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              Empowering clinical operators and users with smart digital workflows.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <div className="p-6 rounded-lg border border-border bg-cloud space-y-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-light text-primary">
                <Sparkles className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-bold text-foreground">AI Symptom Triage</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Describe symptoms to get immediate color-coded clinical urgency classification (Low, Medium, High) and specialist directions.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-6 rounded-lg border border-border bg-cloud space-y-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary-light text-secondary">
                <Stethoscope className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-bold text-foreground">OCR Prescription Digitizer</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Doctors can snap a photo of handwritten scripts. The AI transcribes drugs, dosage, and warnings directly into patient files.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-6 rounded-lg border border-border bg-cloud space-y-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-light text-accent">
                <FolderLock className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-bold text-foreground">Digital Health Locker</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                A secure repository for patients to store lab reports, scan PDFs, medical receipts, and history, fully linked to profiles.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Role Showcase section */}
      <section className="py-20 px-6 lg:px-16 text-center space-y-12 max-w-5xl mx-auto text-white">
        <div className="space-y-2">
          <h2 className="text-2xl font-bold">Supported User Portals</h2>
          <p className="text-xs text-mist">Unified platform with specialized workspaces for each ecosystem role.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="p-5 rounded-lg border border-primary bg-ink space-y-3 flex flex-col items-center">
            <User className="h-8 w-8 text-success" />
            <h3 className="text-sm font-bold">Patient Portal</h3>
            <p className="text-[11px] text-mist leading-relaxed">Search hospitals, filter doctors, book availability slots, analyze symptoms, and rate clinics.</p>
          </div>
          <div className="p-5 rounded-lg border border-primary bg-ink space-y-3 flex flex-col items-center">
            <Stethoscope className="h-8 w-8 text-secondary" />
            <h3 className="text-sm font-bold">Doctor Portal</h3>
            <p className="text-[11px] text-mist leading-relaxed">View scheduled appointments in FullCalendar, toggle weekly availability timings, and run AI script digitizing.</p>
          </div>
          <div className="p-5 rounded-lg border border-primary bg-ink space-y-3 flex flex-col items-center">
            <Building className="h-8 w-8 text-primary" />
            <h3 className="text-sm font-bold">Hospital Admin</h3>
            <p className="text-[11px] text-mist leading-relaxed">Control clinic locations, update operating departments, register doctors, and monitor booking analytics.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-primary py-8 text-center text-xs text-mist">
        <p>&copy; {new Date().getFullYear()} MediConnect AI. Created for Hackathon Demonstrations.</p>
      </footer>
    </div>
  );
}
