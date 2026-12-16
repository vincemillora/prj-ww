import QRCode from 'qrcode';
import { InViewReveal } from '@/components/letter/in-view-reveal';
import { BEAT } from '@/components/letter/motion-tokens';
import { SectionHeading } from '@/components/letter/section-heading';

/**
 * Gifts — white section after Rsvp. Same header pattern as the other letter
 * sections (font-script h2 + font-sans label), an intro line, then a
 * cash-gift block with one QR for GCash and one for BDO, each labelled below.
 *
 * The QR SVGs are generated server-side from each method's `payload`. Replace
 * the payloads with the couple's real GCash / BDO transfer strings (or the raw
 * value their banking app's “show QR” screen encodes) to make them scannable.
 *
 * MOTION: the intro line rises, then the two codes fade up a beat apart — but
 * with `distance={0}`, so they arrive on their final pixels and never travel.
 * Everything else in the letter rises into place; a QR is the one thing on the
 * page a guest points a camera at, and a code still drifting invites a scan the
 * camera will miss. Held still is the correct behaviour here, not a shortcut.
 */
const CASH_METHODS = [
  { method: 'GCash', payload: 'gcash:transfer?account=REPLACE_WITH_REAL' },
  { method: 'BDO', payload: 'bdo:transfer?account=REPLACE_WITH_REAL' },
];

/**
 * Off while the real GCash / BDO payloads are not in yet: the QR block is not
 * rendered (or generated) and the intro line drops its "scan a code" ask.
 */
const SHOW_QR = false;

export async function Gifts() {
  const codes = !SHOW_QR
    ? []
    : await Promise.all(
        CASH_METHODS.map(async (m) => ({
          method: m.method,
          svg: await QRCode.toString(m.payload, {
            type: 'svg',
            width: 176,
            margin: 1,
            errorCorrectionLevel: 'M',
            // Retain white for this established paper surface and its QR quiet zone.
            color: { dark: '#2c2a1b', light: '#ffffff' },
          }),
        })),
      );

  return (
    <section className="bg-paper px-gutter py-section">
      <div className="mx-auto max-w-[56rem] text-center">
        <SectionHeading title="A little something" kicker="Gift guide" />

        <InViewReveal>
          <p className="mx-auto mt-heading max-w-lg text-lead text-muted-foreground">
            {SHOW_QR
              ? 'Your presence on our special day is the most wonderful gift we could ask for. But if you would like to send us off with something extra, we would be grateful for a monetary gift, which we will set aside as we begin our new life together. You can scan a code below with your banking app.'
              : 'Your presence on our special day is the most wonderful gift we could ask for. But if you would like to send us off with something extra, we would be grateful for a monetary gift, which we will set aside as we begin our new life together. We’ll share the details here soon.'}
          </p>
        </InViewReveal>

        {/* Cash gift — QR codes. Parked behind SHOW_QR. */}
        {SHOW_QR && (
          <div className="mx-auto mt-10 flex max-w-xl flex-wrap justify-center gap-10">
            {codes.map((c, i) => (
              <InViewReveal
                key={c.method}
                delay={BEAT + i * BEAT}
                distance={0}
                className="flex flex-col items-center"
              >
                <div
                  className="rounded-md border border-ink bg-paper p-2 [&>svg]:block"
                  /* Match the QR's quiet zone to its surrounding surface. */
                  dangerouslySetInnerHTML={{ __html: c.svg }}
                />
                <p className="mt-4 font-sans text-subhead text-ink">
                  {c.method}
                </p>
              </InViewReveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
