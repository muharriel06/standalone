import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ParallaxComponent } from '@/components/ui/parallax-scrolling';
import { StandaloneBrand } from '@/components/standalone-logo';
import { FIVE_FOUNDATIONS } from '@/data/standalone-seed';
import { getSessionUser } from '@/lib/auth-session';

export function StandaloneSite() {
  const [hasSession, setHasSession] = useState(false);
  const [loginHovered, setLoginHovered] = useState(false);

  useEffect(() => {
    setHasSession(Boolean(getSessionUser()));
  }, []);

  const authHref = hasSession ? '/app' : '/login';
  const authLabel = hasSession ? 'Workspace' : 'Login';

  return (
    <div className="min-h-screen bg-black text-zinc-100">
      {/* Logo Standalone di kiri atas — tanpa latar, hanya logo */}
      <div className="absolute top-5 left-6 z-50 md:fixed">
        <Link to="/" aria-label="Standalone" className="inline-flex items-center">
          <StandaloneBrand priority className="h-11 w-auto md:h-12" />
        </Link>
      </div>

      {/* Tidak ada navbar di landing page — tombol Login mengambang di kanan atas */}
      <div className="absolute top-5 right-6 z-50 md:fixed">
        <Link
          to={authHref}
          onMouseEnter={() => setLoginHovered(true)}
          onMouseLeave={() => setLoginHovered(false)}
          className="relative inline-flex h-8 w-fit items-center rounded-full border border-black bg-white p-1 shadow-md dark:border-white/85 dark:bg-neutral-900/95 md:h-9"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1 bottom-1 left-1 z-0 rounded-full bg-black transition-[opacity,transform] duration-200 ease-out dark:bg-white"
            style={{
              width: 'calc(100% - 8px)',
              opacity: loginHovered ? 1 : 0,
              transform: loginHovered ? 'scale(1)' : 'scale(0.92)',
            }}
          />
          <span className="relative z-10 inline-flex items-center whitespace-nowrap px-3 py-0.5 text-[10px] font-medium uppercase tracking-wider text-white mix-blend-difference md:px-3.5">
            {authLabel}
          </span>
        </Link>
      </div>

      {/* Landing Page: Hero Parallax + Filosofi */}
      <main>
        <ParallaxComponent title="standalone">
          <div id="filosofi" className="mx-auto flex w-full max-w-5xl flex-col items-center text-center">
            <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-full border border-white/20 bg-white/[0.04] text-white">
              <img src="/logo-mark.png" alt="Standalone" className="h-8 w-8 object-contain" />
            </div>

            <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-zinc-400">
              The Standalone Way
            </p>

            <h2 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              &ldquo;Learning is better together. Find your people. Show up, grow, and keep
              going.&rdquo;
            </h2>

            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:mt-6 sm:text-lg">
              <span className="text-white">Standalone</span> is more than a course platform. It is
              a space to find the right study partners, schedule regular sessions, and keep your
              progress consistent — from the topics you learn to the people you grow with.
            </p>

            {/* 5 Fondasi Produk (PRD Sec 16) */}
            <div className="mt-9 grid w-full gap-3 text-left sm:mt-14 sm:grid-cols-2 sm:gap-4 lg:grid-cols-5">
              {FIVE_FOUNDATIONS.map((item) => (
                <div
                  key={item.name}
                  className="rounded-2xl border border-white/10 bg-zinc-950/90 p-4 transition-colors hover:border-white/25 sm:p-5"
                >
                  <span className="font-mono text-[11px] text-zinc-500">{item.step}</span>
                  <h3 className="mt-2 text-lg font-semibold text-white">{item.name}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">{item.description}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4 sm:mt-12">
              <Link
                to={authHref}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-black transition-opacity hover:opacity-90"
              >
                {hasSession ? 'Masuk ke Workspace' : 'Login & find your partners'}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </ParallaxComponent>
      </main>

      <footer className="border-t border-white/10 bg-black px-6 pt-12 pb-8">
        <div className="standalone-credits pb-0">
          <p className="standalone-credits__p">
            © {new Date().getFullYear()} Standalone · Crafted{' '}
            <span className="standalone-credits__highlight">by muhe</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
