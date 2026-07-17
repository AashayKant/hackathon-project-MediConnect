'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';

// Dynamically import FullCalendar to prevent SSR window reference errors
const FullCalendarComponent = dynamic(
  () => import('@fullcalendar/react'),
  { ssr: false, loading: () => <div className="h-[500px] flex items-center justify-center text-xs text-muted-foreground">Loading Interactive Calendar...</div> }
);

interface AppointmentEvent {
  id: string;
  patientName: string;
  dateTime: Date;
  slot: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';
}

interface DoctorCalendarProps {
  appointments: AppointmentEvent[];
}

export default function DoctorCalendar({ appointments }: DoctorCalendarProps) {
  const events = React.useMemo(() => {
    return appointments.map((appt) => {
      // Create a combined ISO string for the event start
      // appt.dateTime is a Date representing the day. appt.slot is e.g. "14:30"
      const dateStr = new Date(appt.dateTime).toISOString().split('T')[0];
      const startIso = `${dateStr}T${appt.slot}:00`;

      // FullCalendar needs concrete CSS values, so use palette variables here.
      let color = 'var(--color-warning)';
      if (appt.status === 'CONFIRMED') color = 'var(--color-info)';
      if (appt.status === 'COMPLETED') color = 'var(--color-success)';
      if (appt.status === 'CANCELLED') color = 'var(--color-danger)';

      return {
        id: appt.id,
        title: `${appt.patientName} (${appt.slot})`,
        start: startIso,
        backgroundColor: color,
        borderColor: color,
        extendedProps: {
          status: appt.status,
          slot: appt.slot,
        },
      };
    });
  }, [appointments]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-md">Clinical Appointment Calendar</CardTitle>
        <CardDescription className="text-xs">
          Interactive schedule overview. Use month, week, or day grids.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-4">
        {/* FullCalendar wrapper */}
        <div className="calendar-container text-xs text-foreground">
          <FullCalendarComponent
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,timeGridWeek,timeGridDay',
            }}
            events={events}
            editable={false}
            selectable={false}
            height="auto"
            eventTimeFormat={{
              hour: '2-digit',
              minute: '2-digit',
              meridiem: false,
            }}
          />
        </div>
        
        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 mt-4 border-t border-border pt-3 text-[10px] text-muted-foreground font-semibold">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-warning" />
            <span>PENDING</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-info" />
            <span>CONFIRMED</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-success" />
            <span>COMPLETED</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-danger" />
            <span>CANCELLED</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
