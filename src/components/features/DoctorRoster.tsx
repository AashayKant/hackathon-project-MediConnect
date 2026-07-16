'use client';

import * as React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Dialog } from '@/components/ui/dialog';
import { createDoctor, deleteDoctor } from '@/server/hospital';
import { User, Plus, Trash2, ShieldAlert, Languages, Award, CircleDollarSign, Loader2 } from 'lucide-react';

interface DoctorData {
  id: string;
  name: string;
  qualification: string;
  experience: number;
  specialization: string;
  consultationFee: number;
  languages: string[];
  averageRating: number;
  user: {
    email: string;
  };
}

interface DoctorRosterProps {
  doctors: DoctorData[];
  departments: string[];
}

export default function DoctorRoster({ doctors, departments }: DoctorRosterProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  // Form fields
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [qualification, setQualification] = React.useState('');
  const [experience, setExperience] = React.useState('');
  const [specialization, setSpecialization] = React.useState(departments[0] || 'General Medicine');
  const [consultationFee, setConsultationFee] = React.useState('');
  const [languages, setLanguages] = React.useState('');

  const handleAddDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await createDoctor({
      email,
      name,
      qualification,
      experience: Number(experience),
      specialization,
      consultationFee: Number(consultationFee),
      languages: languages.split(',').map((l) => l.trim()).filter(Boolean),
    });

    setLoading(false);
    if (res.error) {
      setError(res.error);
    } else {
      // Reset form & close modal
      setName('');
      setEmail('');
      setQualification('');
      setExperience('');
      setLanguages('');
      setIsOpen(false);
    }
  };

  const handleDeleteDoctor = async (id: string) => {
    if (!confirm('Are you sure you want to remove this doctor? Their account and schedule will be deleted.')) return;
    setDeletingId(id);
    const res = await deleteDoctor(id);
    setDeletingId(null);
    if (res.error) {
      alert(res.error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 font-sans">Active Doctor Roster</h2>
          <p className="text-xs text-muted-foreground mt-0.5">List and manage clinical staff and consult schedules.</p>
        </div>
        <Button onClick={() => setIsOpen(true)} className="flex items-center gap-1">
          <Plus className="h-4 w-4" />
          <span>Register Doctor</span>
        </Button>
      </div>

      {doctors.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {doctors.map((doc) => (
            <Card key={doc.id} className="relative overflow-hidden group">
              <CardContent className="p-5 flex flex-col h-full">
                {/* Header Card */}
                <div className="flex items-start justify-between gap-2 border-b border-slate-100 dark:border-slate-850 pb-3 mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400">
                      <User className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-850 dark:text-slate-50">{doc.name}</h3>
                      <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">{doc.specialization}</p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteDoctor(doc.id)}
                    disabled={deletingId === doc.id}
                    className="h-8 w-8 text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-full"
                  >
                    {deletingId === doc.id ? (
                      <Loader2 className="h-4 w-4 animate-spin text-rose-500" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </Button>
                </div>

                {/* Details list */}
                <div className="space-y-2 flex-1 text-xs text-slate-600 dark:text-slate-400">
                  <div className="flex items-center gap-2">
                    <Award className="h-3.5 w-3.5 text-slate-400" />
                    <span>{doc.qualification} • <strong>{doc.experience} yrs exp</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Languages className="h-3.5 w-3.5 text-slate-400" />
                    <div className="flex flex-wrap gap-1">
                      {doc.languages.map((l) => (
                        <span key={l} className="text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-500 px-1.5 py-0.2 rounded-md">
                          {l}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <CircleDollarSign className="h-3.5 w-3.5 text-slate-400" />
                    <span>Fee: <strong className="text-slate-800 dark:text-slate-200">${doc.consultationFee}</strong></span>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-2 select-all">
                    Email: <span className="font-mono">{doc.user.email}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-8 text-center bg-slate-50/50 border-dashed border-2 border-slate-250">
          <div className="flex flex-col items-center justify-center max-w-sm mx-auto">
            <ShieldAlert className="h-8 w-8 text-slate-450 mb-3" />
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Roster is empty</h3>
            <p className="text-xs text-muted-foreground mt-1">Register new doctors below to enable patients to book appointments at your facility.</p>
            <Button onClick={() => setIsOpen(true)} className="mt-4" size="sm">
              <Plus className="h-4 w-4 mr-1.5" />
              <span>Add Your First Doctor</span>
            </Button>
          </div>
        </Card>
      )}

      {/* Register Doctor Dialog */}
      <Dialog isOpen={isOpen} onClose={() => setIsOpen(false)} title="Register Roster Doctor" description="Create a login account and profile for a new clinical staff member.">
        {error && (
          <div className="bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 text-xs p-3 rounded-lg border border-red-100 dark:border-red-900/40 mb-4 font-medium">
            {error}
          </div>
        )}
        <form onSubmit={handleAddDoctor} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5 col-span-2">
              <Label htmlFor="doc-name">Doctor Name</Label>
              <Input id="doc-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Dr. Arthur Pendelton" required />
            </div>
            <div className="space-y-1.5 col-span-2">
              <Label htmlFor="doc-email">Email Address (Login ID)</Label>
              <Input id="doc-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="e.g. arthur.p@mediconnect.ai" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="doc-qual">Qualification</Label>
              <Input id="doc-qual" value={qualification} onChange={(e) => setQualification(e.target.value)} placeholder="e.g. MD, PhD" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="doc-exp">Experience (Years)</Label>
              <Input id="doc-exp" type="number" value={experience} onChange={(e) => setExperience(e.target.value)} placeholder="e.g. 10" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="doc-spec">Specialization</Label>
              <Select id="doc-spec" value={specialization} onChange={(e) => setSpecialization(e.target.value)}>
                {departments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="doc-fee">Consultation Fee ($)</Label>
              <Input id="doc-fee" type="number" value={consultationFee} onChange={(e) => setConsultationFee(e.target.value)} placeholder="e.g. 120" required />
            </div>
            <div className="space-y-1.5 col-span-2">
              <Label htmlFor="doc-lang">Languages (comma separated)</Label>
              <Input id="doc-lang" value={languages} onChange={(e) => setLanguages(e.target.value)} placeholder="e.g. English, French, Japanese" required />
            </div>
          </div>
          <Button type="submit" className="w-full mt-4" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Registering...
              </>
            ) : (
              'Create Doctor Profile'
            )}
          </Button>
        </form>
      </Dialog>
    </div>
  );
}
