import { OrnamentDrift } from '@/components/letter/ornament-drift';

/**
 * Full-bleed string of party lights, closing the pre-wedding photos on the seam
 * with DayItself's photo ground. It paints no background of its own, so the
 * paper it hangs on is the section's.
 *
 * Masked rather than served as an image, the same way the peony border is: the
 * source drawing is blue line art, and a mask recolours it to `--ink` without an
 * edited copy of the asset.
 *
 * MOTION: the lights are pure ornament, so they drift in and back out with the
 * scroll (see OrnamentDrift).
 */
export function StringLightsBand() {
  const mask = "url('/icons/hand_drawn/illustrations/band-string-lights.svg')";

  return (
    <OrnamentDrift distance={16}>
      <span
        aria-hidden
        data-slot="string-lights-band"
        className="block aspect-[1032.35/411.5] w-full bg-ink"
        style={{
          maskImage: mask,
          WebkitMaskImage: mask,
          maskRepeat: 'no-repeat',
          WebkitMaskRepeat: 'no-repeat',
          maskSize: '100% auto',
          WebkitMaskSize: '100% auto',
          maskPosition: 'center',
          WebkitMaskPosition: 'center',
        }}
      />
    </OrnamentDrift>
  );
}
