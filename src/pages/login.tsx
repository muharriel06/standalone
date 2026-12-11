import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Lock, Mail, User } from 'lucide-react';
import { StandaloneBrand } from '@/components/standalone-logo';
import { AvatarIllustration } from '@/components/avatar-illustration';
import { DEFAULT_USER, setSessionUser, slugifyUser, type StandaloneGender } from '@/lib/auth-session';
import { isSupabaseConfigured } from '@/lib/supabase';
import { signInWithPassword, signUpWithPassword } from '@/lib/auth-service';

export default function LoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('Muhe');
  const [handle, setHandle] = useState('@muhe');
  const [email, setEmail] = useState('muhe@standalone.com');
  const [password, setPassword] = useState('standalone123');
  const [gender, setGender] = useState<StandaloneGender>('male');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const serverAuth = isSupabaseConfigured();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!serverAuth) {
      const cleanHandle = handle.startsWith('@') ? handle : `@${handle}`;
      setSessionUser({
        userId: slugifyUser(cleanHandle.trim() || name.trim() || DEFAULT_USER.userId),
        name: name.trim() || DEFAULT_USER.name,
        handle: cleanHandle.trim() || DEFAULT_USER.handle,
        email: email.trim() || DEFAULT_USER.email,
        bio: DEFAULT_USER.bio,
        gender,
      });
      navigate('/app');
      return;
    }

    if (mode === 'login') {
      setBusy(true);
      const result = await signInWithPassword(email, password);
      setBusy(false);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      navigate('/app');
      return;
    }

    setBusy(true);
    const result = await signUpWithPassword({
      email,
      password,
      displayName: name,
      handle,
      gender,
    });
    setBusy(false);
    if (!result.ok) {
      if (result.message?.includes('Cek email')) {
        setNotice(result.message);
        return;
      }
      setError(result.message);
      return;
    }
    navigate('/app');
  };

  const handleQuickDemo = () => {
    setSessionUser(DEFAULT_USER);
    navigate('/app');
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-black px-6 py-8 text-zinc-100">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <Link to="/" className="flex items-center text-white">
          <StandaloneBrand priority className="h-10" />
        </Link>

        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 font-mono text-xs text-zinc-300 transition-colors hover:border-white/35 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali
        </Link>
      </header>

      <main className="mx-auto my-10 w-full max-w-md rounded-3xl border border-white/15 bg-zinc-950 p-6 shadow-2xl sm:p-8">
        <div className="text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            {mode === 'login' ? 'Masuk ke Standalone' : 'Buat Akun Standalone'}
          </h1>
          <p className="mx-auto mt-2 max-w-sm text-pretty text-sm text-zinc-400">
            {mode === 'login'
              ? 'Lanjutkan belajar bersama study partner-mu.'
              : 'Daftar untuk mulai menemukan study partner dan sesi belajar.'}
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-2 rounded-full border border-white/10 bg-black p-1">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`rounded-full py-2 font-mono text-xs uppercase tracking-wider transition-colors ${
              mode === 'login' ? 'bg-white text-black font-semibold' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`rounded-full py-2 font-mono text-xs uppercase tracking-wider transition-colors ${
              mode === 'register'
                ? 'bg-white text-black font-semibold'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Daftar
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === 'register' ? (
            <>
              <div>
                <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                  Nama Tampilan
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-11 w-full rounded-xl border border-white/15 bg-black pr-3 pl-10 text-sm text-white focus:border-white/40 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                  Username Unik
                </label>
                <input
                  type="text"
                  required
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  placeholder="@username"
                  className="h-11 w-full rounded-xl border border-white/15 bg-black px-3.5 font-mono text-sm text-white focus:border-white/40 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                  Karakter Avatar
                </label>
                <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-black p-2">
                  <AvatarIllustration
                    seed={name.trim() || handle.trim() || 'standalone'}
                    size={48}
                    shape="circle"
                    label="Pratinjau avatar"
                  />
                  <div className="grid flex-1 grid-cols-2 gap-2">
                    {(
                      [
                        { value: 'male', label: 'Cowok' },
                        { value: 'female', label: 'Cewek' },
                      ] as const
                    ).map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setGender(option.value)}
                        className={`rounded-lg py-2 font-mono text-xs uppercase tracking-wider transition-colors ${
                          gender === option.value
                            ? 'bg-white text-black font-semibold'
                            : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          ) : null}

          <div>
            <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-zinc-400">
              Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 w-full rounded-xl border border-white/15 bg-black pr-3 pl-10 text-sm text-white focus:border-white/40 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-zinc-400">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 w-full rounded-xl border border-white/15 bg-black pr-3 pl-10 text-sm text-white focus:border-white/40 focus:outline-none"
              />
            </div>
          </div>

          {notice ? (
            <p
              role="status"
              className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-[12px] text-emerald-300"
            >
              {notice}
            </p>
          ) : null}

          {error ? (
            <p
              role="status"
              className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-[12px] text-red-300"
            >
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={busy}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-white text-xs font-semibold uppercase tracking-[0.18em] text-black transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? 'Memproses…' : mode === 'login' ? 'Masuk' : 'Daftar & Lanjut'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-6 flex items-center gap-3 text-[10px] font-mono uppercase tracking-widest text-zinc-500">
          <span className="h-px flex-1 bg-white/10" />
          atau
          <span className="h-px flex-1 bg-white/10" />
        </div>

        <button
          type="button"
          onClick={handleQuickDemo}
          className="mt-4 w-full rounded-full border border-white/15 bg-white/[0.04] py-2.5 font-mono text-xs text-zinc-200 transition-colors hover:border-white/35 hover:bg-white/10"
        >
          {serverAuth ? 'Masuk cepat tanpa akun (mode demo)' : 'Masuk cepat sebagai @muhe'}
        </button>
        <p className="mt-3 text-center text-[11px] leading-relaxed text-zinc-500">
          {serverAuth
            ? 'Mode demo tidak menyimpan data ke server — hanya di browser ini.'
            : 'Supabase belum dikonfigurasi. Login masih lokal (tanpa verifikasi password).'}
        </p>
      </main>

      <footer className="standalone-credits pb-0">
        <p className="standalone-credits__p">
          © {new Date().getFullYear()} Standalone · Crafted{' '}
          <span className="standalone-credits__highlight">by muhe</span>
        </p>
      </footer>
    </div>
  );
}
