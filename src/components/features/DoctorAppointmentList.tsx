'use client';

import * as React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { updateAppointmentStatus } from '@/server/doctor';
import { User, Clock, AlertTriangle, Check, X, FileText, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

interface PatientData {
  id: string;
  name: string;
  phone: string | null;
  dob: Date | null;
  gender: string | null;
}

interface AppointmentData {
  id: string;
  dateTime: Date;
  slot: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';
  triageScore: string | null;
  triageColor: string | null;
  triageReason: string | null;
  symptoms: string | null;
  patient: PatientData;
}

interface DoctorAppointmentListProps {
  appointments: AppointmentData[];
}

export default function DoctorAppointmentList({ appointments }: DoctorAppointmentListProps) {
  const [updatingId, setUpdatingId] = React.useState<string | null>(null);

  const handleStatusChange = async (id: string, status: 'CONFIRMED' | 'CANCELLED' | 'COMPLETED') => {
    setUpdatingId(id);
    const res = await updateAppointmentStatus(id, status);
    setUpdatingId(null);
    if (res.error) {
      alert(res.error);
    }
  };

  const calculateAge = (dob: Date | null) => {
    if (!dob) return 'N/A';
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return `${age} yrs`;
  };

  return (
    <div className="space-y-4">
      {appointments.length > 0 ? (
        appointments.map((appt) => (
          <Card key={appt.id} className="overflow-hidden transition-all duration-300">
            <CardContent className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-6">
              {/* Left Column: Patient & Slot Details */}
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-light text-primary dark:bg-primary dark:text-white">
                    <User className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-foreground dark:text-white">{appt.patient.name}</h3>
                    <p className="text-[10px] text-muted-foreground">
                      {calculateAge(appt.patient.dob)} • {appt.patient.gender || 'N/A'} • {appt.patient.phone || 'No phone'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate dark:text-mist">
                  <Clock className="h-3.5 w-3.5 text-mist" />
                  <span>
                    Scheduled: <strong>{new Date(appt.dateTime).toLocaleDateString()} @ {appt.slot}</strong>
                  </span>
                </div>

                {appt.symptoms && (
                  <div className="bg-cloud dark:bg-ink p-3 rounded-lg border border-border text-xs">
                    <span className="font-bold text-[10px] uppercase text-slate dark:text-mist block mb-1">Patient Symptoms</span>
                    <p className="text-foreground dark:text-white italic">&ldquo;{appt.symptoms}&rdquo;</p>
                  </div>
                )}
              </div>

              {/* Middle Column: AI Triage Assessment */}
              {appt.triageScore && (
                <div className="flex-1 max-w-sm">
                  <div
                    className={`p-3 rounded-lg border flex flex-col gap-1.5 ${
                      appt.triageColor === 'red'
                        ? 'bg-secondary-light text-danger border-danger'
                        : appt.triageColor === 'yellow'
                        ? 'bg-accent-light text-accent-foreground border-accent'
                        : 'bg-success-light text-success border-success'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold text-xs">
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      <span className="uppercase">AI Triage: {appt.triageScore} Urgency</span>
                    </div>
                    <p className="text-[10px] leading-relaxed italic">{appt.triageReason}</p>
                  </div>
                </div>
              )}

              {/* Right Column: Actions & Status */}
              <div className="flex flex-row md:flex-col items-center justify-end gap-2.5 shrink-0 min-w-[120px]">
                {appt.status === 'PENDING' && (
                  <div className="flex gap-2 w-full">
                    <Button
                      size="sm"
                      onClick={() => handleStatusChange(appt.id, 'CONFIRMED')}
                      disabled={updatingId === appt.id}
                      className="bg-success hover:bg-success/90 text-white flex-1 text-xs"
                    >
                      <Check className="h-3.5 w-3.5 mr-1" /> Confirm
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleStatusChange(appt.id, 'CANCELLED')}
                      disabled={updatingId === appt.id}
                      className="text-danger border-danger hover:bg-secondary-light flex-1 text-xs"
                    >
                      <X className="h-3.5 w-3.5 mr-1" /> Decline
                    </Button>
                  </div>
                )}

                {appt.status === 'CONFIRMED' && (
                  <div className="flex flex-col gap-2 w-full">
                    <Button
                      size="sm"
                      onClick={() => handleStatusChange(appt.id, 'COMPLETED')}
                      disabled={updatingId === appt.id}
                      className="bg-primary hover:bg-primary/90 text-white w-full text-xs"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Mark Visited
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleStatusChange(appt.id, 'CANCELLED')}
                      disabled={updatingId === appt.id}
                      className="text-danger border-danger hover:bg-secondary-light w-full text-xs"
                    >
                      Cancel Booking
                    </Button>
                  </div>
                )}

                {appt.status === 'COMPLETED' && (
                  <div className="flex flex-col items-center gap-1">
                    <span className="px-3 py-1 rounded-full bg-success-light text-success text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                      <Check className="h-3 w-3 text-success" /> Completed
                    </span>
                    <Link href={`/dashboard/doctor/digitizer?patientId=${appt.patient.id}&appointmentId=${appt.id}`} className="mt-1">
                      <Button variant="link" size="sm" className="h-auto p-0 text-[10px] flex items-center gap-1">
                        <FileText className="h-3 w-3" />
                        <span>Issue Prescription</span>
                      </Button>
                    </Link>
                  </div>
                )}

                {appt.status === 'CANCELLED' && (
                  <span className="px-3 py-1 rounded-full bg-secondary-light text-danger text-[10px] font-bold uppercase tracking-wider">
                    Cancelled
                  </span>
                )}
              </div>
            </CardContent>
          </Card>
        ))
      ) : (
        <Card className="p-8 text-center bg-card border-dashed border-2 border-border">
          <p className="text-xs text-muted-foreground">No appointments scheduled for this section.</p>
        </Card>
      )}
    </div>
  );
}
