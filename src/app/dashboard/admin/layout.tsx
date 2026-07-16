import { createClient } from '@/lib/supabase/server';
import { db } from '@/lib/db';
import { redirect } from 'next/navigation';
import Sidebar from '@/components/dashboard/Sidebar';
import Header from '@/components/dashboard/Header';
import ChatbotWidget from '@/components/chatbot/ChatbotWidget';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth/login');
  }

  // Fetch admin and hospital info
  const adminProfile = await db.adminProfile.findUnique({
    where: { userId: user.id },
    include: { hospital: true },
  });

  if (!adminProfile) {
    // Synchronize if user is logged in but profile is missing
    redirect('/auth/register-role');
  }

  const notificationsCount = await db.notification.count({
    where: { userId: user.id, isRead: false },
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900/40">
      <Sidebar role="HOSPITAL_ADMIN" userName={adminProfile.name} />
      <div className="lg:pl-64 flex flex-col min-h-screen">
        <Header title={adminProfile.hospital?.name || 'Hospital Admin'} notificationsCount={notificationsCount} />
        <main className="flex-1 p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
        <ChatbotWidget />
      </div>
    </div>
  );
}
