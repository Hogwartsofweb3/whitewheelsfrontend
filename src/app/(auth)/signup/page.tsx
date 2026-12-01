'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AuthDivider, GoogleAuthButton } from '@/components/auth/GoogleAuthButton';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/hooks/useAuth';
import { extractApiError } from '@/lib/api/client';
import { ROUTES } from '@/lib/constants';
import { InlineLoader } from '@/components/ui/BrandLoader';
import { PasswordStrength } from '@/components/auth/PasswordStrength';
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '@/lib/password';

const schema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.email('Enter a valid email'),
  // Same E.164 rule as the API: leading + and country code, e.g. +2348012345678.
  phone: z.string().trim().regex(/^\+[1-9]\d{7,14}$/, 'Enter your number with the country code, e.g. +2348012345678'),
  password: z
    .string()
    .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters`)
    .max(PASSWORD_MAX_LENGTH, `Password must be at most ${PASSWORD_MAX_LENGTH} characters`),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, { error: "Passwords don't match", path: ['confirmPassword'] });

type FormData = z.infer<typeof schema>;

export default function SignupPage() {
  const { signup } = useAuth();
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });
  const [password = '', fullName, email] = watch(['password', 'fullName', 'email']);

  async function onSubmit({ confirmPassword: _, ...data }: FormData) {
    setLoading(true);
    try {
      await signup(data);
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-surface-dark flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <Link href="/" aria-label="White Wheels home" className="flex items-center gap-2 mb-8 w-fit">
          <svg width="36" height="36" viewBox="0 0 100 100" fill="none">
            <rect x="8" y="25" width="18" height="58" rx="3" fill="currentColor" transform="rotate(-8 8 25)" />
            <rect x="74" y="25" width="18" height="58" rx="3" fill="currentColor" transform="rotate(8 74 25)" />
            <path d="M28 20 L50 10 L72 20 L66 28 L50 20 L34 28 Z" fill="#FFAA00" />
            <path d="M28 38 L50 28 L72 38 L66 46 L50 38 L34 46 Z" fill="#FFAA00" />
            <path d="M34 56 L50 46 L66 56 L62 64 L50 56 L38 64 Z" fill="#FFAA00" />
          </svg>
          <span className="text-white font-bold text-xl">White Wheels</span>
        </Link>

        <h1 className="text-3xl font-black text-white mb-2">Create account</h1>
        <p className="text-gray-400 mb-8">Join White Wheels — your premium transport platform</p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {[
            { name: 'fullName', label: 'Full Name', type: 'text', placeholder: 'Ada Okafor' },
            { name: 'email', label: 'Email address', type: 'email', placeholder: 'ada@example.com' },
            { name: 'phone', label: 'Phone number', type: 'tel', placeholder: '+2348012345678' },
          ].map(({ name, label, type, placeholder }) => (
            <div key={name}>
              <label className="block text-sm text-gray-400 mb-1.5">{label}</label>
              <input {...register(name as keyof FormData)} type={type} placeholder={placeholder}
                className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-gold transition-colors" />
              {errors[name as keyof FormData] && (
                <p className="text-red-400 text-xs mt-1">{errors[name as keyof FormData]?.message}</p>
              )}
            </div>
          ))}

          {(['password', 'confirmPassword'] as const).map((name) => (
            <div key={name}>
              <label className="block text-sm text-gray-400 mb-1.5">
                {name === 'password' ? 'Password' : 'Confirm Password'}
              </label>
              <div className="relative">
                <input {...register(name)} type={showPw ? 'text' : 'password'}
                  placeholder={name === 'password' ? `Min ${PASSWORD_MIN_LENGTH} characters` : '••••••••'}
                  autoComplete="new-password"
                  className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-gold transition-colors pr-12" />
                {name === 'password' && (
                  <button type="button" onClick={() => setShowPw(!showPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                    {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                )}
              </div>
              {errors[name] && <p className="text-red-400 text-xs mt-1">{errors[name]?.message}</p>}
              {name === 'password' && <PasswordStrength password={password} personal={[fullName, email]} />}
            </div>
          ))}

          <button type="submit" disabled={loading}
            className="w-full bg-gold text-black font-bold py-3.5 rounded-xl hover:bg-yellow-400 transition-colors flex items-center justify-center gap-2 disabled:opacity-60 mt-2">
            {loading ? <InlineLoader size={22} className="text-black" /> : <>Create Account <ChevronRight size={18} /></>}
          </button>
        </form>

        <AuthDivider />
        <GoogleAuthButton mode="signup" />

        <p className="text-center text-gray-500 text-sm mt-8">
          Already have an account?{' '}
          <Link href={ROUTES.LOGIN} className="text-gold hover:underline font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
