'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Dialog } from '@/components/ui/dialog';
import { submitReview } from '@/server/review';
import { Clock, Star, Loader2 } from 'lucide-react';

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
            className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 rounded-lg border border-border bg-card text-card-foreground gap-4 transition-all hover:shadow-sm"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-foreground dark:text-white">
                  {appt.doctor.name}
                </span>
                <span className="text-[10px] bg-primary-light text-primary px-2 py-0.5 rounded-full font-medium dark:bg-primary dark:text-white">
                  {appt.doctor.specialization}
                </span>
              </div>
              <p className="text-[10px] text-muted-foreground">
                {appt.doctor.hospital.name} • {appt.doctor.hospital.address}
              </p>
              <div className="flex items-center gap-1.5 text-[10px] text-slate dark:text-mist pt-1 font-semibold">
                <Clock className="h-3.5 w-3.5 text-mist" />
                <span>
                  {new Date(appt.dateTime).toLocaleDateString()} @ {appt.slot}
                </span>
              </div>
              {appt.triageScore && (
                <div className="mt-2 text-[10px] font-bold">
                  <span
                    className={`px-2 py-0.5 rounded-full ${
                      appt.triageColor === 'red'
                        ? 'bg-secondary-light text-danger'
                        : appt.triageColor === 'yellow'
                        ? 'bg-accent-light text-accent-foreground'
                        : 'bg-success-light text-success'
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
                    ? 'bg-success-light text-success'
                    : appt.status === 'PENDING'
                    ? 'bg-primary-light text-primary'
                    : appt.status === 'CANCELLED'
                    ? 'bg-secondary-light text-danger'
                    : 'bg-cloud text-slate dark:bg-ink dark:text-mist'
                }`}
              >
                {appt.status}
              </span>

              {appt.status === 'COMPLETED' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedAppt(appt)}
                  className="h-8 text-[10px] border-accent text-accent-foreground hover:bg-accent-light"
                >
                  <Star className="h-3.5 w-3.5 mr-1 text-accent fill-accent" />
                  <span>Rate Visit</span>
                </Button>
              )}
            </div>
          </div>
        ))
      ) : (
        <div className="text-center py-8 text-xs text-muted-foreground bg-cloud dark:bg-ink rounded-lg border border-dashed border-border">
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
            <CheckCircleIcon className="h-10 w-10 text-success" />
            <h3 className="text-sm font-bold text-foreground dark:text-white">Review Submitted</h3>
            <p className="text-xs text-muted-foreground">Your feedback has been published.</p>
          </div>
        ) : (
          <form onSubmit={handleReviewSubmit} className="space-y-4">
            {error && (
              <div className="bg-secondary-light text-danger text-xs p-3 rounded-lg border border-danger">
                {error}
              </div>
            )}

            {/* Star Selector */}
            <div className="space-y-1.5 flex flex-col items-center py-2">
              <Label className="mb-1">Overall Rating</Label>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => {
                  const isActive = rating >= star;
                  return (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="text-mist hover:scale-110 transition-transform cursor-pointer"
                    >
                      <Star
                        className={`h-8 w-8 ${isActive ? 'text-accent fill-accent' : 'text-mist'}`}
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
                className="flex w-full rounded-md border border-input bg-card px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none resize-none font-sans"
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
