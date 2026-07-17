'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { runSymptomAnalysis } from '@/server/ai';
import { AlertTriangle, ShieldCheck, ArrowRight, Loader2, Sparkles, Building2, Stethoscope } from 'lucide-react';
import Link from 'next/link';

interface TriageData {
  triageScore: 'LOW' | 'MEDIUM' | 'HIGH';
  triageColor: 'green' | 'yellow' | 'red';
  triageReason: string;
  recommendedDepartment: string;
  specialist: string;
  severity: 'Mild' | 'Moderate' | 'Severe';
  nextSteps: string;
  disclaimer: string;
}

export default function SymptomTriage() {
  const [symptoms, setSymptoms] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState<TriageData | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symptoms.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    const res = await runSymptomAnalysis(symptoms);
    setLoading(false);

    if (res.error) {
      setError(res.error);
    } else if (res.data) {
      setResult(res.data);
    }
  };

  const getBorderColor = (color: string) => {
    if (color === 'red') return 'border-danger';
    if (color === 'yellow') return 'border-warning';
    return 'border-success';
  };

  const getBgColor = (color: string) => {
    if (color === 'red') return 'bg-secondary-light dark:bg-secondary/20';
    if (color === 'yellow') return 'bg-accent-light dark:bg-accent/20';
    return 'bg-success-light dark:bg-success/20';
  };

  const getTextColor = (color: string) => {
    if (color === 'red') return 'text-danger dark:text-white';
    if (color === 'yellow') return 'text-accent-foreground dark:text-white';
    return 'text-success dark:text-white';
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
      {/* Left Input Form */}
      <Card>
        <CardHeader>
          <CardTitle className="text-md">AI Symptom Analyzer</CardTitle>
          <CardDescription className="text-xs">
            Describe how you are feeling in detail. Our AI will analyze clinical urgency.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAnalyze} className="space-y-4">
            {error && (
              <div className="bg-secondary-light text-danger text-xs p-3 rounded-lg border border-danger">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="symptoms">Describe Symptoms</Label>
              <textarea
                id="symptoms"
                rows={5}
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder="e.g. I have had a high fever (101F), mild cough, and sore throat for the past 3 days. Also feeling fatigue."
                className="flex w-full rounded-md border border-input bg-card px-3 py-2 text-xs text-foreground placeholder:text-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200 focus:border-primary focus:outline-none resize-none font-sans"
                required
              />
            </div>

            <Button type="submit" className="w-full flex items-center justify-center gap-1.5" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing Symptoms...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Analyze Symptoms</span>
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Right Result Display */}
      <div className="space-y-4">
        {result ? (
          <Card className={`border-2 ${getBorderColor(result.triageColor)} ${getBgColor(result.triageColor)}`}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <span className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider ${
                  result.triageColor === 'red'
                    ? 'bg-secondary-light text-danger'
                    : result.triageColor === 'yellow'
                    ? 'bg-accent-light text-accent-foreground'
                    : 'bg-success-light text-success'
                }`}>
                  {result.triageScore} PRIORITY
                </span>
                <span className="text-[10px] text-slate dark:text-mist font-semibold uppercase">Severity: {result.severity}</span>
              </div>
              <CardTitle className={`text-md mt-3 ${getTextColor(result.triageColor)} flex items-center gap-1`}>
                <AlertTriangle className="h-5 w-5" />
                <span>AI Clinical Assessment</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div className="space-y-1">
                <span className="font-bold text-foreground dark:text-white">Urgency Assessment:</span>
                <p className="text-slate dark:text-mist leading-relaxed font-medium">
                  {result.triageReason}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-border">
                <div className="flex items-start gap-1.5">
                  <Building2 className="h-4.5 w-4.5 text-mist mt-0.5 shrink-0" />
                  <div>
                    <span className="text-[10px] text-slate dark:text-mist uppercase font-semibold block">Department</span>
                    <span className="font-bold text-foreground dark:text-white">{result.recommendedDepartment}</span>
                  </div>
                </div>
                <div className="flex items-start gap-1.5">
                  <Stethoscope className="h-4.5 w-4.5 text-mist mt-0.5 shrink-0" />
                  <div>
                    <span className="text-[10px] text-slate dark:text-mist uppercase font-semibold block">Specialist</span>
                    <span className="font-bold text-foreground dark:text-white">{result.specialist}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-1 pt-3 border-t border-border">
                <span className="font-bold text-foreground dark:text-white">Recommended Action:</span>
                <p className="text-slate dark:text-mist leading-relaxed">
                  {result.nextSteps}
                </p>
              </div>

              {/* Disclaimer Alert */}
              <div className="flex items-start gap-2 bg-cloud dark:bg-ink border border-border p-3 rounded-lg text-[9px] text-muted-foreground leading-relaxed mt-4">
                <ShieldCheck className="h-4.5 w-4.5 text-mist shrink-0 mt-0.5" />
                <span>{result.disclaimer}</span>
              </div>

              {/* Booking Referral Action */}
              <div className="pt-2">
                <Link href={`/dashboard/patient/book?specialization=${encodeURIComponent(result.recommendedDepartment)}`}>
                  <Button className="w-full flex items-center justify-center gap-1.5">
                    <span>Consult {result.specialist}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="h-full border-dashed border-2 border-border flex items-center justify-center p-8 bg-card text-center">
            <div className="max-w-xs space-y-2">
              <Sparkles className="h-8 w-8 text-primary/45 mx-auto animate-pulse" />
              <h3 className="text-xs font-semibold text-foreground dark:text-white">Awaiting Input</h3>
              <p className="text-[10px] text-muted-foreground leading-relaxed">
                Provide your symptoms on the left. The AI will output triage alerts here.
              </p>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
