import Image from 'next/image';

import { cn } from '@/lib/utils';

/**
 * Hand-drawn illustrations from `public/icons/hand_drawn/wedding_2`. Intrinsic
 * sizes come from each asset's viewBox. They are rendered at a fixed height
 * with `w-auto`, so the differing aspect ratios stay honest.
 */
const ILLUSTRATIONS = {
  church: { src: 'church.svg', width: 115, height: 123 },
  arch: { src: 'floral-arch.svg', width: 92, height: 92 },
  cocktails: { src: 'cocktails-two-glasses.svg', width: 112, height: 105 },
  cake: { src: 'wedding-cake-tiered.svg', width: 108, height: 100 },
  dance: { src: 'dancing-couple-bride-groom.svg', width: 101, height: 105 },
  car: { src: 'wedding-car-couple.svg', width: 99, height: 99 },
} as const;

export type IllustrationName = keyof typeof ILLUSTRATIONS;

/**
 * One drawing in the asset's own ink, softened slightly. The caller sets the
 * height. Decorative unless `alt` is given.
 */
export function Illustration({
  name,
  alt = '',
  className,
}: {
  name: IllustrationName;
  alt?: string;
  className?: string;
}) {
  const { src, width, height } = ILLUSTRATIONS[name];
  return (
    <Image
      src={`/icons/hand_drawn/wedding_2/${src}`}
      alt={alt}
      width={width}
      height={height}
      className={cn('w-auto opacity-80', className)}
    />
  );
}
