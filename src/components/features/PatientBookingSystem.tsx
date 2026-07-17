'use client';

import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Dialog } from '@/components/ui/dialog';
import { fetchAvailableSlots, createAppointment, toggleFavorite } from '@/server/appointment';
import {
  Search,
  User,
  Star,
  MapPin,
  Clock,
  Heart,
  FileText,
  Loader2,
  CheckCircle,
} from 'lucide-react';

interface HospitalData {
  id: string;
  name: string;
  address: string;
  logoUrl: string | null;
  departments: string[];
  facilities: string[];
  consultationTimings: string | null;
}

interface DoctorData {
  id: string;
  name: string;
  qualification: string;
  experience: number;
  specialization: string;
  consultationFee: number;
  languages: string[];
  averageRating: number;
  hospital: HospitalData;
}

interface PatientBookingSystemProps {
  doctors: DoctorData[];
  hospitals: HospitalData[];
  favorites: { doctorId: string | null; hospitalId: string | null }[];
}

export default function PatientBookingSystem({ doctors, favorites }: PatientBookingSystemProps) {
  const searchParams = useSearchParams();
  const requestedSpecialty = searchParams.get('specialization') || 'All';
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedSpecialty, setSelectedSpecialty] = React.useState(requestedSpecialty);
  const [maxFee, setMaxFee] = React.useState('');
  const [minRating, setMinRating] = React.useState('0');

  // Favorite tracking
  const [favDocIds, setFavDocIds] = React.useState<string[]>(
    favorites.map((f) => f.doctorId).filter(Boolean) as string[]
  );

  // Booking process states
  const [selectedDoctor, setSelectedDoctor] = React.useState<DoctorData | null>(null);
  const [bookingDate, setBookingDate] = React.useState('');
  const [availableSlots, setAvailableSlots] = React.useState<string[]>([]);
  const [selectedSlot, setSelectedSlot] = React.useState('');
  const [symptoms, setSymptoms] = React.useState('');
  const [slotsLoading, setSlotsLoading] = React.useState(false);
  const [bookingLoading, setBookingLoading] = React.useState(false);
  const [bookingSuccess, setBookingSuccess] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Filter lists
  const specializations = React.useMemo(() => {
    const specs = new Set<string>();
    doctors.forEach((d) => specs.add(d.specialization));
    return ['All', ...Array.from(specs)];
  }, [doctors]);

  const activeSpecialty = specializations.includes(selectedSpecialty) ? selectedSpecialty : 'All';

  const filteredDoctors = React.useMemo(() => {
    return doctors.filter((doc) => {
      const matchesSearch =
        doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.hospital.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.specialization.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesSpecialty =
        activeSpecialty === 'All' || doc.specialization === activeSpecialty;

      const matchesFee =
        !maxFee || doc.consultationFee <= Number(maxFee);

      const matchesRating = doc.averageRating >= Number(minRating);

      return matchesSearch && matchesSpecialty && matchesFee && matchesRating;
    });
  }, [doctors, searchQuery, activeSpecialty, maxFee, minRating]);

  // Load slots when date changes
  React.useEffect(() => {
    async function loadSlots() {
      if (!selectedDoctor || !bookingDate) return;
      setSlotsLoading(true);
      setSelectedSlot('');
      
      const res = await fetchAvailableSlots(selectedDoctor.id, bookingDate);
      setSlotsLoading(false);
      
      if (res.slots) {
        setAvailableSlots(res.slots);
      } else {
        setAvailableSlots([]);
      }
    }
    loadSlots();
  }, [selectedDoctor, bookingDate]);

  const handleFavoriteToggle = async (docId: string) => {
    const res = await toggleFavorite(docId, undefined);
    if (res.success) {
      setFavDocIds((prev) =>
        prev.includes(docId) ? prev.filter((id) => id !== docId) : [...prev, docId]
      );
    }
  };

  const handleBookAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoctor || !bookingDate || !selectedSlot) return;

    setBookingLoading(true);
    setError(null);

    const res = await createAppointment({
      doctorId: selectedDoctor.id,
      hospitalId: selectedDoctor.hospital.id,
      date: bookingDate,
      slot: selectedSlot,
      symptoms,
    });

    setBookingLoading(false);
    if (res.error) {
      setError(res.error);
    } else {
      setBookingSuccess(true);
      setSymptoms('');
      setSelectedSlot('');
      setBookingDate('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Search & Filter Card */}
      <Card className="border-slate-200/60 dark:border-slate-800/80 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md">
        <CardContent className="p-4 grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="space-y-1 sm:col-span-2">
            <Label htmlFor="search">Search Doctors or Hospitals</Label>
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input
                id="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="e.g. Dr. Smith, Cardiology, City Central"
                className="pl-9"
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="specialty">Specialty</Label>
            <Select
              id="specialty"
              value={activeSpecialty}
              onChange={(e) => setSelectedSpecialty(e.target.value)}
            >
              {specializations.map((spec) => (
                <option key={spec} value={spec}>
                  {spec}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1">
            <Label htmlFor="maxFee">Max Fee</Label>
            <Input
              id="maxFee"
              type="number"
              min="0"
              value={maxFee}
              onChange={(e) => setMaxFee(e.target.value)}
              placeholder="Any fee"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="rating">Min Rating</Label>
            <Select
              id="rating"
              value={minRating}
              onChange={(e) => setMinRating(e.target.value)}
            >
              <option value="0">Any Rating</option>
              <option value="4">4.0+ Stars</option>
              <option value="4.5">4.5+ Stars</option>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Grid of Doctors */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDoctors.length > 0 ? (
          filteredDoctors.map((doc) => {
            const isFav = favDocIds.includes(doc.id);
            return (
              <Card key={doc.id} className="relative overflow-hidden flex flex-col h-full bg-white dark:bg-slate-950">
                <CardContent className="p-5 flex flex-col h-full">
                  {/* Doctor Details Header */}
                  <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-850 pb-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
                        <User className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-850 dark:text-slate-50">{doc.name}</h3>
                        <p className="text-[10px] text-primary font-bold uppercase tracking-wider">{doc.specialization}</p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleFavoriteToggle(doc.id)}
                      className={`h-8 w-8 rounded-full ${isFav ? 'text-rose-500' : 'text-slate-400 hover:text-rose-500'}`}
                    >
                      <Heart className="h-4 w-4" fill={isFav ? 'currentColor' : 'none'} />
                    </Button>
                  </div>

                  {/* Body Specs */}
                  <div className="space-y-2 text-xs text-slate-650 dark:text-slate-400 flex-1">
                    <p className="font-semibold text-slate-750 dark:text-slate-350">{doc.qualification}</p>
                    <p>{doc.experience} years experience</p>

                    <div className="flex items-center gap-1 text-[10px] bg-slate-50 dark:bg-slate-900 px-2 py-0.5 rounded-md w-fit">
                      <MapPin className="h-3 w-3 text-slate-400" />
                      <span>{doc.hospital.name}</span>
                    </div>

                    <div className="flex items-center gap-4 pt-1.5 border-t border-slate-100 dark:border-slate-850/50 mt-2">
                      <div className="flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        <span className="font-bold text-slate-800 dark:text-slate-100">{doc.averageRating.toFixed(1)}</span>
                      </div>
                      <div>
                        <span>Fee: <strong className="text-slate-800 dark:text-slate-100">${doc.consultationFee}</strong></span>
                      </div>
                    </div>
                  </div>

                  <Button
                    onClick={() => {
                      setSelectedDoctor(doc);
                      setBookingSuccess(false);
                      setError(null);
                    }}
                    className="w-full mt-4 text-xs h-9 bg-primary"
                  >
                    Book Appointment
                  </Button>
                </CardContent>
              </Card>
            );
          })
        ) : (
          <div className="col-span-full text-center py-12 text-xs text-muted-foreground">
            No doctors found matching the search criteria.
          </div>
        )}
      </div>

      {/* Booking Calendar Dialog */}
      <Dialog
        isOpen={!!selectedDoctor}
        onClose={() => setSelectedDoctor(null)}
        title={bookingSuccess ? 'Booking Successful!' : `Book Appointment with ${selectedDoctor?.name}`}
        description={bookingSuccess ? 'Your visit has been registered.' : selectedDoctor?.hospital.name}
      >
        {bookingSuccess ? (
          <div className="flex flex-col items-center justify-center py-6 text-center space-y-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-100 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400">
              <CheckCircle className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Appointment Registered</h3>
              <p className="text-xs text-muted-foreground mt-1">
                You can review this in your Patient Dashboard timeline.
              </p>
            </div>
            <Button onClick={() => setSelectedDoctor(null)} className="w-full">
              Done
            </Button>
          </div>
        ) : (
          <form onSubmit={handleBookAppointment} className="space-y-4">
            {error && (
              <div className="bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 text-xs p-3 rounded-lg border border-red-100 dark:border-red-900/40">
                {error}
              </div>
            )}

            {/* Date Input */}
            <div className="space-y-1.5">
              <Label htmlFor="book-date">Choose Consultation Date</Label>
              <div className="relative">
                <Input
                  id="book-date"
                  type="date"
                  value={bookingDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setBookingDate(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Slots list */}
            {bookingDate && (
              <div className="space-y-2 border-t border-slate-100 dark:border-slate-850 pt-3">
                <Label className="flex items-center gap-1">
                  <Clock className="h-4 w-4 text-primary" />
                  <span>Available Time Slots</span>
                </Label>
                {slotsLoading ? (
                  <div className="flex items-center justify-center py-6 text-xs text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin mr-1.5" /> Loading slots...
                  </div>
                ) : availableSlots.length > 0 ? (
                  <div className="grid grid-cols-4 gap-2">
                    {availableSlots.map((slot) => {
                      const isSelected = selectedSlot === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setSelectedSlot(slot)}
                          className={`py-1.5 rounded-lg border text-center text-xs font-semibold transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-primary text-primary-foreground border-primary'
                              : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900/40 text-slate-700 dark:text-slate-350'
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-6 text-xs text-amber-600 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-250/20">
                    No available timings on this day. Please select another date.
                  </div>
                )}
              </div>
            )}

            {/* Symptoms Input */}
            {selectedSlot && (
              <div className="space-y-1.5 border-t border-slate-100 dark:border-slate-850 pt-3">
                <Label htmlFor="book-symptoms" className="flex items-center gap-1">
                  <FileText className="h-4 w-4 text-slate-400" />
                  <span>Describe Symptoms (Optional)</span>
                </Label>
                <Input
                  id="book-symptoms"
                  placeholder="e.g. Cough, sore throat, fever for 2 days"
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                />
              </div>
            )}

            <Button
              type="submit"
              className="w-full mt-4"
              disabled={bookingLoading || !selectedSlot}
            >
              {bookingLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Processing Booking...
                </>
              ) : (
                'Confirm Consultation Booking'
              )}
            </Button>
          </form>
        )}
      </Dialog>
    </div>
  );
}
