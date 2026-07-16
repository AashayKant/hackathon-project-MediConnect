'use client';

import * as React from 'react';
import { Bell, Search, Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface HeaderProps {
  title: string;
  notificationsCount?: number;
}

export default function Header({ title, notificationsCount = 0 }: HeaderProps) {
  const [dateStr, setDateStr] = React.useState('');

  React.useEffect(() => {
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    };
    setDateStr(new Date().toLocaleDateString('en-US', options));
  }, []);

  return (
    <header className="flex h-16 w-full items-center justify-between border-b border-slate-200/80 dark:border-slate-800/80 bg-white/50 dark:bg-slate-950/50 backdrop-blur-md px-6 lg:px-8">
      {/* Title / Breadcrumb */}
      <div>
        <h1 className="text-md font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider">{title}</h1>
        <p className="text-[10px] text-muted-foreground hidden sm:block">{dateStr}</p>
      </div>

      {/* Action Tray */}
      <div className="flex items-center gap-3">
        {/* Notification Bell */}
        <div className="relative">
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full border border-slate-200/50 dark:border-slate-800/50">
            <Bell className="h-4 w-4 text-slate-600 dark:text-slate-400" />
          </Button>
          {notificationsCount > 0 && (
            <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white shadow-xs">
              {notificationsCount}
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
