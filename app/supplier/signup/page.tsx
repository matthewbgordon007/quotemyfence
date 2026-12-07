'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { withAuthEmailAlreadyExistsHint } from '@/lib/auth-signup-errors';
import { SITE_URL } from '@/lib/seo';

const supplyPrefix = `${SITE_URL.replace(/^https?:\/\//, '').replace(/\/$/, '')}/supply/`;

export default function SupplierSignupPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [slug, setSlug] = useState('');
  const [phone, setPhone] = useState('');
  const [website, setWebsite] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [province, setProvince] = useState('');
  const [postal, setPostal] = useState('');
  const [accentColor, setAccentColor] = useState('#2563eb');

  function slugify(s: string) {
    return s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }

  function handleCompanyChange(v: string) {
    setCompanyName(v);
    if (!slug || slugify(slug) === slugify(companyName)) {
      setSlug(slugify(v));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createClient();
      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${location.origin}/auth/callback?next=/dashboard/supplier` },
      });

      if (signUpError) {
        setError(withAuthEmailAlreadyExistsHint(signUpError.message));
        setLoading(false);
        return;
      }

      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          account_type: 'supplier',
          company_name: companyName,
          slug: slug || slugify(companyName),
          phone: phone || undefined,
          website: website || undefined,
          address_line_1: address || undefined,
          city: city || undefined,
          province_state: province || undefined,
          postal_zip: postal || undefined,
          primary_color: accentColor,
          first_name: firstName,
          last_name: lastName,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        await fetch('/api/auth/abandon-signup', { method: 'POST', credentials: 'include' });
        await supabase.auth.signOut();
        setError(data.error || 'Signup failed');
        setLoading(false);
        return;
      }

      router.push('/dashboard/supplier');
      router.refresh();
    } catch {
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  }

  return (
    <div className="auth-stage px-4 py-12">
      <Link href="/" className="mb-6 block rounded-xl bg-black p-1.5 w-fit transition-opacity hover:opacity-90">
        <img src="/quotemyfence-logo.png" alt="QuoteMyFence" className="h-10 w-auto" />
      </Link>
      <div className="w-full max-w-lg">
        <div className="rounded-2xl border border-[var(--line)] bg-white p-8 shadow-xl">
          <h1 className="text-2xl font-bold tracking-tight">Create supplier account</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Start a supplier workspace with supplier pages and full dashboard access.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label htmlFor="supplier-email" className="block text-sm font-medium text-[var(--text)]">Email</label>
              <input id="supplier-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="mt-1 w-full rounded-xl border border-[var(--line)] px-4 py-2.5 outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20" />
            </div>
            <div>
              <label htmlFor="supplier-password" className="block text-sm font-medium text-[var(--text)]">Password</label>
              <input id="supplier-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} className="mt-1 w-full rounded-xl border border-[var(--line)] px-4 py-2.5 outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="supplier-first-name" className="block text-sm font-medium text-[var(--text)]">First name</label>
                <input id="supplier-first-name" type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} className="mt-1 w-full rounded-xl border border-[var(--line)] px-4 py-2.5 outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20" />
              </div>
              <div>
                <label htmlFor="supplier-last-name" className="block text-sm font-medium text-[var(--text)]">Last name</label>
                <input id="supplier-last-name" type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} className="mt-1 w-full rounded-xl border border-[var(--line)] px-4 py-2.5 outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20" />
              </div>
            </div>
            <div>
              <label htmlFor="supplier-company" className="block text-sm font-medium text-[var(--text)]">Company name</label>
              <input id="supplier-company" type="text" value={companyName} onChange={(e) => handleCompanyChange(e.target.value)} required className="mt-1 w-full rounded-xl border border-[var(--line)] px-4 py-2.5 outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20" />
            </div>
            <div>
              <label htmlFor="supplier-slug" className="block text-sm font-medium text-[var(--text)]">Workspace URL slug</label>
              <div className="mt-1 flex items-center rounded-xl border border-[var(--line)] bg-[var(--bg2)]">
                <span className="pl-4 text-sm text-[var(--muted)]">{supplyPrefix}</span>
                <input id="supplier-slug" type="text" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="your-company" className="flex-1 border-0 bg-transparent px-2 py-2.5 outline-none focus:ring-0" />
              </div>
            </div>
            <div>
              <label htmlFor="supplier-accent" className="block text-sm font-medium text-[var(--text)]">Page accent color</label>
              <div className="mt-2 flex items-center gap-4">
                <input id="supplier-accent" type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="h-12 w-16 cursor-pointer rounded-lg border border-[var(--line)]" />
                <span className="text-sm text-[var(--muted)]">{accentColor}</span>
              </div>
            </div>
            <div>
              <label htmlFor="supplier-phone" className="block text-sm font-medium text-[var(--text)]">Phone</label>
              <input id="supplier-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1 w-full rounded-xl border border-[var(--line)] px-4 py-2.5 outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20" />
            </div>
            <div>
              <label htmlFor="supplier-website" className="block text-sm font-medium text-[var(--text)]">Website</label>
              <input id="supplier-website" type="text" inputMode="url" autoComplete="url" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="yoursite.ca or https://yoursite.ca" className="mt-1 w-full rounded-xl border border-[var(--line)] px-4 py-2.5 outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20" />
            </div>
            <div>
              <label htmlFor="supplier-address" className="block text-sm font-medium text-[var(--text)]">Address</label>
              <input id="supplier-address" type="text" value={address} onChange={(e) => setAddress(e.target.value)} className="mt-1 w-full rounded-xl border border-[var(--line)] px-4 py-2.5 outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20" />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-2">
                <label htmlFor="supplier-city" className="block text-sm font-medium text-[var(--text)]">City</label>
                <input id="supplier-city" type="text" value={city} onChange={(e) => setCity(e.target.value)} className="mt-1 w-full rounded-xl border border-[var(--line)] px-4 py-2.5 outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20" />
              </div>
              <div>
                <label htmlFor="supplier-postal" className="block text-sm font-medium text-[var(--text)]">Postal</label>
                <input id="supplier-postal" type="text" value={postal} onChange={(e) => setPostal(e.target.value)} className="mt-1 w-full rounded-xl border border-[var(--line)] px-4 py-2.5 outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20" />
              </div>
            </div>
            {error && <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
            <button type="submit" disabled={loading} className="w-full rounded-xl bg-[var(--accent)] py-3 font-bold text-white hover:opacity-90 disabled:opacity-60">
              {loading ? 'Creating account...' : 'Create supplier account'}
            </button>
          </form>

          <p className="mt-4 text-center text-sm text-[var(--muted)]">
            Already have a supplier account?{' '}
            <Link href="/supplier/login" className="font-semibold text-[var(--accent)] hover:underline">
              Log in
            </Link>
          </p>
          <p className="mt-1 text-center text-sm text-[var(--muted)]">
            Contractor sign up?{' '}
            <Link href="/signup" className="font-semibold text-[var(--accent)] hover:underline">
              Go to contractor sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
