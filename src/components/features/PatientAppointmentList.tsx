'use client';

import * as React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog } from '@/components/ui/dialog';
import { submitReview } from '@/server/review';
import { Clock, Star, ShieldCheck, Heart, User, Sparkles, Loader2 } from 'lucide-react';

interface HospitalData {
  id: string;
  name: string;
  address: string;
}

interface DoctorData {
  id: string;
  name: string;
  specialization: string;
  hospitalId: string;
  hospital: HospitalData;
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
  doctor: DoctorData;
}

interface PatientAppointmentListProps {
  appointments: AppointmentData[];
}

export default function PatientAppointmentList({ appointments }: PatientAppointmentListProps) {
  const [selectedAppt, setSelectedAppt] = React.useState<AppointmentData | null>(null);
  const [rating, setRating] = React.useState(5);
  const [comment, setComment] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [success, setSuccess] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAppt) return;

    setLoading(true);
    setError(null);

    const res = await submitReview({
      doctorId: selectedAppt.doctor.id,
      hospitalId: selectedAppt.doctor.hospitalId,
      rating,
      comment,
    });

    setLoading(false);
    if (res.error) {
      setError(res.error);
    } else {
      setSuccess(true);
      setComment('');
      setRating(5);
      setTimeout(() => {
        setSelectedAppt(null);
        setSuccess(false);
      }, 1500);
    }
  };

  return (
    <div className="space-y-4">
      {appointments.length > 0 ? (
        appointments.map((appt) => (
          <div
            key={appt.id}
            className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 rounded-xl border border-slate-100 dark:border-slate-850 bg-white dark:bg-slate-950 gap-4 transition-all hover:shadow-xs"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-slate-850 dark:text-slate-100">
                  {appt.doctor.name}
                </span>
                <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 px-2 py-0.5 rounded-full font-medium">
                  {appt.doctor.specialization}
                </span>
              </div>
              <p className="text-[10px] text-muted-foreground">
                {appt.doctor.hospital.name} • {appt.doctor.hospital.address}
              </p>
              <div className="flex items-center gap-1.5 text-[10px] text-slate-600 dark:text-slate-400 pt-1 font-semibold">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                <span>
                  {new Date(appt.dateTime).toLocaleDateString()} @ {appt.slot}
                </span>
              </div>
              {appt.triageScore && (
                <div className="mt-2 text-[10px] font-bold">
                  <span
                    className={`px-2 py-0.5 rounded-full ${
                      appt.triageColor === 'red'
                        ? 'bg-red-100 text-red-650'
                        : appt.triageColor === 'yellow'
                        ? 'bg-yellow-100 text-yellow-750'
                        : 'bg-green-100 text-green-650'
                    }`}
                  >
                    AI Triage: {appt.triageScore}
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
              <span
                className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                  appt.status === 'CONFIRMED'
                    ? 'bg-teal-105 dark:bg-teal-950/40 text-teal-650 dark:text-teal-400'
                    : appt.status === 'PENDING'
                    ? 'bg-blue-105 dark:bg-blue-950/40 text-blue-650 dark:text-blue-400'
                    : appt.status === 'CANCELLED'
                    ? 'bg-red-50 dark:bg-red-950/25 text-red-650 dark:text-red-400'
                    : 'bg-slate-100 dark:bg-slate-805 text-slate-650 dark:text-slate-400'
                }`}
              >
                {appt.status}
              </span>

              {appt.status === 'COMPLETED' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedAppt(appt)}
                  className="h-8 text-[10px] border-amber-200 text-amber-700 hover:bg-amber-50"
                >
                  <Star className="h-3.5 w-3.5 mr-1 text-amber-500 fill-amber-500" />
                  <span>Rate Visit</span>
                </Button>
              )}
            </div>
          </div>
        ))
      ) : (
        <div className="text-center py-8 text-xs text-muted-foreground bg-slate-50/50 dark:bg-slate-900/10 rounded-xl border border-dashed border-slate-200">
          <p>No appointments booked yet.</p>
        </div>
      )}

      {/* Review Dialog */}
      <Dialog
        isOpen={!!selectedAppt}
        onClose={() => setSelectedAppt(null)}
        title={success ? 'Review Saved!' : `Rate your visit with ${selectedAppt?.doctor.name}`}
        description={success ? 'Thank you for your feedback.' : selectedAppt?.doctor.hospital.name}
      >
        {success ? (
          <div className="flex flex-col items-center justify-center py-4 text-center space-y-2">
            <CheckCircleIcon className="h-10 w-10 text-teal-500" />
            <h3 className="text-sm font-bold text-slate-805 dark:text-slate-100">Review Submitted</h3>
            <p className="text-xs text-muted-foreground">Your feedback has been published.</p>
          </div>
        ) : (
          <form onSubmit={handleReviewSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 text-xs p-3 rounded-lg border border-red-100 dark:border-red-900/40">
                {error}
              </div>
            )}

            {/* Star Selector */}
            <div className="space-y-1.5 flex flex-col items-center py-2">
              <Label className="text-slate-800 dark:text-slate-200 mb-1">Overall Rating</Label>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => {
                  const isActive = rating >= star;
                  return (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="text-slate-300 hover:scale-110 transition-transform cursor-pointer"
                    >
                      <Star
                        className={`h-8 w-8 ${isActive ? 'text-amber-450 fill-amber-450' : 'text-slate-300 dark:text-slate-700'}`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Comment */}
            <div className="space-y-1.5">
              <Label htmlFor="review-comment">Share Your Feedback</Label>
              <textarea
                id="review-comment"
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="What was your experience like? How was the service and wait time?"
                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-xs focus:border-primary focus:outline-none resize-none font-sans"
                required
              />
            </div>

            <Button type="submit" className="w-full mt-4" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-1.5" />
                  Submitting Feedback...
                </>
              ) : (
                'Publish Review'
              )}
            </Button>
          </form>
        )}
      </Dialog>
    </div>
  );
}

function CheckCircleIcon(props: React.SVGProps<SVGSVGElement>) {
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
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}
