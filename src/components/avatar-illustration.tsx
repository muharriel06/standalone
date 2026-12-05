import { cn } from '@/lib/utils';

type AvatarShape = 'square' | 'circle';

const POOL_SIZE = 40;

const BACKDROPS = [
  '#eef0f3',
  '#eaeefb',
  '#f3edf7',
  '#fbeef0',
  '#e9f4ef',
  '#fdf3e3',
  '#e8f1f7',
  '#f5efe6',
];

const KNOWN_AVATARS: Record<string, string> = {
  Muhe: '/avatars/avatar-muhe.svg',
  'Bagas Pratama': '/avatars/avatar-bagas-pratama.svg',
  'Clara Wijaya': '/avatars/avatar-clara-wijaya.svg',
  'Dimas Saputra': '/avatars/avatar-dimas-saputra.svg',
  'Kevin Tan': '/avatars/avatar-kevin-tan.svg',
  'Maya Putri': '/avatars/avatar-maya-putri.svg',
  'Nadia Salsabila': '/avatars/avatar-nadia-salsabila.svg',
  'Rizky Aditya': '/avatars/avatar-rizky-aditya.svg',
  'Sinta Maharani': '/avatars/avatar-sinta-maharani.svg',
};

function hashSeed(seed: string): number {
  let hash = 2166136261;
  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function AvatarIllustration({
  seed,
  size,
  shape = 'square',
  label,
  className,
}: {
  seed: string;
  size?: number;
  shape?: AvatarShape;
  label?: string;
  className?: string;
}) {
  const key = seed.trim();
  const hash = hashSeed(key || 'standalone');
  const known = KNOWN_AVATARS[key];
  const poolIndex = hash % POOL_SIZE;
  const src = known ?? `/avatars/pool-${String(poolIndex).padStart(2, '0')}.svg`;
  const backdrop = BACKDROPS[hash % BACKDROPS.length];

  return (
    <span
      style={size ? { width: size, height: size } : undefined}
      className={cn(
        'inline-flex shrink-0 items-center justify-center overflow-hidden',
        shape === 'circle' ? 'rounded-full' : 'rounded-[14px]',
        className
      )}
      role={label ? 'img' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
    >
      <img
        src={src}
        alt=""
        aria-hidden="true"
        width={size ?? 96}
        height={size ?? 96}
        loading="lazy"
        decoding="async"
        draggable={false}
        className="h-full w-full object-cover"
        style={{ backgroundColor: backdrop }}
      />
    </span>
  );
}
