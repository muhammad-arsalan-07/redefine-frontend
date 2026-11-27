'use client';

import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Eye, EyeOff, KeyRound } from 'lucide-react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useInstituteSession } from '@/hooks/useInstituteSession';
import { changePassword } from '@/lib/api/institute';
import { ApiError } from '@/lib/api/errors';
import {
  instituteChangePasswordSchema,
  type InstituteChangePasswordFormValues,
} from '@/lib/validation/schemas';

export default function InstituteAccountPage() {
  const { institute, mutate } = useInstituteSession();
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<InstituteChangePasswordFormValues>({
    resolver: zodResolver(instituteChangePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const newPasswordValue = useWatch({ control, name: 'newPassword' }) || '';
  const hasMinLength = newPasswordValue.length >= 8;

  const onSubmit = async (values: InstituteChangePasswordFormValues) => {
    setSuccessMessage(null);
    setErrorMessage(null);

    try {
      await changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      await mutate();
      setSuccessMessage('Password changed successfully. Your session has been updated.');
      reset();
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message || 'Unable to change your password. Please try again.');
      } else {
        setErrorMessage('Unable to reach the server. Please check your connection.');
      }
    }
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
          Account Settings
        </h1>
        <p className="mt-1 text-sm text-muted">Manage your institute password.</p>
      </div>

      {institute ? (
        <Card className="p-6">
          <h2 className="font-heading text-lg font-bold text-navy-900">
            {institute.companyName}
          </h2>
          <p className="text-sm text-muted">{institute.email}</p>
        </Card>
      ) : null}

      {institute?.mustChangePassword ? (
        <Alert variant="warn" title="Password change required">
          You must change your password before continuing.
        </Alert>
      ) : null}

      <Card className="p-6 sm:p-8">
        <div className="flex items-center gap-3 border-b border-line pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-500/10 text-navy-900">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-heading text-lg font-bold text-navy-900">Change Password</h2>
            <p className="text-xs text-muted">
              Use a new password of at least 8 characters. Your session will be refreshed.
            </p>
          </div>
        </div>

        {successMessage ? (
          <div className="mt-6">
            <Alert variant="success" title="Success">
              {successMessage}
            </Alert>
          </div>
        ) : null}

        {errorMessage ? (
          <div className="mt-6">
            <Alert variant="danger" title="Update Failed">
              {errorMessage}
            </Alert>
          </div>
        ) : null}

        <div className="mt-6 rounded-xl border border-line bg-surface p-4 text-xs text-ink">
          <p className="mb-2 font-semibold text-navy-900">Password requirements:</p>
          <ul className="space-y-1.5">
            <li className="flex items-center gap-2">
              <CheckCircle2
                className={`h-3.5 w-3.5 ${hasMinLength ? 'text-success' : 'text-muted/40'}`}
                aria-hidden="true"
              />
              <span className={hasMinLength ? 'font-medium text-navy-900' : 'text-muted'}>
                At least 8 characters (maximum 128)
              </span>
            </li>
            <li className="text-muted">Must differ from your current password</li>
          </ul>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5" noValidate>
          <div className="relative">
            <Input
              label="Current Password"
              type={showCurrentPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter current password"
              error={errors.currentPassword?.message}
              {...register('currentPassword')}
            />
            <button
              type="button"
              onClick={() => setShowCurrentPassword((previous) => !previous)}
              className="absolute right-3.5 top-[38px] text-muted hover:text-navy-900 focus:outline-none"
              aria-label={showCurrentPassword ? 'Hide current password' : 'Show current password'}
            >
              {showCurrentPassword ? (
                <EyeOff className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Eye className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="relative">
            <Input
              label="New Password"
              type={showNewPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Enter new password"
              error={errors.newPassword?.message}
              {...register('newPassword')}
            />
            <button
              type="button"
              onClick={() => setShowNewPassword((previous) => !previous)}
              className="absolute right-3.5 top-[38px] text-muted hover:text-navy-900 focus:outline-none"
              aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
            >
              {showNewPassword ? (
                <EyeOff className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Eye className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="relative">
            <Input
              label="Confirm New Password"
              type={showConfirmPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Confirm new password"
              error={errors.confirmPassword?.message}
              {...register('confirmPassword')}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((previous) => !previous)}
              className="absolute right-3.5 top-[38px] text-muted hover:text-navy-900 focus:outline-none"
              aria-label={
                showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
              }
            >
              {showConfirmPassword ? (
                <EyeOff className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Eye className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={isSubmitting}
              className="w-full sm:w-auto"
            >
              {isSubmitting ? 'Updating Password...' : 'Update Password'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
