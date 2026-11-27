'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { mutate } from 'swr';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ADMIN_SESSION_KEY, useAdminSession } from '@/hooks/useAdminSession';
import { login } from '@/lib/api/admin';
import { ApiError } from '@/lib/api/errors';
import { loginSchema, type LoginFormValues } from '@/lib/validation/schemas';

export default function AdminLoginPage() {
  const router = useRouter();
  const { admin } = useAdminSession();
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  // If already authenticated, redirect to /admin
  useEffect(() => {
    if (admin) {
      router.replace('/admin');
    }
  }, [admin, router]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);

    try {
      const response = await login(values);
      // Pre-populate SWR cache with the authenticated admin user
      await mutate(ADMIN_SESSION_KEY, { admin: response.admin }, false);
      router.replace('/admin');
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 429) {
          setServerError('Too many login attempts. Please try again later.');
        } else if (err.status === 401) {
          // If the backend sent a specific lockout message, display it; otherwise generic message
          if (err.message.toLowerCase().includes('lock')) {
            setServerError('Account temporarily locked. Try again later.');
          } else {
            setServerError('Invalid email or password.');
          }
        } else {
          setServerError(err.message || 'An unexpected error occurred. Please try again.');
        }
      } else {
        setServerError('Unable to connect to the server. Please check your connection.');
      }
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-900 text-gold-500 shadow-md">
            <Lock className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="mt-5 font-heading text-2xl font-bold tracking-tight text-navy-900">
            RE-DEFINE <span className="text-gold-600">Admin</span>
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Sign in to manage applications, leads, and inquiries.
          </p>
        </div>

        <Card className="p-8 shadow-md">
          {serverError ? (
            <div className="mb-6">
              <Alert variant="danger" title="Sign In Failed">
                {serverError}
              </Alert>
            </div>
          ) : null}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <Input
              label="Email Address"
              type="email"
              autoComplete="username"
              placeholder="admin@your-domain.example"
              error={errors.email?.message}
              {...register('email')}
            />

            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="••••••••••••"
                error={errors.password?.message}
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3.5 top-[38px] text-muted hover:text-navy-900 focus:outline-none"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Eye className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={isSubmitting}
              className="w-full mt-2"
            >
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>
        </Card>

        <p className="text-center text-xs text-muted">
          Protected administrative area. Unauthorized access attempts are monitored and recorded.
        </p>
      </div>
    </div>
  );
}
