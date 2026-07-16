'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from '@/server/auth';
import { cn } from '@/lib/utils';
import {
  Shield,
  LayoutDashboard,
  Search,
  Stethoscope,
  Building,
  FolderLock,
  Heart,
  Calendar,
  Clock,
  ScanLine,
  BarChart3,
  LogOut,
  Sparkles,
  Menu,
  X,
} from 'lucide-react';

interface SidebarProps {
  role: 'PATIENT' | 'DOCTOR' | 'HOSPITAL_ADMIN';
  userName: string;
}

export default function Sidebar({ role, userName }: SidebarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const getLinks = () => {
    switch (role) {
      case 'PATIENT':
        return [
          { href: '/dashboard/patient', label: 'Dashboard', icon: LayoutDashboard },
          { href: '/dashboard/patient/book', label: 'Find & Book', icon: Search },
          { href: '/dashboard/patient/triage', label: 'AI Symptom Triage', icon: Sparkles },
          { href: '/dashboard/patient/locker', label: 'Health Locker', icon: FolderLock },
          { href: '/dashboard/patient/favorites', label: 'Favorites', icon: Heart },
        ];
      case 'DOCTOR':
        return [
          { href: '/dashboard/doctor', label: 'Dashboard', icon: LayoutDashboard },
          { href: '/dashboard/doctor/schedule', label: 'Appointments', icon: Calendar },
          { href: '/dashboard/doctor/availability', label: 'Availability', icon: Clock },
          { href: '/dashboard/doctor/digitizer', label: 'OCR Digitizer', icon: ScanLine },
        ];
      case 'HOSPITAL_ADMIN':
        return [
          { href: '/dashboard/admin', label: 'Dashboard', icon: LayoutDashboard },
          { href: '/dashboard/admin/profile', label: 'Hospital Profile', icon: Building },
          { href: '/dashboard/admin/doctors', label: 'Doctor Roster', icon: Stethoscope },
        ];
      default:
        return [];
    }
  };

  const links = getLinks();

  const handleSignOut = async () => {
    await signOut();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 p-4 border-r border-slate-800">
      {/* Brand Logo */}
      <div className="flex items-center gap-2 px-2 py-4 mb-6 border-b border-slate-800/80">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-500 text-slate-950 font-bold shadow-md shadow-teal-500/20">
          <Shield className="h-4 w-4" />
        </div>
        <div>
          <span className="font-extrabold text-sm tracking-tight">MediConnect <span className="text-teal-400 font-medium">AI</span></span>
          <p className="text-[10px] text-slate-400 leading-none capitalize mt-0.5">{role.replace('_', ' ').toLowerCase()}</p>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href || pathname.startsWith(link.href + '/');
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 group cursor-pointer',
                isActive
                  ? 'bg-teal-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
              )}
            >
              <Icon className={cn('h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-105', isActive ? 'text-slate-950' : 'text-slate-400 group-hover:text-slate-100')} />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* User Footer */}
      <div className="mt-auto border-t border-slate-850 pt-4 flex flex-col gap-3">
        <div className="px-2 flex flex-col">
          <span className="text-xs font-semibold text-slate-200 truncate">{userName}</span>
          <span className="text-[10px] text-slate-400 truncate">Online</span>
        </div>
        <button
          onClick={handleSignOut}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-rose-400 hover:text-rose-300 hover:bg-rose-950/20 transition-all cursor-pointer font-medium"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Toggle Button */}
      <div className="lg:hidden fixed top-4 left-4 z-40">
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white shadow-md cursor-pointer border border-slate-800"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Desktop Sidebar (Permanent) */}
      <aside className="hidden lg:block w-64 h-screen fixed inset-y-0 left-0 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar (Slide-in) */}
      <div
        className={cn(
          'lg:hidden fixed inset-0 z-30 transition-transform duration-300',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
        <aside className="absolute inset-y-0 left-0 w-64 h-full shadow-2xl">
          {sidebarContent}
        </aside>
      </div>
    </>
  );
}
