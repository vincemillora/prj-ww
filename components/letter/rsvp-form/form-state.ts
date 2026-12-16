import type { ReplySummary } from "@/components/letter/rsvp-reply";

export type RsvpStatusChoice = "going" | "not_going" | "";

export type CompanionField = {
  slug: string;
  label: string;
  kind: "adult" | "kid";
};

export type MissingRsvpField = { field: string; message: string };

type RsvpFormValues = {
  status: RsvpStatusChoice;
  /** The whole party, the invitee included. */
  guests: number;
  maxGuests: number;
  companionNames: Record<string, string>;
};

/**
 * Build one stable field descriptor for every guest beyond the invitee (who is
 * guest 1). There is no adults/kids split on the form any more, so every
 * companion is stored with kind "adult" and slug `adult-N`; the slug and kind
 * stay as they were so the server, the DB and older replies need no change.
 */
export function buildCompanionFields(guests: number): CompanionField[] {
  return Array.from({ length: Math.max(0, guests - 1) }, (_, index) => ({
    slug: `adult-${index + 2}`,
    label: `Guest ${index + 2}`,
    kind: "adult" as const,
  }));
}

/** Return every issue blocking submission in the same order as the form. */
export function getMissingRsvpFields(values: RsvpFormValues): MissingRsvpField[] {
  if (!values.status) {
    return [{ field: "status", message: "Let us know if you can make it." }];
  }
  if (values.status === "not_going") return [];

  const missing: MissingRsvpField[] = [];
  for (const companion of buildCompanionFields(values.guests)) {
    if (!(values.companionNames[companion.slug] ?? "").trim()) {
      missing.push({
        field: `${companion.slug}-name`,
        message: `Add a name for ${companion.label}.`,
      });
    }
  }

  const partySize = values.guests;
  if (partySize > values.maxGuests) {
    missing.push({
      field: "party",
      message: getCapacityMessage(partySize, values.maxGuests),
    });
  }
  return missing;
}

/** Describe how much of the invitation's seat allotment is currently used. */
export function getCapacityMessage(partySize: number, maxGuests: number): string {
  const seats = `${maxGuests} seat${maxGuests === 1 ? "" : "s"}`;
  if (partySize > maxGuests) {
    return `We've saved ${seats} for you. You've used ${partySize - maxGuests} too many.`;
  }
  if (partySize === maxGuests) {
    return `We've saved ${seats} for you. You've used all ${maxGuests}.`;
  }
  return `We've saved ${seats} for you. You've used ${partySize}.`;
}

/** Last-resort summary when the submitted FormData snapshot is unavailable. */
export function buildFallbackSummary({
  status,
  guests,
  companions,
  companionNames,
}: {
  status: RsvpStatusChoice;
  guests: number;
  companions: CompanionField[];
  companionNames: Record<string, string>;
}): ReplySummary {
  const going = status !== "not_going";
  return {
    status: going ? "going" : "not_going",
    adults: going ? guests : null,
    kids: going ? 0 : null,
    dietary: [],
    dietaryOther: null,
    guestNote: null,
    companions: going
      ? companions.map((companion) => ({
          kind: companion.kind,
          position: Number(companion.slug.split("-")[1]),
          name: (companionNames[companion.slug] ?? "").trim(),
          dietary: [],
          dietaryOther: null,
        }))
      : [],
  };
}
