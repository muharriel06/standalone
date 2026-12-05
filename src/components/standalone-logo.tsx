import { cn } from '@/lib/utils';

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
      decoding="async"
      fetchPriority={priority ? 'high' : 'auto'}
      className={cn('w-auto', className)}
    />
  );
}
