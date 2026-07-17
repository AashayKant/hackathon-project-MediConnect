'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { requestPasswordReset, type AuthActionState } from '@/server/auth';

const initialState: AuthActionState = {};

export default function ForgotPasswordForm() {
  const [state, formAction, pending] = React.useActionState(
    async (_previousState: AuthActionState, formData: FormData) => requestPasswordReset(formData),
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
        <Button type="submit" className="w-full mt-2" disabled={pending}>
          {pending ? 'Sending reset link...' : 'Send Reset Link'}
        </Button>
      </div>
    </form>
  );
}
