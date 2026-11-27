'use client';

import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Eye, EyeOff, KeyRound, ShieldAlert, UserCheck } from 'lucide-react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useAdminSession } from '@/hooks/useAdminSession';
import { changePassword } from '@/lib/api/admin';
import { ApiError } from '@/lib/api/errors';
import {
  changePasswordSchema,
  type ChangePasswordFormValues,
} from '@/lib/validation/schemas';
import { formatDate } from '@/lib/utils';

export default function AdminAccountPage() {
  const { admin } = useAdminSession();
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
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const newPasswordValue = useWatch({ control, name: 'newPassword' }) || '';

  // Real-time policy checklist
  const hasMinLength = newPasswordValue.length >= 12;
  const hasLower = /[a-z]/.test(newPasswordValue);
  const hasUpper = /[A-Z]/.test(newPasswordValue);
  const hasDigit = /\d/.test(newPasswordValue);
  const hasSymbol = /[^A-Za-z0-9\s]/.test(newPasswordValue);
  const characterClassCount = [hasLower, hasUpper, hasDigit, hasSymbol].filter(Boolean).length;
  const hasComplexity = characterClassCount >= 3;

  const onSubmit = async (values: ChangePasswordFormValues) => {
    setSuccessMessage(null);
    setErrorMessage(null);

    try {
      await changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });

      setSuccessMessage('Password changed successfully. Your session has been updated.');
      reset();
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 400) {
          setErrorMessage(err.message || 'Current password is incorrect or new password was rejected.');
        } else if (err.status === 429) {
          setErrorMessage('Too many attempts. Please try again later.');
        } else {
          setErrorMessage(err.message || 'Failed to update password. Please verify the requirements.');
        }
      } else {
        setErrorMessage('Unable to reach the server. Please check your connection.');
      }
    }
  };

  return (
    <div className="space-y-8 max-w-3xl">
      {/* Page Title */}
      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
          Account Settings
        </h1>
        <p className="mt-1 text-sm text-muted">
          Manage your administrative profile and security credentials.
        </p>
      </div>

      {/* Admin Profile Overview */}
      {admin ? (
        <Card className="p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-900 text-gold-400 font-bold text-base shadow-sm">
              <UserCheck className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-heading text-lg font-bold text-navy-900">{admin.name}</h2>
              <p className="text-sm text-muted">{admin.email}</p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 border-t border-line pt-4 sm:grid-cols-2 text-xs">
            <div>
              <span className="text-muted block">Administrator ID</span>
              <span className="font-mono font-medium text-navy-900">{admin.id}</span>
            </div>
            <div>
              <span className="text-muted block">Last Signed In</span>
              <span className="font-medium text-navy-900">
                {admin.lastLoginAt ? formatDate(admin.lastLoginAt) : 'Current session'}
              </span>
            </div>
          </div>
        </Card>
      ) : null}

      {/* Change Password Card */}
      <Card className="p-6 sm:p-8">
        <div className="flex items-center gap-3 border-b border-line pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-500/10 text-navy-900">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-heading text-lg font-bold text-navy-900">Change Password</h2>
            <p className="text-xs text-muted">
              Rotate your password per security guidelines. Old tokens will be invalidated.
            </p>
          </div>
        </div>

        {/* Success Alert */}
        {successMessage ? (
          <div className="mt-6">
            <Alert variant="success" title="Success">
              {successMessage}
            </Alert>
          </div>
        ) : null}

        {/* Error Alert */}
        {errorMessage ? (
          <div className="mt-6">
            <Alert variant="danger" title="Update Failed">
              {errorMessage}
            </Alert>
          </div>
        ) : null}

        {/* Password Policy Guidelines per Section 7.5 */}
        <div className="mt-6 rounded-xl border border-line bg-surface p-4 text-xs text-ink">
          <p className="font-semibold text-navy-900 flex items-center gap-1.5 mb-2">
            <ShieldAlert className="h-4 w-4 text-navy-900" aria-hidden="true" />
            Password Policy Requirements:
          </p>
          <ul className="space-y-1.5">
            <li className="flex items-center gap-2">
              <CheckCircle2
                className={`h-3.5 w-3.5 ${hasMinLength ? 'text-success' : 'text-muted/40'}`}
                aria-hidden="true"
              />
              <span className={hasMinLength ? 'text-navy-900 font-medium' : 'text-muted'}>
                Minimum 12 characters long (maximum 128)
              </span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2
                className={`h-3.5 w-3.5 ${hasComplexity ? 'text-success' : 'text-muted/40'}`}
                aria-hidden="true"
              />
              <span className={hasComplexity ? 'text-navy-900 font-medium' : 'text-muted'}>
                Must contain at least 3 of: lowercase (a-z), uppercase (A-Z), digit (0-9), symbol
                ({characterClassCount}/3 met)
              </span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-muted/40" aria-hidden="true" />
              <span className="text-muted">Must be different from your current password</span>
            </li>
          </ul>
        </div>

        {/* Form */}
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
              onClick={() => setShowCurrentPassword((prev) => !prev)}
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
              placeholder="Enter new strong password"
              error={errors.newPassword?.message}
              {...register('newPassword')}
            />
            <button
              type="button"
              onClick={() => setShowNewPassword((prev) => !prev)}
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
              placeholder="Confirm new strong password"
              error={errors.confirmPassword?.message}
              {...register('confirmPassword')}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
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
