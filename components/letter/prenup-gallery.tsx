'use client';

import { useLayoutEffect, useRef, useState, type FocusEvent, type ReactNode } from 'react';
import { motion, useInView, useScroll, useTransform } from 'motion/react';
import { MotionImage } from '@/components/letter/motion-image';
import { MORPH, PhotoLightbox, photoLayoutId } from '@/components/letter/photo-lightbox';
import { usePrefersReducedMotion } from '@/components/letter/use-media-query';
import { cn } from '@/lib/utils';

/**
 * A photo is as tall as it can be while the heading, the film's rails and some
 * paper still fit the pinned screen. A phone on its side has no room for the
 * heading (see HEADING), so the photos take that space back.
 */
const EXPOSURE_HEIGHT =
  'h-[min(20rem,calc(100svh-19rem))] sm:h-[min(30rem,calc(100svh-25rem))] [@media(max-height:30rem)]:h-[calc(100svh-9rem)]';

/** Read out but not drawn on a screen too short to hold it and the film. */
const HEADING = 'px-gutter [@media(max-height:30rem)]:sr-only';

export type Shot = {
  /** Alt text, and the React key. Labels the placeholder when `image` is unset. */
  alt: string;
  /** Intrinsic pixel size, so the exposure keeps the photo's shape. */
  w: number;
  h: number;
  image?: string;
};

/**
 * Client half of the prenup section: a vertical-scroll-driven horizontal gallery. Tapping a tile morphs
 * the photo into the shared `PhotoLightbox` (see photo-lightbox.tsx for the
 * fly-to-centre mechanics). Placeholder tiles (no `image`) are inert.
 */
export function PrenupScrollGallery({
  shots,
  heading,
}: {
  shots: Shot[];
  /** Pinned above the strip, so the title stays while the photos pass. */
  heading?: ReactNode;
}) {
  const [active, setActive] = useState<Shot | null>(null);
  const [distance, setDistance] = useState(0);
  // Not motion's `useReducedMotion()`: this decides the LAYOUT, and that hook can
  // report false for a guest who asked for less motion. The server snapshot is
  // `true`, so without JS the strip is still a plain sideways scroller.
  const reduce = usePrefersReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });
  // Photos beyond the strip's clipped edge do not count as near the viewport, so
  // native lazy loading would fetch each one only as it slides in and show a
  // black frame. Fetch them all once the section is about a screen away.
  const near = useInView(containerRef, { margin: '1000px 0px', once: true });
  const x = useTransform(scrollYProgress, [0, 1], [0, -distance]);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    const measure = () => {
      setDistance(Math.max(track.scrollWidth - viewport.clientWidth, 0));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    observer.observe(track);
    return () => observer.disconnect();
  }, [shots.length]);

  /**
   * Bring a keyboard-focused photo into view by scrolling the PAGE, which is
   * what drives the strip. The viewport clips rather than scrolls, so the
   * browser cannot shift the strip sideways by itself and leave it off its
   * scroll position.
   */
  const revealFocused = (event: FocusEvent<HTMLDivElement>) => {
    const container = containerRef.current;
    const viewport = viewportRef.current;
    if (reduce || !container || !viewport) return;
    if (!event.target.matches(':focus-visible')) return;

    const exposure = event.currentTarget;
    const centred =
      exposure.offsetLeft - (viewport.clientWidth - exposure.offsetWidth) / 2;
    const top = container.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + Math.min(Math.max(centred, 0), distance) });
  };

  return (
    <>
      <div
        ref={containerRef}
        data-testid="prenup-scroll-container"
        className="relative"
        style={{ height: reduce ? 'auto' : `calc(100svh + ${distance}px)` }}
      >
        <div
          className={cn(
            'flex flex-col justify-center gap-8 sm:gap-heading',
            reduce ? 'py-section' : 'sticky top-0 h-svh',
          )}
        >
          {heading && <div className={HEADING}>{heading}</div>}
          <div
            ref={viewportRef}
            className={
              reduce ? 'overflow-x-auto overscroll-x-contain' : 'overflow-x-clip'
            }
            role="region"
            aria-label="Prenup photos"
          >
            <motion.div
              ref={trackRef}
              className="relative flex w-max gap-4 bg-film px-4 py-14 will-change-transform sm:gap-6 sm:px-6 sm:py-16"
              style={{ x: reduce ? 0 : x }}
              role="list"
              aria-label="Prenup film strip"
            >
              <SprocketRail position="top" />
              {shots.map((shot, index) => (
                <div
                  key={shot.alt}
                  role="listitem"
                  className="relative flex-none border border-paper"
                  onFocus={revealFocused}
                >
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-7 left-1/2 -translate-x-1/2 text-micro tabular-nums tracking-[0.12em] text-paper"
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <Tile
                    shot={shot}
                    reduce={reduce}
                    eager={near}
                    onOpen={() => setActive(shot)}
                  />
                </div>
              ))}
              <SprocketRail position="bottom" />
            </motion.div>
          </div>
        </div>
      </div>

      <PhotoLightbox
        photo={
          active?.image
            ? {
                id: `prenup-${active.alt}`,
                src: active.image,
                alt: active.alt,
                w: active.w,
                h: active.h,
              }
            : null
        }
        reduce={reduce}
        onClose={() => setActive(null)}
      />
    </>
  );
}

function SprocketRail({ position }: { position: 'top' | 'bottom' }) {
  const patternId = `prenup-sprockets-${position}`;

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={cn(
        'pointer-events-none absolute inset-x-0 h-4 w-full text-paper',
        position === 'top' ? 'top-3' : 'bottom-3',
      )}
    >
      <defs>
        <pattern
          id={patternId}
          width="24"
          height="16"
          patternUnits="userSpaceOnUse"
        >
          <rect x="5" y="2" width="12" height="12" rx="2" fill="currentColor" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
}

/** One exposure. The surrounding film strip owns its frame and markings. */
function Tile({
  shot,
  reduce,
  eager,
  onOpen,
}: {
  shot: Shot;
  reduce: boolean;
  /** Fetch now instead of waiting for the photo to slide into view. */
  eager: boolean;
  onOpen: () => void;
}) {
  const aspectRatio = `${shot.w} / ${shot.h}`;

  if (!shot.image) {
    return (
      <div
        className={cn('relative flex-none overflow-hidden', EXPOSURE_HEIGHT)}
        style={{ aspectRatio }}
      >
        <div className="flex size-full items-center justify-center bg-[repeating-linear-gradient(45deg,var(--ink),var(--ink)_1px,var(--paper)_1px,var(--paper)_10px)]">
          <span className="font-mono text-micro uppercase tracking-[0.14em] text-ink">
            photo · {shot.alt}
          </span>
        </div>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`View photo: ${shot.alt}`}
      className={cn(
        'relative block flex-none cursor-zoom-in overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-paper',
        EXPOSURE_HEIGHT,
      )}
      style={{ aspectRatio }}
    >
      <MotionImage
        layoutId={reduce ? undefined : photoLayoutId(`prenup-${shot.alt}`)}
        transition={MORPH}
        src={shot.image}
        alt={shot.alt}
        fill
        loading={eager ? 'eager' : 'lazy'}
        // The height is shared and capped, so the width follows the shape.
        sizes={`(max-width: 639px) ${Math.round((320 * shot.w) / shot.h)}px, ${Math.round((480 * shot.w) / shot.h)}px`}
        className="object-cover"
      />
    </button>
  );
}
