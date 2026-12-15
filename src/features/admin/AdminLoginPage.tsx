import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import { BrandLogo, Button, Input, Surface, Text } from '@/src/components/ui';
import { useAdminAuth } from '@/src/context/AdminAuthContext';
import { getSupabaseBoundaryState } from '@/src/lib/supabase';

export function AdminLoginPage() {
  const location = useLocation();
  const { status, errorMessage, signIn, signOut } = useAdminAuth();
  const boundary = getSupabaseBoundaryState();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const rawFrom = (location.state as { readonly from?: string } | null)?.from;
  const fromPath =
    typeof rawFrom === 'string' &&
    rawFrom.startsWith('/admin') &&
    !rawFrom.startsWith('//') &&
    !/[\s\x00-\x1f]/.test(rawFrom)
      ? rawFrom
      : '/admin';

  if (status === 'authenticated') {
    return <Navigate to={fromPath} replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      await signIn(email, password);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Sign-in failed. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#080808] px-4 py-12 text-[#FFFFFF]">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center space-y-3 text-center">
          <Link to="/" aria-label="Return to Anzaar Restaurant website">
            <BrandLogo variant="dark-surface" size="md" />
          </Link>
          <p className="font-sans text-xs font-medium tracking-[0.18em] text-[#D4AF37] uppercase">
            Authorized Management Portal
          </p>
        </div>

        <Surface tone="card" padding="lg" accentBorder className="space-y-6">
          {boundary.status !== 'ready' || status === 'unconfigured' ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-[#D4AF37]/45 bg-[#101010] text-[#D4AF37]">
                  <Lock className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <h1 className="font-serif text-2xl font-semibold text-[#FFFFFF]">
                    Admin Database Not Connected
                  </h1>
                  <Text variant="muted">
                    Protected admin modules require Supabase authentication and
                    database credentials before sign-in is available.
                  </Text>
                </div>
              </div>

              <div className="rounded-[6px] border border-[#34312A] bg-[#080808] p-4 space-y-2 text-xs text-[#D0CCC4]">
                <p className="font-semibold text-[#F1CC69]">
                  Required Environment &amp; Database Setup:
                </p>
                <ul className="list-disc space-y-1.5 pl-4">
                  <li>
                    Set <code className="text-[#FFFFFF]">VITE_SUPABASE_URL</code>{' '}
                    and{' '}
                    <code className="text-[#FFFFFF]">VITE_SUPABASE_ANON_KEY</code>
                  </li>
                  <li>
                    Apply <code className="text-[#FFFFFF]">/supabase/schema.sql</code>{' '}
                    to create tables, Storage bucket, and Row Level Security rules
                  </li>
                  <li>
                    Add your Supabase Auth user UUID into{' '}
                    <code className="text-[#FFFFFF]">public.admin_users</code>
                  </li>
                </ul>
              </div>
            </div>
          ) : status === 'unauthorized' ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <AlertCircle
                  className="mt-1 h-5 w-5 shrink-0 text-[#E07670]"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <h1 className="font-serif text-2xl font-semibold text-[#FFFFFF]">
                    Access Restricted
                  </h1>
                  <Text variant="muted">
                    {errorMessage ??
                      'Signed-in user does not have an active Anzaar administrator role.'}
                  </Text>
                </div>
              </div>
              <Button
                variant="secondary"
                size="md"
                className="w-full"
                onClick={() => void signOut()}
              >
                Sign Out &amp; Switch Account
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="flex items-start gap-3">
                <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-[#D4AF37]/45 bg-[#101010] text-[#D4AF37]">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <h1 className="font-serif text-2xl font-semibold text-[#FFFFFF]">
                    Admin Sign In
                  </h1>
                  <Text variant="muted">
                    Sign in with your authorized Anzaar manager credentials.
                  </Text>
                </div>
              </div>

              {(submitError || errorMessage) && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-[6px] border border-[#E07670]/50 bg-[#080808] px-3.5 py-2.5 text-xs text-[#E07670]"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{submitError ?? errorMessage}</span>
                </div>
              )}

              <Input
                label="Admin Email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="manager@anzaarrestaurantdaska.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <Input
                label="Password"
                name="password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
                isLoading={isSubmitting || status === 'loading'}
              >
                Sign In to Admin Portal
              </Button>
            </form>
          )}
        </Surface>

        <div className="text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-sans text-xs text-[#A39D93] transition-editorial hover:text-[#D4AF37]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Public Website</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
