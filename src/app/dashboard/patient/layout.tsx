import { createClient } from '@/lib/supabase/server';
import { db } from '@/lib/db';
import { redirect } from 'next/navigation';
import Sidebar from '@/components/dashboard/Sidebar';
import Header from '@/components/dashboard/Header';
import ChatbotWidget from '@/components/chatbot/ChatbotWidget';

export default async function PatientLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth/login');
  }

  const patientProfile = await db.patientProfile.findUnique({
    where: { userId: user.id },
  });

  if (!patientProfile) {
    redirect('/auth/register-role');
  }

  const notificationsCount = await db.notification.count({
    where: { userId: user.id, isRead: false },
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900/40">
      <Sidebar role="PATIENT" userName={patientProfile.name} />
      <div className="lg:pl-64 flex flex-col min-h-screen">
        <Header title={`Patient Center: ${patientProfile.name}`} notificationsCount={notificationsCount} />
        <main className="flex-1 p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
        <ChatbotWidget />
      </div>
    </div>
  );
}
