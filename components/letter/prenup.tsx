import { PrenupScrollGallery, type Shot } from '@/components/letter/prenup-gallery';
import { SectionHeading } from '@/components/letter/section-heading';
import { StringLightsBand } from '@/components/letter/string-lights-band';

/**
 * Pre-wedding photos: an edge-to-edge paper section between Our Story and
 * DayItself, closed by the string of lights that stands on DayItself's edge.
 *
 * Layout: the photos are one continuous dark 35mm film strip. The perforated
 * rails run to both screen edges while every photo keeps its own aspect ratio
 * at a shared height. The title and strip pin to the viewport together while
 * vertical page progress moves the strip sideways. This file stays a server
 * component; the scrolling lives in `prenup-gallery.tsx` (client), where a tap
 * morphs a photo into the shared lightbox.
 *
 * STAND-IN PHOTOS. The couple is still choosing the real ones, so these are
 * borrowed from Our Story. To swap them in, put the files in `/public/prenup/`
 * and replace `SHOTS`:
 *   - `w` / `h` are the file's real pixel size, so the strip keeps its shape.
 *   - `alt` says what is in the photo, and must be unique: it is also the key.
 *   - Mix portrait and landscape. Any number of photos works.
 */
const SHOTS: Shot[] = [
  { image: '/our-story/enjoying-our-time-4.jpg', alt: 'Side by side in an autumn garden', w: 1500, h: 2000 },
  { image: '/our-story/enjoying-our-time-7.jpg', alt: 'Smiling close to the camera', w: 2000, h: 1500 },
  { image: '/our-story/enjoying-our-time-2.jpg', alt: 'Hugging in front of a pagoda', w: 1500, h: 2000 },
  { image: '/our-story/enjoying-our-time-6.jpg', alt: 'By the river under the evening lamps', w: 1500, h: 2000 },
  { image: '/our-story/enjoying-our-time-3.jpg', alt: 'A peace sign from the garden swing', w: 1477, h: 1108 },
  { image: '/our-story/enjoying-our-time-8.jpg', alt: 'Sitting in a forest stream', w: 1125, h: 1500 },
];

export function Prenup() {
  return (
    // `paper-laid-surface` (app/globals.css) puts real fibre tooth and the
    // hairline vertical laid lines of writing paper on the white the film strip
    // lies on. Flat white is the one thing in frame with no material at all.
    <section
      id="prenup"
      className="paper-laid-surface relative z-0 bg-paper"
    >
      <PrenupScrollGallery
        shots={SHOTS}
        heading={
          <SectionHeading
            title="Pre-wedding photos"
            kicker="A few frames before the big day"
          />
        }
      />
      <StringLightsBand />
    </section>
  );
}
