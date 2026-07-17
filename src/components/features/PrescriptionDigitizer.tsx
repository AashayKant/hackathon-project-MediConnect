'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { digitizePrescription, saveDigitizedPrescription } from '@/server/records';
import { UploadCloud, CheckCircle2, FileImage, Plus, Trash2, Sparkles, Loader2 } from 'lucide-react';

interface PatientOption {
  id: string;
  name: string;
}

interface PrescriptionDigitizerProps {
  patients: PatientOption[];
}

interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
}

export default function PrescriptionDigitizer({ patients }: PrescriptionDigitizerProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Selected patient from query param or dropdown
  const queryPatientId = searchParams.get('patientId') || '';
  const queryAppointmentId = searchParams.get('appointmentId') || '';
  const initialPatientId = patients.some((patient) => patient.id === queryPatientId)
    ? queryPatientId
    : patients[0]?.id || '';
  const [selectedPatientId, setSelectedPatientId] = React.useState(initialPatientId);

  const [image, setImage] = React.useState<string | null>(null);
  const [imageFile, setImageFile] = React.useState<File | null>(null);
  
  const [loading, setLoading] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [success, setSuccess] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Parsed states (editable by doctor)
  const [diagnosis, setDiagnosis] = React.useState('');
  const [instructions, setInstructions] = React.useState('');
  const [doctorNotes, setDoctorNotes] = React.useState('');
  const [medications, setMedications] = React.useState<Medication[]>([]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageFile(file);

    const reader = new FileReader();
    reader.onloadend = () => {
      setImage(reader.result as string);
      setSuccess(false);
    };
    reader.readAsDataURL(file);
  };

  const handleOCR = async () => {
    if (!image) return;
    setLoading(true);
    setError(null);

    const mimeType = imageFile?.type || 'image/jpeg';
    const res = await digitizePrescription(image, mimeType);
    setLoading(false);

    if (res.data) {
      setDiagnosis(res.data.diagnosis);
      setInstructions(res.data.instructions);
      setDoctorNotes(res.data.doctorNotes);
      setMedications(res.data.medications);
    } else {
      setError('AI failed to process the image. Using default mock transcription.');
    }
  };

  const handleAddMedication = () => {
    setMedications((prev) => [...prev, { name: '', dosage: '', frequency: '', duration: '' }]);
  };

  const handleRemoveMedication = (index: number) => {
    setMedications((prev) => prev.filter((_, i) => i !== index));
  };

  const handleMedicationChange = (index: number, field: keyof Medication, value: string) => {
    setMedications((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleSave = async () => {
    if (!selectedPatientId) {
      setError('Please select a patient.');
      return;
    }
    setSaving(true);
    setError(null);

    const compiledPrescription = {
      diagnosis,
      instructions,
      doctorNotes,
      medications,
    };

    const res = await saveDigitizedPrescription({
      patientId: selectedPatientId,
      appointmentId: selectedPatientId === queryPatientId ? queryAppointmentId || undefined : undefined,
      fileName: `Prescription_${new Date().toISOString().split('T')[0]}.json`,
      prescriptionJson: compiledPrescription,
    });

    setSaving(false);
    if (res.error) {
      setError(res.error);
    } else {
      setSuccess(true);
      // Clear OCR fields
      setImage(null);
      setImageFile(null);
      setDiagnosis('');
      setInstructions('');
      setDoctorNotes('');
      setMedications([]);
      setTimeout(() => {
        router.push('/dashboard/doctor');
      }, 2000);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
      {/* Left Column: Image Upload & OCR Trigger */}
      <Card className="border-slate-200/60 dark:border-slate-800/80 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md">
        <CardHeader>
          <CardTitle className="text-md">Upload Prescription Image</CardTitle>
          <CardDescription className="text-xs">
            Upload a handwritten script photograph. The AI will convert it.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="select-patient">Select Patient Profile</Label>
            <select
              id="select-patient"
              value={selectedPatientId}
              onChange={(e) => setSelectedPatientId(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
            >
              <option value="" disabled>-- Select Patient --</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Upload Zone */}
          <div className="border-2 border-dashed border-slate-350 dark:border-slate-800 rounded-xl p-6 text-center cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900/20 transition-all relative">
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
            {image ? (
              <div className="space-y-2 flex flex-col items-center">
                <FileImage className="h-10 w-10 text-primary" />
                <span className="text-xs font-semibold text-slate-850 dark:text-slate-200">
                  {imageFile?.name || 'prescription_scan.jpg'}
                </span>
                <span className="text-[9px] text-muted-foreground">Click or drag to change image</span>
              </div>
            ) : (
              <div className="space-y-2 flex flex-col items-center">
                <UploadCloud className="h-10 w-10 text-slate-400" />
                <span className="text-xs font-semibold text-slate-850 dark:text-slate-200">
                  Drag and drop prescription photo
                </span>
                <span className="text-[10px] text-slate-450">Supports JPG, PNG</span>
              </div>
            )}
          </div>

          {image && (
            <Button
              onClick={handleOCR}
              className="w-full flex items-center justify-center gap-1.5 bg-primary"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Running AI OCR Transcription...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Transcribe Script</span>
                </>
              )}
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Right Column: Parsed results */}
      <div>
        {diagnosis || medications.length > 0 ? (
          <Card className="border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-950">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-500">
                  Parsed Prescription Details
                </CardTitle>
                <span className="text-[9px] bg-teal-100 text-teal-750 px-2 py-0.5 rounded-full font-bold uppercase flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" /> Transcribed
                </span>
              </div>
              <CardDescription className="text-xs">
                Review and edit AI-transcribed values before saving.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {error && (
                <div className="bg-red-50 dark:bg-red-950/30 text-red-650 text-xs p-3 rounded-lg border border-red-150">
                  {error}
                </div>
              )}

              {success && (
                <div className="bg-teal-50 dark:bg-teal-950/30 text-teal-650 text-xs p-3 rounded-lg border border-teal-150 font-bold flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-teal-600" />
                  <span>Digital Prescription saved to Patient Locker!</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1.5">
                  <Label htmlFor="diag">Diagnosis</Label>
                  <Input id="diag" value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="inst">Administration Instructions</Label>
                  <Input id="inst" value={instructions} onChange={(e) => setInstructions(e.target.value)} required />
                </div>
                <div className="space-y-1.5 md:col-span-2">
                  <Label htmlFor="notes">Doctor Warnings / Notes</Label>
                  <Input id="notes" value={doctorNotes} onChange={(e) => setDoctorNotes(e.target.value)} />
                </div>
              </div>

              {/* Medications Table */}
              <div className="border-t border-slate-100 dark:border-slate-850 pt-4 space-y-3">
                <div className="flex justify-between items-center">
                  <Label className="text-xs font-bold text-slate-850 dark:text-slate-100">Medications List</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddMedication}
                    className="h-7 px-2 text-[10px] flex items-center gap-1 border-slate-200"
                  >
                    <Plus className="h-3 w-3" /> Add Drug
                  </Button>
                </div>

                <div className="overflow-x-auto w-full">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-150 dark:border-slate-800 text-slate-450 font-bold uppercase tracking-wider">
                        <th className="py-2 pr-2">Drug Name</th>
                        <th className="py-2 pr-2">Dosage</th>
                        <th className="py-2 pr-2">Frequency</th>
                        <th className="py-2 pr-2">Duration</th>
                        <th className="py-2"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {medications.map((med, index) => (
                        <tr key={index} className="border-b border-slate-100 dark:border-slate-850/50">
                          <td className="py-2 pr-2">
                            <Input
                              value={med.name}
                              onChange={(e) => handleMedicationChange(index, 'name', e.target.value)}
                              className="h-8 text-xs py-1"
                              required
                            />
                          </td>
                          <td className="py-2 pr-2">
                            <Input
                              value={med.dosage}
                              onChange={(e) => handleMedicationChange(index, 'dosage', e.target.value)}
                              className="h-8 text-xs py-1"
                              required
                            />
                          </td>
                          <td className="py-2 pr-2">
                            <Input
                              value={med.frequency}
                              onChange={(e) => handleMedicationChange(index, 'frequency', e.target.value)}
                              className="h-8 text-xs py-1"
                              required
                            />
                          </td>
                          <td className="py-2 pr-2">
                            <Input
                              value={med.duration}
                              onChange={(e) => handleMedicationChange(index, 'duration', e.target.value)}
                              className="h-8 text-xs py-1"
                              required
                            />
                          </td>
                          <td className="py-2">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => handleRemoveMedication(index)}
                              className="h-7 w-7 text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <Button
                onClick={handleSave}
                disabled={saving || medications.length === 0}
                className="w-full mt-4"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-1.5" /> Saving Script...
                  </>
                ) : (
                  'Commit Digital Prescription'
                )}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card className="h-full border-dashed border-2 border-slate-200 dark:border-slate-850 flex items-center justify-center p-8 bg-slate-50/20 text-center">
            <div className="max-w-xs space-y-2">
              <Sparkles className="h-8 w-8 text-primary/45 mx-auto animate-pulse" />
              <h3 className="text-xs font-semibold text-slate-650 dark:text-slate-450">Prescription OCR Panel</h3>
              <p className="text-[10px] text-muted-foreground leading-relaxed">
                Upload a handwritten script file on the left and click **Transcribe Script** to see digitized drug slots here.
              </p>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
