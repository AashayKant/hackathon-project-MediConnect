'use client';

import * as React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { signIn, type AuthActionState } from '@/server/auth';

const initialState: AuthActionState = {};

export default function LoginForm() {
  const [state, formAction, pending] = React.useActionState(
    async (_previousState: AuthActionState, formData: FormData) => signIn(formData),
    initialState
  );

  return (
    <form action={formAction}>
      <div className="space-y-4 px-6 pb-6">
        {state?.error && (
          <div className="rounded-lg border border-red-100 bg-red-50 p-3 text-xs font-medium text-red-600 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-400">
            {state.error}
          </div>
        )}
        <div className="space-y-2">
          <Label htmlFor="email">Email Address</Label>
          <Input
            id="email"
            name="email"
            placeholder="name@example.com"
            type="email"
            required
            className="pl-3"
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link href="/auth/forgot-password" className="text-xs text-primary hover:underline">
              Forgot password?
            </Link>
          </div>
          <Input id="password" name="password" type="password" required />
        </div>
        <Button type="submit" className="w-full mt-2" disabled={pending}>
          {pending ? 'Signing in...' : 'Sign In'}
        </Button>
      </div>
    </form>
  );
}
