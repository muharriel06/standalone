import React, { useEffect, useRef } from 'react';
import { Feather } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ParallaxComponentProps {
  /** Large display headline layered between the mountain peak and foreground silhouette. */
  title?: string;
  /** Optional eyebrow label rendered subtly above the display title. */
  eyebrow?: string;
  /** Optional class name on the outer parallax wrapper. */
  className?: string;
  /** Content rendered inside the dark `.parallax__content` band below the hero. */
  children?: React.ReactNode;
}

export function ParallaxComponent({
  title = 'Parallax',
  eyebrow,
  className,
  children,
}: ParallaxComponentProps) {
  const parallaxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    let cleanup = () => {};

    (async () => {
      const [{ default: gsap }, { ScrollTrigger }, { default: Lenis }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
        import('@studio-freight/lenis'),
      ]);

      if (cancelled || !parallaxRef.current) return;

      gsap.registerPlugin(ScrollTrigger);

      const rootEl = parallaxRef.current;
      const triggerElement = rootEl.querySelector('[data-parallax-layers]');

      const ctx = gsap.context(() => {
        if (triggerElement) {
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: triggerElement,
              start: '0% 0%',
              end: '100% 0%',
              scrub: 0,
            },
          });

          const layers = [
            { layer: '1', yPercent: 70 },
            { layer: '2', yPercent: 55 },
            { layer: '3', yPercent: 40 },
            { layer: '4', yPercent: 10 },
          ];

          layers.forEach((layerObj, idx) => {
            tl.to(
              triggerElement.querySelectorAll(`[data-parallax-layer="${layerObj.layer}"]`),
              {
                yPercent: layerObj.yPercent,
                ease: 'none',
              },
              idx === 0 ? undefined : '<'
            );
          });
        }
      }, parallaxRef);

      const lenis = new Lenis({
        duration: 1.15,
        smoothWheel: true,
      });

      lenis.on('scroll', ScrollTrigger.update);

      const updateLenis = (time: number) => {
        lenis.raf(time * 1000);
      };

      gsap.ticker.add(updateLenis);
      gsap.ticker.lagSmoothing(0);

      cleanup = () => {
        ctx.revert();
        ScrollTrigger.getAll().forEach((st) => st.kill());
        gsap.ticker.remove(updateLenis);
        lenis.destroy();
      };
    })();

    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  return (
    <div className={cn('parallax', className)} ref={parallaxRef}>
      <section className="parallax__header">
        <div className="parallax__visuals">
          <div className="parallax__black-line-overflow" />
          <div data-parallax-layers className="parallax__layers">
            <img
              src="https://cdn.21st.dev/assets/mirror/a4/a43f4eae3459c461345ee676f12d6e1ddca65e8a5279a5af00d475b17ff83aea.webp"
              loading="eager"
              fetchPriority="high"
              decoding="async"
              width="800"
              data-parallax-layer="1"
              alt="Moonlit twilight mountain sky"
              className="parallax__layer-img"
            />
            <img
              src="https://cdn.21st.dev/assets/mirror/50/50ca6a0d36d2780bfcb469d6db7eaec0be7e0d2961ba69a63d2a1473b040338d.webp"
              loading="eager"
              decoding="async"
              width="800"
              data-parallax-layer="2"
              alt="Snow-capped alpine mountain ridge"
              className="parallax__layer-img"
            />
            <div data-parallax-layer="3" className="parallax__layer-title">
              <div className="flex flex-col items-center">
                {eyebrow ? (
                  <span className="mb-3 font-mono text-[11px] uppercase tracking-[0.35em] text-white/75">
                    {eyebrow}
                  </span>
                ) : null}
                <h1 className="parallax__title">{title}</h1>
              </div>
            </div>
            <img
              src="https://cdn.21st.dev/assets/mirror/e1/e1c8137b5f971c3b3ec1a0f9e79b9c17018767005f844a10082b890472afecfb.webp"
              loading="eager"
              decoding="async"
              width="800"
              data-parallax-layer="4"
              alt="Lone traveler standing on a dark ridge"
              className="parallax__layer-img"
            />
          </div>
          <div className="parallax__fade" />
        </div>
      </section>
      <section className="parallax__content">
        {children ?? (
          <div className="flex h-20 w-20 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white">
            <Feather className="h-9 w-9" aria-hidden="true" />
          </div>
        )}
      </section>
    </div>
  );
}
