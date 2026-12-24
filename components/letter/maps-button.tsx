import { MapPin } from 'lucide-react';

import { letterButton } from '@/components/letter/letter-button';
import { cn } from '@/lib/utils';

/**
 * The letter's "Open in Google Maps" link. Several appear on the page with the
 * same words, so the accessible name adds the place. The visible words come
 * first, for voice control.
 */
export function MapsButton({
  href,
  place,
  className,
}: {
  href: string;
  place: string;
  className?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={`Open in Google Maps: ${place}`}
      className={cn(letterButton(), className)}
    >
      <MapPin aria-hidden strokeWidth={1.5} />
      Open in Google Maps
    </a>
  );
}
