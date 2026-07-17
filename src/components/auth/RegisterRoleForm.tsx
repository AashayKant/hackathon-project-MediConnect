'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { dashboardPathForRole } from '@/lib/routes';
import { setupProfile } from '@/server/auth';
import { UserRole } from '@prisma/client';
import { User, Stethoscope, Building, Loader2 } from 'lucide-react';

interface HospitalOption {
  id: string;
  name: string;
}

interface RegisterRoleFormProps {
  hospitals: HospitalOption[];
}

export default function RegisterRoleForm({ hospitals }: RegisterRoleFormProps) {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = React.useState<UserRole>(UserRole.PATIENT);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Form states
  const [name, setName] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [dob, setDob] = React.useState('');
  const [gender, setGender] = React.useState('Male');
  const [bloodGroup, setBloodGroup] = React.useState('O+');

  // Doctor states
  const [qualification, setQualification] = React.useState('');
  const [experience, setExperience] = React.useState('');
  const [specialization, setSpecialization] = React.useState('General Medicine');
  const [consultationFee, setConsultationFee] = React.useState('');
  const [languages, setLanguages] = React.useState('');
  const [hospitalId, setHospitalId] = React.useState(hospitals[0]?.id || '');

  // Admin states
  const [hospitalName, setHospitalName] = React.useState('');
  const [hospitalAddress, setHospitalAddress] = React.useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!name.trim()) {
      setError('Name is required');
      setLoading(false);
      return;
    }

    const payload = {
      role: selectedRole,
      name,
      phone: selectedRole === UserRole.PATIENT ? phone : undefined,
      dob: selectedRole === UserRole.PATIENT ? dob : undefined,
      gender: selectedRole === UserRole.PATIENT ? gender : undefined,
      bloodGroup: selectedRole === UserRole.PATIENT ? bloodGroup : undefined,
      qualification: selectedRole === UserRole.DOCTOR ? qualification : undefined,
      experience: selectedRole === UserRole.DOCTOR ? Number(experience) : undefined,
      specialization: selectedRole === UserRole.DOCTOR ? specialization : undefined,
      consultationFee: selectedRole === UserRole.DOCTOR ? Number(consultationFee) : undefined,
      languages: selectedRole === UserRole.DOCTOR ? languages.split(',').map((l) => l.trim()).filter(Boolean) : undefined,
      hospitalId: selectedRole === UserRole.DOCTOR ? hospitalId : undefined,
      hospitalName: selectedRole === UserRole.HOSPITAL_ADMIN ? hospitalName : undefined,
      hospitalAddress: selectedRole === UserRole.HOSPITAL_ADMIN ? hospitalAddress : undefined,
    };

    const res = await setupProfile(payload);

    if (res.error) {
      setError(res.error);
      setLoading(false);
    } else {
      router.push(dashboardPathForRole(selectedRole));
      router.refresh();
    }
  };

  return (
    <Card className="border-slate-200/60 dark:border-slate-800/80 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md w-full max-w-lg shadow-xl">
      <CardHeader className="text-center">
        <CardTitle className="text-xl font-bold">Complete Your Profile</CardTitle>
        <CardDescription className="text-xs">
          Select your role and enter your details to set up your dashboard.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Role Selector Grid */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <button
            type="button"
            onClick={() => setSelectedRole(UserRole.PATIENT)}
            className={`flex flex-col items-center justify-center p-3.5 rounded-xl border text-center transition-all cursor-pointer ${
              selectedRole === UserRole.PATIENT
                ? 'border-primary bg-primary/5 text-primary shadow-sm font-semibold'
                : 'border-slate-200/60 dark:border-slate-800/60 hover:bg-slate-50 dark:hover:bg-slate-900/40 text-slate-600 dark:text-slate-400'
            }`}
          >
            <User className="h-5 w-5 mb-1.5" />
            <span className="text-xs">Patient</span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedRole(UserRole.DOCTOR)}
            className={`flex flex-col items-center justify-center p-3.5 rounded-xl border text-center transition-all cursor-pointer ${
              selectedRole === UserRole.DOCTOR
                ? 'border-primary bg-primary/5 text-primary shadow-sm font-semibold'
                : 'border-slate-200/60 dark:border-slate-800/60 hover:bg-slate-50 dark:hover:bg-slate-900/40 text-slate-600 dark:text-slate-400'
            }`}
          >
            <Stethoscope className="h-5 w-5 mb-1.5" />
            <span className="text-xs">Doctor</span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedRole(UserRole.HOSPITAL_ADMIN)}
            className={`flex flex-col items-center justify-center p-3.5 rounded-xl border text-center transition-all cursor-pointer ${
              selectedRole === UserRole.HOSPITAL_ADMIN
                ? 'border-primary bg-primary/5 text-primary shadow-sm font-semibold'
                : 'border-slate-200/60 dark:border-slate-800/60 hover:bg-slate-50 dark:hover:bg-slate-900/40 text-slate-600 dark:text-slate-400'
            }`}
          >
            <Building className="h-5 w-5 mb-1.5" />
            <span className="text-xs">Hospital Admin</span>
          </button>
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 text-xs p-3 rounded-lg border border-red-100 dark:border-red-900/40 mb-4 font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              placeholder="e.g. John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          {/* Patient Form Fields */}
          {selectedRole === UserRole.PATIENT && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5 col-span-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  placeholder="+1 (555) 012-3456"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="dob">Date of Birth</Label>
                <Input
                  id="dob"
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="gender">Gender</Label>
                <Select id="gender" value={gender} onChange={(e) => setGender(e.target.value)}>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </Select>
              </div>
              <div className="space-y-1.5 col-span-2">
                <Label htmlFor="bloodGroup">Blood Group</Label>
                <Select
                  id="bloodGroup"
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                >
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                </Select>
              </div>
            </div>
          )}

          {/* Doctor Form Fields */}
          {selectedRole === UserRole.DOCTOR && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="qualification">Qualification</Label>
                  <Input
                    id="qualification"
                    placeholder="e.g. MD, MBBS"
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="experience">Experience (Years)</Label>
                  <Input
                    id="experience"
                    type="number"
                    placeholder="e.g. 5"
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="specialization">Specialization</Label>
                  <Select
                    id="specialization"
                    value={specialization}
                    onChange={(e) => setSpecialization(e.target.value)}
                  >
                    <option value="General Medicine">General Medicine</option>
                    <option value="Cardiology">Cardiology</option>
                    <option value="Pediatrics">Pediatrics</option>
                    <option value="Orthopedics">Orthopedics</option>
                    <option value="Dermatology">Dermatology</option>
                    <option value="Neurology">Neurology</option>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="fee">Consultation Fee ($)</Label>
                  <Input
                    id="fee"
                    type="number"
                    placeholder="e.g. 100"
                    value={consultationFee}
                    onChange={(e) => setConsultationFee(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="languages">Languages Spoken (comma separated)</Label>
                <Input
                  id="languages"
                  placeholder="e.g. English, Spanish"
                  value={languages}
                  onChange={(e) => setLanguages(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="hospital">Affiliated Hospital</Label>
                {hospitals.length > 0 ? (
                  <Select
                    id="hospital"
                    value={hospitalId}
                    onChange={(e) => setHospitalId(e.target.value)}
                  >
                    {hospitals.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.name}
                      </option>
                    ))}
                  </Select>
                ) : (
                  <div className="text-xs text-amber-600 bg-amber-50 dark:bg-amber-950/20 p-3 rounded-lg border border-amber-200/50">
                    No hospitals registered yet. An Admin must register their hospital first.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Hospital Admin Form Fields */}
          {selectedRole === UserRole.HOSPITAL_ADMIN && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="hospitalName">Hospital Organization Name</Label>
                <Input
                  id="hospitalName"
                  placeholder="e.g. Mayo Clinic"
                  value={hospitalName}
                  onChange={(e) => setHospitalName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="hospitalAddress">Full Street Address</Label>
                <Input
                  id="hospitalAddress"
                  placeholder="e.g. 123 Main St, Rochester, MN"
                  value={hospitalAddress}
                  onChange={(e) => setHospitalAddress(e.target.value)}
                  required
                />
              </div>
            </div>
          )}

          <Button type="submit" className="w-full mt-4" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Setting up profile...
              </>
            ) : (
              'Save & Enter Dashboard'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
