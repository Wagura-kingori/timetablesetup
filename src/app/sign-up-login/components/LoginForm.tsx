'use client';
import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, Loader2, LogIn, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface LoginFormValues {
  email: string;
  password: string;
  rememberMe: boolean;
}

interface LoginFormProps {
  prefillEmail: string;
  prefillPassword: string;
}

export default function LoginForm({ prefillEmail, prefillPassword }: LoginFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const router = useRouter();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    defaultValues: { email: '', password: '', rememberMe: false },
  });

  useEffect(() => {
    if (prefillEmail) setValue('email', prefillEmail);
    if (prefillPassword) setValue('password', prefillPassword);
  }, [prefillEmail, prefillPassword, setValue]);

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    setAuthError('');
    // Backend integration point: POST /api/auth/login
    await new Promise((r) => setTimeout(r, 1200));

    const validCredentials = [
      { email: 'admin@oakridge.edu', password: 'OakAdmin2026' },
      { email: 'p.okonkwo@oakridge.edu', password: 'Teacher2026' },
    ];

    const isValid = validCredentials.some(
      (c) => c.email === data.email && c.password === data.password
    );

    setIsLoading(false);

    if (isValid) {
      router.push('/');
    } else {
      setAuthError(
        'Invalid credentials — use the demo accounts below to sign in.'
      );
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {authError && (
        <div className="flex items-start gap-2.5 rounded-lg bg-red-50 border border-red-200 px-4 py-3">
          <AlertCircle size={15} className="text-red-600 flex-shrink-0 mt-0.5" />
          <p className="text-xs font-500 text-red-700">{authError}</p>
        </div>
      )}

      {/* Email */}
      <div>
        <label htmlFor="email" className="label-base">
          Email address
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          className={`input-base ${errors.email ? 'border-red-400 focus:ring-red-200' : ''}`}
          placeholder="you@oakridge.edu"
          {...register('email', {
            required: 'Email address is required',
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: 'Enter a valid email address',
            },
          })}
        />
        {errors.email && (
          <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
        )}
      </div>

      {/* Password */}
      <div>
        <label htmlFor="password" className="label-base">
          Password
        </label>
        <div className="relative">
          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            className={`input-base pr-10 ${errors.password ? 'border-red-400 focus:ring-red-200' : ''}`}
            placeholder="Enter your password"
            {...register('password', {
              required: 'Password is required',
              minLength: {
                value: 6,
                message: 'Password must be at least 6 characters',
              },
            })}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        {errors.password && (
          <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
        )}
      </div>

      {/* Remember me + Forgot */}
      <div className="flex items-centerjustify-between gap-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              className="w-3.5 h-3.5 rounded border-border text-primary focus:ring-ring"
              {...register('rememberMe')}
            />
            <span className="text-xs text-muted-foreground">Remember me</span>
          </label>
          <a href="#" className="text-xs text-primary hover:underline font-500">
            Forgot password?
          </a>
        </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isLoading}
        className="btn-primary w-full justify-center py-2.5 text-sm mt-2"
      >
        {isLoading ? (
          <>
            <Loader2 size={15} className="animate-spin" />
            Signing in…
          </>
        ) : (
          <>
            <LogIn size={15} />
            Sign In
          </>
        )}
      </button>
    </form>
  );
}