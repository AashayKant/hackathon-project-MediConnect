'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { uploadMedicalFile, deleteMedicalRecord } from '@/server/records';
import { FileText, Upload, Trash2, Calendar, HardDrive, Pill, Loader2 } from 'lucide-react';
import { RecordType } from '@prisma/client';

interface MedicalRecordData {
  id: string;
  recordType: RecordType;
  fileUrl: string | null;
  fileName: string;
  digitizedText: string | null;
  createdAt: Date;
}

interface HealthLockerProps {
  records: MedicalRecordData[];
}

interface DigitizedMedication {
  name?: string;
  dosage?: string;
  frequency?: string;
  duration?: string;
}

interface DigitizedPrescription {
  diagnosis?: string;
  instructions?: string;
  doctorNotes?: string;
  medications?: DigitizedMedication[];
}

export default function HealthLocker({ records }: HealthLockerProps) {
  const [activeTab, setActiveTab] = React.useState<RecordType>(RecordType.PRESCRIPTION);
  
  const [fileName, setFileName] = React.useState('');
  const [recordType, setRecordType] = React.useState<RecordType>(RecordType.REPORT);
  const [fileUrl, setFileUrl] = React.useState(''); // Mock URL input since Supabase storage configuration requires a live key
  const [digitizedText, setDigitizedText] = React.useState('');

  const [loading, setLoading] = React.useState(false);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const [message, setMessage] = React.useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Expanded prescription details tracking
  const [expandedPrescriptionId, setExpandedPrescriptionId] = React.useState<string | null>(null);

  const filteredRecords = React.useMemo(() => {
    return records.filter((r) => r.recordType === activeTab);
  }, [records, activeTab]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileName.trim()) return;

    setLoading(true);
    setMessage(null);

    const res = await uploadMedicalFile({
      fileName,
      recordType,
      fileUrl: fileUrl || 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=600&auto=format&fit=crop&q=60',
      digitizedText: digitizedText.trim() ? digitizedText : undefined,
    });

    setLoading(false);
    if (res.error) {
      setMessage({ type: 'error', text: res.error });
    } else {
      setMessage({ type: 'success', text: 'Document registered successfully in your locker!' });
      setFileName('');
      setFileUrl('');
      setDigitizedText('');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to remove this medical document?')) return;
    setDeletingId(id);
    const res = await deleteMedicalRecord(id);
    setDeletingId(null);
    if (res.error) {
      alert(res.error);
    }
  };

  // Helper to parse digitized JSON text from Doctor OCR
  const renderDigitizedPrescription = (jsonStr: string) => {
    try {
      const data = JSON.parse(jsonStr) as DigitizedPrescription;
      return (
        <div className="mt-3 p-4 bg-cloud dark:bg-ink border border-border rounded-lg text-xs space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="grid grid-cols-2 gap-2 border-b border-border pb-2">
            <div>
              <span className="text-[10px] text-slate dark:text-mist uppercase font-bold">Diagnosis</span>
              <p className="font-bold text-foreground dark:text-white">{data.diagnosis || 'General'}</p>
            </div>
            <div>
              <span className="text-[10px] text-slate dark:text-mist uppercase font-bold">Instructions</span>
              <p className="text-slate dark:text-mist">{data.instructions || 'N/A'}</p>
            </div>
          </div>
          <div>
            <span className="text-[10px] text-slate dark:text-mist uppercase font-bold block mb-1">Medications</span>
            <div className="space-y-1.5">
              {data.medications?.map((med, idx) => (
                <div key={idx} className="flex justify-between items-center bg-card p-2 rounded-md border border-border">
                  <div className="flex items-center gap-1.5">
                    <Pill className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span className="font-semibold text-foreground dark:text-white">{med.name}</span>
                  </div>
                  <span className="text-[10px] text-slate dark:text-mist">
                    {med.dosage} - {med.frequency} - {med.duration}
                  </span>
                </div>
              ))}
            </div>
          </div>
          {data.doctorNotes && (
            <div className="border-t border-border pt-2 text-[10px] text-muted-foreground italic">
              Warnings: {data.doctorNotes}
            </div>
          )}
        </div>
      );
    } catch {
      return <p className="text-xs text-rose-500 mt-2">Failed to parse prescription data.</p>;
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
      {/* Left Column: Register New Document Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-md">Register Document</CardTitle>
          <CardDescription className="text-xs">
            Add medical files, receipts, or test reports to your digital locker.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {message && (
            <div
              className={`text-xs p-3 rounded-lg border mb-4 font-medium ${
                message.type === 'success'
                  ? 'bg-success-light text-success border-success'
                  : 'bg-secondary-light text-danger border-danger'
              }`}
            >
              {message.text}
            </div>
          )}

          <form onSubmit={handleUpload} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="doc-name">Document Label Name</Label>
              <Input
                id="doc-name"
                placeholder="e.g. Chest X-Ray, Blood Test July"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="doc-type">File Category</Label>
                <Select
                  id="doc-type"
                  value={recordType}
                  onChange={(e) => setRecordType(e.target.value as RecordType)}
                >
                  <option value={RecordType.REPORT}>Report / Scan</option>
                  <option value={RecordType.PRESCRIPTION}>Prescription</option>
                  <option value={RecordType.BILL}>Receipt / Bill</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="doc-url">File Link (optional)</Label>
                <Input
                  id="doc-url"
                  placeholder="https://..."
                  value={fileUrl}
                  onChange={(e) => setFileUrl(e.target.value)}
                />
              </div>
            </div>

            {recordType === RecordType.PRESCRIPTION && (
              <div className="space-y-1.5">
                <Label htmlFor="doc-text">Raw Text Details (optional)</Label>
                <textarea
                  id="doc-text"
                  rows={3}
                  placeholder="Write instructions or copy OCR findings here..."
                  value={digitizedText}
                  onChange={(e) => setDigitizedText(e.target.value)}
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200 focus:border-primary resize-none font-sans"
                />
              </div>
            )}

            <Button type="submit" className="w-full flex items-center justify-center gap-1.5" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Registering File...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  <span>Register Document</span>
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Right Column: Files Grid tabs list */}
      <div className="lg:col-span-2 space-y-4">
        {/* Navigation Tabs */}
        <div className="flex h-10 items-center bg-primary-light dark:bg-ink p-1 rounded-lg text-slate dark:text-mist w-fit">
          <button
            onClick={() => {
              setActiveTab(RecordType.PRESCRIPTION);
              setExpandedPrescriptionId(null);
            }}
            className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
              activeTab === RecordType.PRESCRIPTION
                ? 'bg-white dark:bg-primary text-foreground dark:text-white shadow-xs'
                : 'hover:text-primary dark:hover:text-white'
            }`}
          >
            Prescriptions
          </button>
          <button
            onClick={() => {
              setActiveTab(RecordType.REPORT);
              setExpandedPrescriptionId(null);
            }}
            className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
              activeTab === RecordType.REPORT
                ? 'bg-white dark:bg-primary text-foreground dark:text-white shadow-xs'
                : 'hover:text-primary dark:hover:text-white'
            }`}
          >
            Reports & Scans
          </button>
          <button
            onClick={() => {
              setActiveTab(RecordType.BILL);
              setExpandedPrescriptionId(null);
            }}
            className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
              activeTab === RecordType.BILL
                ? 'bg-white dark:bg-primary text-foreground dark:text-white shadow-xs'
                : 'hover:text-primary dark:hover:text-white'
            }`}
          >
            Bills & Receipts
          </button>
        </div>

        {/* Files Roster */}
        {filteredRecords.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredRecords.map((rec) => {
              const isExpanded = expandedPrescriptionId === rec.id;
              const hasDigitizedData = !!rec.digitizedText;

              return (
                <Card key={rec.id} className="relative overflow-hidden group">
                  <CardContent className="p-4 flex flex-col justify-between h-full">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-light text-primary dark:bg-primary dark:text-white">
                            <FileText className="h-4.5 w-4.5" />
                          </div>
                          <div>
                            <h3 className="text-xs font-bold text-foreground dark:text-white line-clamp-1 max-w-[140px]">
                              {rec.fileName}
                            </h3>
                            <div className="flex items-center gap-1.5 text-[9px] text-muted-foreground mt-0.5 font-medium">
                              <Calendar className="h-3 w-3" />
                              <span>{new Date(rec.createdAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>

                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(rec.id)}
                          disabled={deletingId === rec.id}
                          className="h-8 w-8 text-danger hover:bg-secondary-light rounded-full shrink-0"
                        >
                          {deletingId === rec.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                        </Button>
                      </div>

                      {hasDigitizedData && rec.recordType === RecordType.PRESCRIPTION && (
                        <div className="pt-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setExpandedPrescriptionId(isExpanded ? null : rec.id)}
                            className="w-full h-7 text-[10px] flex items-center justify-center gap-1 border-primary bg-primary-light text-primary hover:bg-primary-light font-bold"
                          >
                            <span>{isExpanded ? 'Hide Digital Info' : 'Show Digital Prescription'}</span>
                          </Button>

                          {isExpanded && renderDigitizedPrescription(rec.digitizedText!)}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="p-12 text-center bg-card border-dashed border-2 border-border flex flex-col items-center justify-center max-w-md mx-auto">
            <HardDrive className="h-10 w-10 text-mist mb-3" />
            <h3 className="text-sm font-semibold text-foreground dark:text-white">Locker is Empty</h3>
            <p className="text-xs text-muted-foreground mt-1.5 max-w-xs leading-relaxed">
              No files registered in this category. Register document on the left to secure it in your profile locker.
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
