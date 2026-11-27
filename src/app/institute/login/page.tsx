'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff } from 'lucide-react';
import { mutate } from 'swr';
import { FormField } from '@/components/forms/FormField';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Section } from '@/components/ui/Section';
import { INSTITUTE_SESSION_KEY, useInstituteSession } from '@/hooks/useInstituteSession';
import { INSTITUTE_LOGIN_ERRORS, login } from '@/lib/api/institute';
import { ApiError } from '@/lib/api/errors';
import { loginSchema, type LoginFormValues } from '@/lib/validation/schemas';

function resolveLoginError(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return 'Unable to connect to the server. Please check your connection.';
  }

  if (error.status === 401) {
    return error.message.toLowerCase().includes('lock')
      ? INSTITUTE_LOGIN_ERRORS.locked
      : INSTITUTE_LOGIN_ERRORS.generic;
  }

  if (error.status === 403) {
    switch (error.message) {
      case INSTITUTE_LOGIN_ERRORS.pending:
      case INSTITUTE_LOGIN_ERRORS.notApproved:
      case INSTITUTE_LOGIN_ERRORS.suspended:
        return error.message;
      default:
        return error.message || INSTITUTE_LOGIN_ERRORS.generic;
    }
  }

  if (error.status === 429) {
    return 'Too many login attempts. Please try again later.';
  }

  return error.message || 'An unexpected error occurred. Please try again.';
}

export default function InstituteLoginPage() {
  const router = useRouter();
  const { institute } = useInstituteSession();
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (institute) {
      router.replace(institute.mustChangePassword ? '/institute/account' : '/institute');
    }
  }, [institute, router]);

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
      await mutate(INSTITUTE_SESSION_KEY, { institute: response.institute }, false);
      router.replace(response.institute.mustChangePassword ? '/institute/account' : '/institute');
    } catch (error) {
      setServerError(resolveLoginError(error));
    }
  };

  return (
    <Section background="lavender">
      <div className="mx-auto w-full max-w-[480px]">
        <Card>
          <div className="text-center">
            <Badge variant="gold">INSTITUTE PORTAL</Badge>
            <h1 className="mt-4 font-heading text-3xl font-extrabold text-navy-900 md:text-4xl">
              Institute Login
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-muted">
              Sign in to access your institute portal.
            </p>
          </div>

          <div className="mt-8">
            {serverError ? (
              <div className="mb-6">
                <Alert variant="danger" title="Sign In Failed">
                  {serverError}
                </Alert>
              </div>
            ) : null}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
              <FormField label="Email Address" error={errors.email?.message}>
                {(field) => (
                  <Input
                    {...field}
                    type="email"
                    autoComplete="username"
                    placeholder="institute@your-domain.example"
                    {...register('email')}
                  />
                )}
              </FormField>

              <FormField label="Password" error={errors.password?.message}>
                {(field) => (
                  <div className="relative">
                    <Input
                      {...field}
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      placeholder="••••••••••••"
                      {...register('password')}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((previous) => !previous)}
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
                )}
              </FormField>

              <Button type="submit" size="lg" fullWidth disabled={isSubmitting}>
                {isSubmitting ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>
          </div>
        </Card>
      </div>
    </Section>
  );
}
