'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { signUp, type AuthActionState } from '@/server/auth';

const initialState: AuthActionState = {};

export default function SignupForm() {
  const [state, formAction, pending] = React.useActionState(
    async (_previousState: AuthActionState, formData: FormData) => signUp(formData),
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
        {state?.success && (
          <div className="rounded-lg border border-teal-100 bg-teal-50 p-3 text-xs font-medium text-teal-700 dark:border-teal-900/40 dark:bg-teal-950/30 dark:text-teal-400">
            {state.success}
          </div>
        )}
        <div className="space-y-2">
          <Label htmlFor="email">Email Address</Label>
          <Input id="email" name="email" placeholder="name@example.com" type="email" required />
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
        <Button type="submit" className="w-full mt-2" disabled={pending}>
          {pending ? 'Creating account...' : 'Create Account'}
        </Button>
      </div>
    </form>
  );
}
