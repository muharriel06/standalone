import React from 'react';
import { cn } from '@/lib/utils';

export function StandaloneLogoIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('h-4 w-4', className)}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M15.4 8.9C14.8 7.7 13.7 7.1 12.1 7.1C10.3 7.1 9 8 9 9.3C9 10.8 10.5 11.3 12 11.6C13.5 11.9 15 12.4 15 13.9C15 15.2 13.7 16.1 11.9 16.1C10.4 16.1 9.2 15.6 8.5 14.4"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function StandaloneBrand({
  className,
  priority,
}: {
  className?: string;
  priority?: boolean;
}) {
  return (
    <img
      src="/logo-full.png"
      alt="Standalone"
      width={769}
      height={470}
      className={cn('w-auto', className)}
    />
  );
}

export function StandaloneLogoLockup({
  className,
  iconClassName,
  wordmarkClassName,
}: {
  className?: string;
  iconClassName?: string;
  wordmarkClassName?: string;
}) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <StandaloneLogoIcon className={cn('h-4 w-4 text-white', iconClassName)} />
      <span
        className={cn(
          'font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-white',
          wordmarkClassName
        )}
      >
        Standalone
      </span>
    </span>
  );
}
