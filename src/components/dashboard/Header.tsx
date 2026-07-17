'use client';

import * as React from 'react';
import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ThemeToggle from '@/components/theme/ThemeToggle';

interface HeaderProps {
  title: string;
  notificationsCount?: number;
}

export default function Header({ title, notificationsCount = 0 }: HeaderProps) {
  const dateStr = React.useMemo(() => {
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    };
    return new Date().toLocaleDateString('en-US', options);
  }, []);

  return (
    <header className="flex h-16 w-full items-center justify-between border-b border-border bg-white px-6 lg:px-8 dark:border-primary dark:bg-primary-dark">
      {/* Title / Breadcrumb */}
      <div>
        <h1 className="text-md font-bold text-foreground dark:text-white uppercase tracking-wider">{title}</h1>
        <p className="text-[10px] text-muted-foreground hidden sm:block">{dateStr}</p>
      </div>

      {/* Action Tray */}
      <div className="flex items-center gap-3">
        {/* Notification Bell */}
        <ThemeToggle />
        <div className="relative">
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full border border-border bg-card text-foreground hover:bg-primary-light hover:text-primary dark:border-primary dark:bg-white/10 dark:text-white dark:hover:bg-white dark:hover:text-primary-dark">
            <Bell className="h-4 w-4" />
          </Button>
          {notificationsCount > 0 && (
            <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-danger text-[9px] font-bold text-white shadow-xs">
              {notificationsCount}
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
