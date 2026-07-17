import Link from 'next/link';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { signUp } from '@/server/auth';
import { Shield } from 'lucide-react';

export default function SignupPage() {
  async function handleSignUp(formData: FormData) {
    'use server';
    await signUp(formData);
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-primary-dark px-4 py-12">
      <div className="w-full max-w-md flex flex-col gap-6">
        <div className="text-center flex flex-col items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-accent-foreground shadow-md shadow-accent/20">
            <Shield className="h-5 w-5" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white">
            MediConnect <span className="text-accent font-semibold">AI</span>
          </h1>
          <p className="text-xs text-mist max-w-xs">
            Join the central AI-powered digital healthcare hub.
          </p>
        </div>

        <Card>
          <CardHeader className="space-y-1 text-center">
            <CardTitle className="text-xl">Create your account</CardTitle>
            <CardDescription className="text-xs">
              Enter your email and choose a password to get started.
            </CardDescription>
          </CardHeader>
          <form action={handleSignUp}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  name="email"
                  placeholder="name@example.com"
                  type="email"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="At least 6 characters"
                  required
                />
              </div>
              <Button type="submit" className="w-full mt-2">
                Create Account
              </Button>
            </CardContent>
          </form>
          <CardFooter className="flex flex-col gap-4 text-center">
            <p className="text-xs text-muted-foreground">
              Already have an account?{' '}
              <Link href="/auth/login" className="text-primary font-medium hover:underline">
                Sign in
              </Link>
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
