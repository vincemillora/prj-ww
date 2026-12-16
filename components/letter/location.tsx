'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import { motion, useInView } from 'motion/react';

import { cn } from '@/lib/utils';
import { WEDDING_VENUE } from '@/lib/wedding';
import {
  peekRoom,
  StackCard,
  type StackLayout,
} from '@/components/letter/card-stack';
import { DeferredMap } from '@/components/letter/deferred-map';
import { Dome } from '@/components/letter/dome';
import { letterButton } from '@/components/letter/letter-button';
import {
  ENTER,
  EXIT,
  MOTION_REDUCE_SAFE,
  TALL_VIEWPORT,
} from '@/components/letter/motion-tokens';
import { HandDrawnFrame } from '@/components/letter/hand-drawn-frame';
import { SectionHeading } from '@/components/letter/section-heading';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

const VENUE = {
  name: WEDDING_VENUE,
  tag: 'Ceremony & reception',
  address: 'Gumasa, Glan, Sarangani, Philippines',
  /* Sits under the map, directly above the maps link. Interpolates the venue
     name so it can't drift from WEDDING_VENUE. */
  caption: `Join us at ${WEDDING_VENUE} as we exchange our vows, surrounded by the people we love most.`,
  embed:
    'https://www.google.com/maps?q=Anvy+Beach+Resort&ll=5.8086321,125.1743154&z=17&output=embed',
  maps:
    'https://www.google.com/maps/place/Anvy+Beach+Resort+(Resort+Hotel)/@5.8086321,125.1743154,17z/data=!3m1!4b1!4m6!3m5!1s0x32f7abe38273c2df:0x97f91a6833d5039d!8m2!3d5.8086321!4d125.1743154!16s%2Fg%2F11j8l9rqnb',
};

/**
 * On now that the venue is confirmed (Anvy Beach Resort): the section shows the
 * map-and-photos deck. Set to false to fall back to the "to be decided" card
 * (VenueTbd) if the venue is ever undecided again.
 */
const VENUE_CONFIRMED = true;

/**
 * Venue photos stacked behind the map card, in deck order. Files live in
 * `/public/venue/` and come from Anvy Resort Hotel's own Facebook page.
 *
 * `caption` names the pager dot for screen readers; `alt` describes the photo
 * itself. Portrait shots (the two sunsets) are cropped to the card by
 * `object-cover`, so `position` keeps the part that matters in frame.
 */
const PHOTOS: {
  id: string;
  src: string;
  caption: string;
  alt: string;
  position?: string;
}[] = [
  {
    id: 'reef',
    src: '/venue/anvy-aerial-reef.jpg',
    caption: 'palms over the reef',
    alt: 'Aerial view of palm trees on white sand above turquoise reef water',
  },
  {
    id: 'beach',
    src: '/venue/anvy-beach-umbrellas.jpg',
    caption: 'the white-sand beach',
    alt: 'Aerial view of the resort beach with palms, white umbrellas and boats offshore',
  },
  {
    id: 'shore',
    src: '/venue/anvy-palm-shore.jpg',
    caption: 'palms along the shore',
    alt: 'Palm trees leaning over the shoreline, with boats and mountains across the bay',
  },
  {
    id: 'resort',
    src: '/venue/anvy-aerial-resort.jpg',
    caption: 'the resort from above',
    alt: 'Aerial view of the resort grounds, palm-lined beach and cottages',
  },
  {
    id: 'dining',
    src: '/venue/anvy-dining-deck.jpg',
    caption: 'the seaside dining deck',
    alt: 'Shaded dining deck with wooden tables and blue chairs, palms beyond',
  },
  {
    id: 'sunset',
    src: '/venue/anvy-sunset-sea.jpg',
    caption: 'sunset over the bay',
    alt: 'The sun setting over the sea, seen from the beach',
    position: 'center 40%',
  },
  {
    id: 'dusk',
    src: '/venue/anvy-palm-sunset.jpg',
    caption: 'palms at dusk',
    alt: 'Palm tree silhouettes against an orange sunset',
    position: 'center 70%',
  },
];

/**
 * The deck's running order, and the order the pager dots are drawn in. It is
 * fixed: paging rotates a pointer through this list rather than shuffling the
 * list itself, so ‹ and › always step exactly one dot, whatever you last did.
 */
const DECK = ['venue', ...PHOTOS.map((p) => p.id)];
const COUNT = DECK.length;

/** Dot labels, keyed by card id — used by the pager buttons under the stack. */
const LABELS: Record<string, string> = {
  venue: 'the map',
  ...Object.fromEntries(PHOTOS.map((p) => [p.id, p.caption])),
};

/** Wrap an index into the deck, for either direction of travel. */
const wrap = (i: number) => ((i % COUNT) + COUNT) % COUNT;

/** Per-depth resting tilt, in degrees, so the deck reads as hand-stacked. */
const TILTS = [0, -2.2, 1.8, -1.4, 2.4];
/** Vertical peek per card behind the front one, in px. */
const PEEK = 15;
/** How much each card behind the front one shrinks. */
const SHRINK = 0.045;
/** The deck's shape, shared by every StackCard in it. */
const LAYOUT: StackLayout = {
  count: COUNT,
  peek: PEEK,
  shrink: SHRINK,
  tilts: TILTS,
  // With eight cards the fan would grow a tall, shrinking tail; cards deeper
  // than this sit squared up behind the last fanned one.
  maxDepth: TILTS.length - 1,
};
/** Room under the stack for the deepest card's peek. */
const PEEK_ROOM = peekRoom(LAYOUT);

/** Shared silhouette: the photos are bare images, but they sit in the deck
    with the same corner radius as the venue card.

    Radius only — no drop shadow. The venue card's outline is now a DRAWN line
    (see HandDrawnFrame) and a shadow cast by its rectangular box does not
    follow that line's wobble; it reads as a second, straighter edge just
    outside the hand-drawn one. The photo cards behind it still carry the
    shadow, declared on the photo itself — they are stacked and need the depth,
    and having no drawn outline they have nothing for it to conflict with. */
const CARD_SHELL = 'rounded-xl';

/** The two chevrons flanking the dots — bare glyphs, no button chrome. The
    padding is hit area only, so the tap target clears 24px on touch. */
const PAGER_ARROW =
  'flex items-center justify-center p-1 text-ink transition-opacity hover:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink';

/**
 * Location — section after AttireGuide. Centred header (font-script h2 +
 * font-sans label) over a draggable card stack, after the Motion card
 * stack example (motion.dev/examples/react-card-stack). The map card leads the
 * deck; venue photos sit behind it, peeking at the bottom edge. Throwing the
 * front card sideways sends it to the back; the dots under the stack are the
 * keyboard/tap equivalent.
 *
 * MOTION: the deck is DEALT. Until the stack is in view every card sits squared
 * up on the front one — one card, as it looks in the hand — and on arrival they
 * spring out to their peek, shrink and tilt. It is the same spring that already
 * runs on every shuffle, so the entrance and the interaction are literally the
 * same motion, and the fan doubles as the affordance: it is what tells a guest
 * there is more than one card here. No per-card delay is needed; the deeper
 * cards travel farther, so the spring staggers them for free.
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
    // DayItself's backdrop). The thrown card is contained by the deck's own
    // wrapper below instead.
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

        {VENUE_CONFIRMED ? <VenueDeck /> : <VenueTbd />}
      </div>
    </section>
  );
}

/**
 * The confirmed-venue body: the map card leading a deck of venue photos, with
 * the pager under it. Shown while VENUE_CONFIRMED is on.
 */
function VenueDeck() {
  /** Which card in DECK is currently in front. Everything else derives. */
  const [frontIndex, setFrontIndex] = useState(0);
  const front = DECK[frontIndex];
  /** Fans the deck open once, when the stack reaches the viewport. */
  const stackRef = useRef<HTMLDivElement>(null);
  const dealt = useInView(stackRef, TALL_VIEWPORT);

  /** How far back in the deck a card is sitting right now. */
  const depthOf = (id: string) => wrap(DECK.indexOf(id) - frontIndex);

  /** Send the front card to the back — also what a drag-throw does. */
  const goNext = () => setFrontIndex((i) => wrap(i + 1));
  /** Pull the card at the back of the deck around to the front. */
  const goPrev = () => setFrontIndex((i) => wrap(i - 1));
  /** Jump straight to a card. The running order is unchanged, so the next ›
      still steps to the dot immediately after this one. */
  const bringToFront = (id: string) => setFrontIndex(DECK.indexOf(id));

  return (
    <>
      {/* Roughly three quarters of the section's measure: the card is a
          single column of text over a map, so it reads better slimmer than
          the two-up Hotels grid that shares the same container width. */}
      {/* The deck's horizontal clip lives HERE, not on the section. A
          thrown card travels 460px sideways (see `throwAway`), and on a
          phone that widens the layout viewport unless something clips it.
          It used to be `overflow-x-clip` on the section, but iOS Safari
          then clipped the section's VERTICAL overflow too, hiding the crown
          and the title lifted above the section's top edge behind
          DayItself. This wrapper holds only the deck, so nothing that
          reaches above the section is inside it.
          `mx-[calc(50%-50vw)]` + the matching padding makes the clip edge
          the screen edge, so a card is not cut off mid-screen on wide
          layouts; the content box stays where it was. `-my-10 py-10` gives
          the fanned cards' rotated corners and shadows room in case WebKit
          clips this wrapper's y axis as well. */}
      <div className="-my-10 mx-[calc(50%-50vw)] overflow-x-clip px-[calc(50vw-50%)] py-10">
        <div className="relative mx-auto mt-heading max-w-2xl md:max-w-[42rem] lg:max-w-[48rem]">
          {/* Outer pad reserves the peek room, so the deepest card's bottom
              edge doesn't collide with whatever follows. The inner element is
              the positioning context: its height comes from the venue card,
              which stays in normal flow while every photo card is absolutely
              stretched over it — that keeps every card the same box no
              matter which one is currently in front. */}
          <motion.div
            // MOTION_REDUCE_SAFE, not a `reduce` branch: this wrapper starts at
            // opacity 0 and motion declines to animate under the preference, so
            // without the CSS floor a guest with reduced motion on was left
            // looking at an INVISIBLE venue card — name, address and map. The
            // hook cannot be trusted with this on its own; see its note.
            className={MOTION_REDUCE_SAFE}
            style={{ paddingBottom: PEEK_ROOM }}
            // Opacity only on the wrapper: the fan below is the entrance, and a
            // rise on top of it would move every card twice.
            initial={{ opacity: 0, transition: EXIT }}
            whileInView={{ opacity: 1 }}
            viewport={TALL_VIEWPORT}
            transition={ENTER}
          >
            <div
              ref={stackRef}
              className="relative"
              role="group"
              aria-roledescription="card stack"
              aria-label={`${VENUE.name} — map and photos`}
            >
              <StackCard
                layout={LAYOUT}
                dealt={dealt}
                depth={depthOf('venue')}
                isFront={front === 'venue'}
                onDismiss={goNext}
                onBringToFront={() => bringToFront('venue')}
              >
                {/* The ink border is DRAWN rather than stroked by CSS — the
                    hand-drawn frame overlays the card's own edge, so the
                    `border-2 border-ink` utilities are gone. `ring-0` still
                    kills the Card's default hairline ring, which would
                    otherwise draw a second, perfectly straight outline
                    underneath the wobbly one. `relative` is what the frame
                    positions against; `text-ink` colours it (the frame fills
                    with currentColor). */}
                <Card
                  inert={front !== 'venue'}
                  className={cn(
                    CARD_SHELL,
                    // See the matching note in hotels.tsx: `isolate` keeps the
                    // frame's `-z-10` paper inside this card, `bg-transparent`
                    // leaves the paper to the frame (which clips it to the
                    // outline), and `overflow-visible rounded-none` undoes
                    // Card's `overflow-hidden rounded-xl` so the corner flicks
                    // are not shaved off. The padding is this card's original
                    // padding — Frame_1's stroke lands on the box edge, so it
                    // needs no clearance of its own.
                    'relative isolate flex flex-col overflow-visible rounded-none bg-transparent px-2 py-8 text-ink ring-0 sm:px-6',
                  )}
                >
                  <HandDrawnFrame />
                  <CardHeader className="text-center">
                    <CardTitle className="font-sans text-ink">
                      {VENUE.name}
                    </CardTitle>
                    <CardDescription className="font-sans tracking-wide">
                      {VENUE.tag}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-1 flex-col text-center">
                    {/* Same address row as the Hotels cards, centred: pin icon
                        and street line on one line, icon aligned to the first
                        line of wrapped text. */}
                    <dl className="text-meta text-muted-foreground">
                      <div className="flex justify-center gap-2">
                        <dt className="pt-0.5">
                          <MapPin
                            aria-hidden
                            className="size-4"
                            strokeWidth={1.5}
                          />
                          <span className="sr-only">Address</span>
                        </dt>
                        <dd className="leading-relaxed">{VENUE.address}</dd>
                      </div>
                    </dl>

                    {/* The iframe swallows pointer events, so a drag can
                        never start on the map itself — it only accepts them
                        while this card is in front, and the card is dragged
                        from the paper around it (or paged with the dots). */}
                    <DeferredMap
                      title={`Map — ${VENUE.name}`}
                      src={VENUE.embed}
                      active={front === 'venue'}
                    />

                    {/* Measure-capped so the centred line doesn't run the full
                        width of the widened card on desktop. */}
                    <p className="mx-auto mt-5 max-w-prose text-body text-muted-foreground">
                      {VENUE.caption}
                    </p>

                    <a
                      href={VENUE.maps}
                      target="_blank"
                      rel="noreferrer"
                      className={cn(letterButton(), 'mx-auto mt-4')}
                    >
                      <MapPin aria-hidden strokeWidth={1.5} />
                      Open in Google Maps
                    </a>
                  </CardContent>
                </Card>
              </StackCard>

              {PHOTOS.map((photo) => (
                <StackCard
                  key={photo.id}
                  layout={LAYOUT}
                  stretch
                  dealt={dealt}
                  depth={depthOf(photo.id)}
                  isFront={front === photo.id}
                  onDismiss={goNext}
                  onBringToFront={() => bringToFront(photo.id)}
                >
                  {/* Bare photo — no paper frame, no caption. It borrows the
                      venue card's radius so the deck keeps one silhouette as
                      the cards shuffle.

                      The shadow lives HERE, on the photos only, and no longer
                      on the shared shell. The venue card in front is outlined
                      by a drawn line, and a shadow cast by its rectangular box
                      reads as a second, straighter edge just outside the
                      hand-drawn one. The cards behind it have no such problem
                      and genuinely need the depth: they are stacked, and the
                      offset and scale alone do not separate them. */}
                  <div
                    className={cn(
                      CARD_SHELL,
                      'relative size-full overflow-hidden bg-ink shadow-[0_20px_44px_-26px_color-mix(in_srgb,var(--ink)_45%,transparent)] select-none',
                    )}
                  >
                    {/* `fill` + `object-cover`: every card shares the venue
                        card's box, so each photo crops to it. `draggable` off
                        so a drag throws the card instead of starting the
                        browser's native image drag. Sizes match the deck's
                        widest column (48rem at lg). */}
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      draggable={false}
                      sizes="(min-width: 1024px) 48rem, (min-width: 768px) 42rem, 100vw"
                      className="pointer-events-none object-cover"
                      style={
                        photo.position
                          ? { objectPosition: photo.position }
                          : undefined
                      }
                    />
                  </div>
                </StackCard>
              ))}
            </div>
          </motion.div>

          {/* Pager. Doubles as the accessible control for the deck: dragging
              is pointer-only, these are not. The deck wraps in both
              directions, so neither chevron is ever disabled. */}
          <div className="mt-6 flex items-center justify-center gap-3">
            <button type="button" onClick={goPrev} className={PAGER_ARROW}>
              <ChevronLeft aria-hidden className="size-5" strokeWidth={1.5} />
              <span className="sr-only">Previous card</span>
            </button>

            <div className="flex items-center gap-2.5">
              {DECK.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => bringToFront(id)}
                  aria-current={front === id}
                  className={cn(
                    'size-2.5 rounded-full border border-ink transition-colors',
                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink',
                    front === id ? 'bg-ink' : 'bg-transparent',
                  )}
                >
                  <span className="sr-only">Show {LABELS[id]}</span>
                </button>
              ))}
            </div>

            <button type="button" onClick={goNext} className={PAGER_ARROW}>
              <ChevronRight aria-hidden className="size-5" strokeWidth={1.5} />
              <span className="sr-only">Next card</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

/**
 * Stand-in while the venue is undecided. It keeps the venue card's silhouette
 * (same measure, padding and hand-drawn outline) so the section does not
 * reflow when the real card comes back, but carries no name, address or map.
 * The map slot is kept as a dashed, empty plot of the same family, shorter
 * than the real map so the card does not read as mostly blank.
 */
function VenueTbd() {
  return (
    <motion.div
      // Same reduce-safe fade the deck wrapper uses: it starts at opacity 0,
      // so without the CSS floor a reduced-motion guest would see nothing.
      className={cn(
        MOTION_REDUCE_SAFE,
        'relative mx-auto mt-heading max-w-2xl md:max-w-[42rem] lg:max-w-[48rem]',
      )}
      initial={{ opacity: 0, transition: EXIT }}
      whileInView={{ opacity: 1 }}
      viewport={TALL_VIEWPORT}
      transition={ENTER}
    >
      {/* Same Card overrides as the venue card in VenueDeck; see the notes
          there on why the outline is drawn rather than stroked. */}
      <Card
        className={cn(
          CARD_SHELL,
          'relative isolate flex flex-col overflow-visible rounded-none bg-transparent px-2 py-8 text-ink ring-0 sm:px-6',
        )}
      >
        <HandDrawnFrame />
        <CardHeader className="text-center">
          <CardDescription className="font-sans tracking-wide">
            {VENUE.tag}
          </CardDescription>
          <CardTitle className="font-sans text-ink">
            Venue to be decided
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-1 flex-col text-center">
          <div className="mt-4 flex h-48 flex-col items-center justify-center gap-3 rounded-md border border-dashed border-ink/30 md:h-56">
            <span className="flex size-12 items-center justify-center rounded-full border border-ink/30">
              <MapPin aria-hidden className="size-5" strokeWidth={1.5} />
            </span>
            <span className="font-mono text-micro uppercase tracking-[0.14em] text-muted-foreground">
              Map coming soon
            </span>
          </div>

          <p className="mx-auto mt-5 max-w-prose text-body text-muted-foreground">
            We’re still choosing the place where we’ll say our vows. Once it’s
            set, the venue, address and map will appear right here.
          </p>
        </CardContent>
      </Card>
    </motion.div>
  );
}
