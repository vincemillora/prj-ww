import { DeferredMap } from '@/components/letter/deferred-map';
import { Dome } from '@/components/letter/dome';
import { HandDrawnFrame } from '@/components/letter/hand-drawn-frame';
import {
  Illustration,
  type IllustrationName,
} from '@/components/letter/illustration';
import { InViewReveal } from '@/components/letter/in-view-reveal';
import { MapsButton } from '@/components/letter/maps-button';
import { OrnamentDrift } from '@/components/letter/ornament-drift';
import { SectionHeading } from '@/components/letter/section-heading';
import { mapsEmbedUrl, mapsSearchUrl } from '@/lib/maps';
import { cn } from '@/lib/utils';
import {
  CEREMONY_STREET,
  CEREMONY_VENUE,
  RECEPTION_STREET,
  RECEPTION_VENUE,
  WEDDING_CITY,
} from '@/lib/wedding';

type Stop = {
  id: string;
  /** What happens here. This is the heading, so it is what a guest scans for. */
  title: string;
  place: string;
  /** Street part only; the shared city is set on its own line. */
  street: string;
  note: string;
  illo: IllustrationName;
  /** Google Maps iframe URL. */
  embed: string;
  /** Google Maps link for the button. */
  maps: string;
};

/** Name search, so there are no coordinates to keep in sync. */
const RECEPTION_QUERY = `${RECEPTION_VENUE} General Santos, Honorio Arriola St, ${WEDDING_CITY}`;

/** The two places, in the order guests visit them. */
const STOPS: Stop[] = [
  {
    id: 'ceremony',
    title: 'The ceremony',
    place: CEREMONY_VENUE,
    street: CEREMONY_STREET,
    note: 'Where we’ll say our vows.',
    illo: 'church',
    // Centred on the couple's pin: the church's name is a common one.
    embed: mapsEmbedUrl(
      `${CEREMONY_VENUE}, ${WEDDING_CITY}`,
      '6.1321703,125.1681588',
    ),
    // The couple's own Google Maps pin, without its tracking parameters.
    maps: 'https://www.google.com/maps/place/Saint+Michael+the+Archangel+Parish/@6.1321703,125.1681588,17z/data=!4m6!3m5!1s0x32f79ef8d62a7b97:0x7057e804e262172!8m2!3d6.1321703!4d125.1681588!16s%2Fg%2F1xb2b2dc',
  },
  {
    id: 'reception',
    title: 'The reception',
    place: RECEPTION_VENUE,
    street: RECEPTION_STREET,
    note: 'Dinner and dancing after the ceremony.',
    illo: 'cocktails',
    embed: mapsEmbedUrl(RECEPTION_QUERY),
    maps: mapsSearchUrl(RECEPTION_QUERY),
  },
];

/**
 * Location: the day as a short route with two stops. The church comes first,
 * the getaway car drives between them, and the hotel comes second.
 *
 * An ordered list, because the order is information: a guest who goes to the
 * hotel first misses the vows. On a phone each stop is words then map; from
 * `md` up they sit side by side, and the second stop is mirrored so the pair
 * reads as a journey rather than two matching cards (the Hotels section right
 * below is already a pair of cards).
 *
 * MOTION: from `md` up each stop slides in from the side its words are on; on a
 * phone it rises. The car drifts with the scroll, like the one that closes the
 * day's schedule.
 */
export function Location() {
  return (
    // Two classes here are load-bearing for the crown, and each guards a
    // different failure.
    //
    // No `pt-*`, because the title block carries its own offset as
    // `mt-crown-under` — negative on a deep crown, lifting the title up into
    // the arch. See `--spacing-crown-under` in app/globals.css.
    //
    // `flow-root` makes that lift land on the TITLE. With no padding or border
    // at this edge the title's top margin collapses through the section and
    // moves the section instead, leaving the title pinned to the top edge while
    // the seam shifts. A block formatting context contains the margin.
    //
    // NO overflow clipping of any kind on this section. The crown and the
    // lifted title both stand above its top edge, and iOS Safari clipped them
    // even with only `overflow-x: clip` set (the title showed up behind
    // DayItself's backdrop). The stops slide in by less than the gutter, so
    // nothing here needs clipping.
    <section className="relative z-10 flow-root bg-paper px-gutter pb-section">
      {/* The seam with DayItself: the paper of this section rises as a dome over
          the dark, full-bleed one above. `crown` rather than the `down` band the
          RSVP uses, because DayItself's ground is a PHOTOGRAPH — a band would
          have to paint a flat approximation of the artwork around the arch,
          which reads as a seam. The crown paints only the arch, so what sits
          around it is the real backdrop. See components/letter/dome.tsx.

          The section's `relative z-10` is what the arch is positioned against
          and what puts it over DayItself (`relative z-0`) in paint order;
          DayItself's `pb-dome` is what keeps its content off the curve. */}
      <Dome direction="crown" className="bg-paper" />
      {/* `mt-crown-under` lifts the title INTO the arch wherever the curve is
          deeper than a `section`, so it sits inside the dome rather than under
          an empty one. `relative` is load-bearing for that: the crown is
          absolutely positioned and would otherwise paint over in-flow content
          whatever the source order, hiding the lifted title behind its paper. */}
      <div className="relative mx-auto mt-crown-under max-w-[56rem] text-center lg:max-w-[64rem]">
        <SectionHeading tone="ink" title="Where we’ll be" kicker="Location" />

        <ol className="mt-heading">
          {STOPS.map((stop, i) => (
            <li key={stop.id}>
              {i > 0 && <Route />}
              <VenueStop stop={stop} mirrored={i % 2 === 1} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** One place: what happens there, where it is, and a framed map. */
function VenueStop({ stop, mirrored }: { stop: Stop; mirrored: boolean }) {
  return (
    <InViewReveal
      tall
      slideFrom={mirrored ? 'right' : 'left'}
      slideAt="md"
      // Less than `--spacing-gutter`, so the slide never widens the page.
      distanceX={18}
      // The map always takes the wider column, whichever side it is on.
      className={cn(
        'grid items-center gap-8 md:gap-10 lg:gap-14',
        mirrored
          ? 'md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]'
          : 'md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]',
      )}
    >
      <div
        className={cn(
          'flex flex-col items-center',
          mirrored && 'md:order-2',
        )}
      >
        <Illustration name={stop.illo} className="h-24 md:h-28" />
        <h3 className="mt-4 font-script text-entry text-ink">{stop.title}</h3>
        <p className="mt-2 font-sans text-subhead text-balance text-ink">
          {stop.place}
        </p>
        <address className="mt-2 max-w-sm text-meta text-balance text-muted-foreground not-italic">
          {stop.street}
          <br />
          {WEDDING_CITY}
        </address>
        <p className="mt-4 text-body text-balance text-ink">{stop.note}</p>
        <MapsButton href={stop.maps} place={stop.place} className="mt-5" />
      </div>

      {/* The map is a picture in the letter's drawn frame. `isolate` keeps the
          frame's `-z-10` paper inside this box, and the padding keeps the map's
          corners clear of the drawing's cut-in corners. */}
      <div
        className={cn(
          'relative isolate p-7 text-ink sm:p-10',
          mirrored && 'md:order-1',
        )}
      >
        <HandDrawnFrame />
        <DeferredMap
          title={`Map: ${stop.place}`}
          src={stop.embed}
          className="h-[15rem] md:h-[21rem]"
        />
      </div>
    </InViewReveal>
  );
}

/** The drive between the two places. Decorative: the list carries the order. */
function Route() {
  const line = (
    <span className="h-12 border-l-2 border-dashed border-ink md:h-16" />
  );
  return (
    <div aria-hidden className="my-8 flex flex-col items-center gap-4 md:my-6">
      {line}
      <OrnamentDrift distance={16}>
        <Illustration name="car" className="h-24" />
      </OrnamentDrift>
      {line}
    </div>
  );
}
