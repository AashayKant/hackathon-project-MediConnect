'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { updateHospitalProfile } from '@/server/hospital';
import { Loader2 } from 'lucide-react';

interface HospitalData {
  id: string;
  name: string;
  address: string;
  departments: string[];
  facilities: string[];
  consultationTimings: string | null;
}

interface AdminProfileFormProps {
  hospital: HospitalData;
}

const AVAILABLE_DEPARTMENTS = [
  'General Medicine',
  'Cardiology',
  'Pediatrics',
  'Orthopedics',
  'Dermatology',
  'Neurology',
  'Ophthalmology',
  'Psychiatry',
  'Oncology',
];

const AVAILABLE_FACILITIES = [
  '24/7 Emergency',
  'ICU',
  'Radiology (X-Ray/MRI)',
  'Pharmacy',
  'Ambulance Service',
  'Lab Testing',
  'Physical Therapy',
];

export default function AdminProfileForm({ hospital }: AdminProfileFormProps) {
  const [name, setName] = React.useState(hospital.name);
  const [address, setAddress] = React.useState(hospital.address);
  const [consultationTimings, setConsultationTimings] = React.useState(hospital.consultationTimings || 'Mon-Sat: 09:00 - 18:00');
  
  const [departments, setDepartments] = React.useState<string[]>(hospital.departments);
  const [facilities, setFacilities] = React.useState<string[]>(hospital.facilities);
  
  const [loading, setLoading] = React.useState(false);
  const [message, setMessage] = React.useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleDeptToggle = (dept: string) => {
    setDepartments((prev) =>
      prev.includes(dept) ? prev.filter((d) => d !== dept) : [...prev, dept]
    );
  };

  const handleFacilityToggle = (fac: string) => {
    setFacilities((prev) =>
      prev.includes(fac) ? prev.filter((f) => f !== fac) : [...prev, fac]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    if (departments.length === 0) {
      setMessage({ type: 'error', text: 'Please select at least one department.' });
      setLoading(false);
      return;
    }

    const res = await updateHospitalProfile({
      name,
      address,
      departments,
      facilities,
      consultationTimings,
    });

    setLoading(false);
    if (res.error) {
      setMessage({ type: 'error', text: res.error });
    } else {
      setMessage({ type: 'success', text: 'Hospital profile updated successfully!' });
    }
  };

  return (
    <Card className="border-slate-200/60 dark:border-slate-800/80 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md">
      <CardHeader>
        <CardTitle className="text-lg">Edit Hospital Organization Profile</CardTitle>
        <CardDescription className="text-xs">
          Manage your organizational details, clinical operations, and schedules.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {message && (
          <div
            className={`text-xs p-3 rounded-lg border mb-4 font-medium ${
              message.type === 'success'
                ? 'bg-teal-50 dark:bg-teal-950/30 text-teal-600 dark:text-teal-400 border-teal-100 dark:border-teal-900/40'
                : 'bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 border-red-100 dark:border-red-900/40'
            }`}
          >
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Hospital Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="timings">Consultation Hours</Label>
              <Input
                id="timings"
                value={consultationTimings}
                onChange={(e) => setConsultationTimings(e.target.value)}
                placeholder="e.g. Mon-Sat: 09:00 - 18:00"
                required
              />
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="address">Physical Address</Label>
              <Input
                id="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Department Selection */}
          <div className="border-t border-slate-100 dark:border-slate-800/80 pt-4">
            <Label className="text-slate-800 dark:text-slate-200">Clinical Departments</Label>
            <p className="text-[10px] text-muted-foreground mb-3">Select the active departments operating in your facility.</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {AVAILABLE_DEPARTMENTS.map((dept) => {
                const isSelected = departments.includes(dept);
                return (
                  <button
                    key={dept}
                    type="button"
                    onClick={() => handleDeptToggle(dept)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-left text-xs transition-all cursor-pointer ${
                      isSelected
                        ? 'border-primary bg-primary/5 text-primary font-bold shadow-2xs'
                        : 'border-slate-200/60 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-900/40 text-slate-650 dark:text-slate-400'
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${isSelected ? 'bg-primary' : 'bg-slate-300 dark:bg-slate-700'}`} />
                    <span>{dept}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Facilities Selection */}
          <div className="border-t border-slate-100 dark:border-slate-800/80 pt-4">
            <Label className="text-slate-800 dark:text-slate-200">Available Facilities & Services</Label>
            <p className="text-[10px] text-muted-foreground mb-3">Check the emergency, diagnostic, and logistics facilities offered.</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {AVAILABLE_FACILITIES.map((fac) => {
                const isSelected = facilities.includes(fac);
                return (
                  <button
                    key={fac}
                    type="button"
                    onClick={() => handleFacilityToggle(fac)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-left text-xs transition-all cursor-pointer ${
                      isSelected
                        ? 'border-secondary bg-secondary/5 text-secondary font-bold shadow-2xs'
                        : 'border-slate-200/60 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-900/40 text-slate-650 dark:text-slate-400'
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${isSelected ? 'bg-secondary' : 'bg-slate-300 dark:bg-slate-700'}`} />
                    <span>{fac}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving Changes...
              </>
            ) : (
              'Update Hospital Profile'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
