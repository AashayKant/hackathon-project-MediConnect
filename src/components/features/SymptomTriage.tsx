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
    if (color === 'red') return 'border-red-500 dark:border-red-500/80';
    if (color === 'yellow') return 'border-amber-500 dark:border-amber-500/80';
    return 'border-emerald-500 dark:border-emerald-500/80';
  };

  const getBgColor = (color: string) => {
    if (color === 'red') return 'bg-red-500/10 dark:bg-red-500/5';
    if (color === 'yellow') return 'bg-amber-500/10 dark:bg-amber-500/5';
    return 'bg-emerald-500/10 dark:bg-emerald-500/5';
  };

  const getTextColor = (color: string) => {
    if (color === 'red') return 'text-red-700 dark:text-red-400';
    if (color === 'yellow') return 'text-amber-700 dark:text-amber-400';
    return 'text-emerald-700 dark:text-emerald-400';
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
      {/* Left Input Form */}
      <Card className="border-slate-200/60 dark:border-slate-800/80 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md">
        <CardHeader>
          <CardTitle className="text-md">AI Symptom Analyzer</CardTitle>
          <CardDescription className="text-xs">
            Describe how you are feeling in detail. Our AI will analyze clinical urgency.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAnalyze} className="space-y-4">
            {error && (
              <div className="bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 text-xs p-3 rounded-lg border border-red-100 dark:border-red-900/40">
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
                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200 focus:border-primary focus:outline-none resize-none font-sans"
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
                    ? 'bg-red-100 dark:bg-red-950/40 text-red-750'
                    : result.triageColor === 'yellow'
                    ? 'bg-amber-100 dark:bg-amber-950/40 text-amber-700'
                    : 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-750'
                }`}>
                  {result.triageScore} PRIORITY
                </span>
                <span className="text-[10px] text-slate-500 font-semibold uppercase">Severity: {result.severity}</span>
              </div>
              <CardTitle className={`text-md mt-3 ${getTextColor(result.triageColor)} flex items-center gap-1`}>
                <AlertTriangle className="h-5 w-5" />
                <span>AI Clinical Assessment</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div className="space-y-1">
                <span className="font-bold text-slate-800 dark:text-slate-200">Urgency Assessment:</span>
                <p className="text-slate-650 dark:text-slate-350 leading-relaxed font-medium">
                  {result.triageReason}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-200/50 dark:border-slate-800/40">
                <div className="flex items-start gap-1.5">
                  <Building2 className="h-4.5 w-4.5 text-slate-400 mt-0.5 shrink-0" />
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-semibold block">Department</span>
                    <span className="font-bold text-slate-750 dark:text-slate-250">{result.recommendedDepartment}</span>
                  </div>
                </div>
                <div className="flex items-start gap-1.5">
                  <Stethoscope className="h-4.5 w-4.5 text-slate-400 mt-0.5 shrink-0" />
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-semibold block">Specialist</span>
                    <span className="font-bold text-slate-750 dark:text-slate-250">{result.specialist}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-1 pt-3 border-t border-slate-200/50 dark:border-slate-800/40">
                <span className="font-bold text-slate-800 dark:text-slate-200">Recommended Action:</span>
                <p className="text-slate-650 dark:text-slate-350 leading-relaxed">
                  {result.nextSteps}
                </p>
              </div>

              {/* Disclaimer Alert */}
              <div className="flex items-start gap-2 bg-slate-50 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 p-3 rounded-lg text-[9px] text-muted-foreground leading-relaxed mt-4">
                <ShieldCheck className="h-4.5 w-4.5 text-slate-400 shrink-0 mt-0.5" />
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
          <Card className="h-full border-dashed border-2 border-slate-200/60 flex items-center justify-center p-8 bg-slate-50/20 text-center">
            <div className="max-w-xs space-y-2">
              <Sparkles className="h-8 w-8 text-primary/45 mx-auto animate-pulse" />
              <h3 className="text-xs font-semibold text-slate-600 dark:text-slate-450">Awaiting Input</h3>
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
