'use server';

import Link from 'next/link';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { signIn } from '@/server/auth';
import { Shield, Sparkles, User, KeyRound, Building } from 'lucide-react';

export default async function LoginPage() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-radial from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 px-4 py-12 relative overflow-hidden">
      {/* Dynamic Background Blurs */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-80 h-80 rounded-full bg-secondary/10 blur-3xl pointer-events-none" />

      <div className="w-full max-w-md z-10 flex flex-col gap-6">
        <div className="text-center flex flex-col items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md shadow-primary/20">
            <Shield className="h-5 w-5" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100">
            MediConnect <span className="text-primary font-semibold">AI</span>
          </h1>
          <p className="text-xs text-muted-foreground max-w-xs">
            The central AI-powered digital healthcare hub.
          </p>
        </div>

        <Card className="border-slate-200/60 dark:border-slate-800/80 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md">
          <CardHeader className="space-y-1 text-center">
            <CardTitle className="text-xl">Welcome Back</CardTitle>
            <CardDescription className="text-xs">
              Enter your email and password to log in.
            </CardDescription>
          </CardHeader>
          <form action={signIn as any}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <div className="relative">
                  <Input
                    id="email"
                    name="email"
                    placeholder="name@example.com"
                    type="email"
                    required
                    className="pl-3"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Link
                    href="/auth/forgot-password"
                    className="text-xs text-primary hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  required
                />
              </div>
              <Button type="submit" className="w-full mt-2">
                Sign In
              </Button>
            </CardContent>
          </form>
          <CardFooter className="flex flex-col gap-4 text-center">
            <p className="text-xs text-muted-foreground">
              Don&apos;t have an account?{' '}
              <Link href="/auth/signup" className="text-primary font-medium hover:underline">
                Sign up
              </Link>
            </p>

            {/* Hackathon Quick Access Demo */}
            <div className="w-full border-t border-slate-100 dark:border-slate-800/60 pt-4 mt-2">
              <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-500 mb-3 bg-slate-50 dark:bg-slate-900/60 py-1.5 rounded-lg border border-slate-100 dark:border-slate-800/20">
                <Sparkles className="h-3 w-3 text-secondary animate-pulse" />
                <span>Hackathon Demo Quick Credentials</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="flex flex-col gap-1 items-center p-2 rounded-lg bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800/20">
                  <User className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300">Patient</span>
                  <span className="text-[8px] text-muted-foreground select-all">patient@mediconnect.ai</span>
                </div>
                <div className="flex flex-col gap-1 items-center p-2 rounded-lg bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800/20">
                  <Building className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                  <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300">Admin</span>
                  <span className="text-[8px] text-muted-foreground select-all">admin@mediconnect.ai</span>
                </div>
                <div className="flex flex-col gap-1 items-center p-2 rounded-lg bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800/20">
                  <KeyRound className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" />
                  <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300">Doctor</span>
                  <span className="text-[8px] text-muted-foreground select-all">dr.smith@mediconnect.ai</span>
                </div>
              </div>
              <p className="text-[9px] text-muted-foreground mt-2 italic">
                Demo password is: <span className="font-mono font-bold select-all">password</span>
              </p>
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
