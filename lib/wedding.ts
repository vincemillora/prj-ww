/**
 * Couple + occasion — the single source for the couple's names and wedding
 * date, shared by the dashboard header, the countdown, and the guest-facing
 * wedding letter (components/letter/wedding-letter.tsx).
 *
 * The names are the couple's shared display names. The date is the single source of truth for the
 * countdown (hero + dashboard) — change it here and both update.
 */
export const COUPLE = 'Vince & Kc';

/** Individual names, for prose that speaks about one of the couple. */
export const COUPLE_NAMES = COUPLE.split(' & ') as [string, string];

export const WEDDING_DATE_ISO = '2027-04-10T00:00:00';

const WEDDING_DATE = new Date(WEDDING_DATE_ISO);

/** "April 2027" — the hero line under the couple's names. */
export const WEDDING_MONTH_LABEL = WEDDING_DATE.toLocaleDateString('en-US', {
  month: 'long',
  year: 'numeric',
});

/** "April 2027" — the date anchor in the countdown band. */
export const WEDDING_DAY_LABEL = WEDDING_DATE.toLocaleDateString('en-US', {
  month: 'long',
  year: 'numeric',
});

/**
 * When we hope to hear back — the note under the RSVP card. Kept here with the
 * rest of the occasion's dates rather than inline in the section, so the
 * deadline is stated in one place.
 */
export const RSVP_DEADLINE_LABEL = 'December 2026';

/**
 * RECEPTION venue name — shared by the Location section, the FAQ, the share
 * image and the calendar event. The ceremony is held somewhere else, and that
 * place is not announced yet, so copy must not say the vows happen here.
 */
export const WEDDING_VENUE = 'Grand Summit Hotel';

/** City the reception venue is in, for prose and the calendar event. */
export const WEDDING_VENUE_CITY = 'General Santos City';

/**
 * How the occasion names itself — the browser tab, the Open Graph and Twitter
 * cards, the drawn share image (app/opengraph-image.tsx) and the calendar
 * event below. It was written out by hand in each of those places; one
 * constant keeps them from drifting apart.
 */
export const SITE_TITLE = `${COUPLE} — Wedding`;

/**
 * The one-sentence description behind `<meta description>`, `og:description`
 * and the Twitter card, so a link shared into a chat app reads the same
 * everywhere. Derived, so moving the date or the venue above rewrites it.
 */
export const SITE_DESCRIPTION =
  `${COUPLE} are getting married in ${WEDDING_MONTH_LABEL}, ` +
  `with a reception at ${WEDDING_VENUE}, ${WEDDING_VENUE_CITY}. ` +
  "Find the day's details and send your RSVP.";

/**
 * The event behind the letter's "Add to calendar" button.
 *
 * The day is WEDDING_DATE_ISO's date, so moving the wedding here moves the
 * calendar entry with everything else. The times are the guest-facing day from
 * components/letter/day-itself.tsx (guests arrive 2:00 pm, party until late)
 * written with an explicit +08:00 offset — the venue's own time zone — so the
 * event lands at the right hour no matter where the guest's device is set.
 *
 * The event starts with the ceremony, so `location` says that place is still to
 * be announced. Naming only the hotel would send guests there at 2:00 pm.
 */
export const WEDDING_EVENT = {
  title: SITE_TITLE,
  location: `Reception: ${WEDDING_VENUE}, ${WEDDING_VENUE_CITY} (ceremony place to be announced)`,
  details: 'We would be honoured to have you celebrate with us.',
  start: `${WEDDING_DATE_ISO.slice(0, 10)}T14:00:00+08:00`,
  end: `${WEDDING_DATE_ISO.slice(0, 10)}T23:00:00+08:00`,
} as const;

/**
 * Seven days centered on the wedding day (±3 days), for the hero's calendar
 * strip. Derived from WEDDING_DATE_ISO so a date change moves the whole strip
 * and the circled day together.
 */
export const WEDDING_WEEK = Array.from({ length: 7 }, (_, i) => {
  const d = new Date(WEDDING_DATE);
  d.setDate(WEDDING_DATE.getDate() - 3 + i);
  return {
    label: d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
    date: d.getDate(),
    isWeddingDay: d.getTime() === WEDDING_DATE.getTime(),
  };
});
