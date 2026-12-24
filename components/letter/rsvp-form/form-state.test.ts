import { describe, expect, it } from "vitest";
import {
  buildCompanionFields,
  buildFallbackSummary,
  getCapacityMessage,
  getMissingRsvpFields,
} from "@/components/letter/rsvp-form/form-state";

describe("buildCompanionFields", () => {
  it("keeps the invitee as guest one and creates stable companion slugs", () => {
    expect(buildCompanionFields(3)).toEqual([
      { slug: "adult-2", label: "Guest 2", kind: "adult" },
      { slug: "adult-3", label: "Guest 3", kind: "adult" },
    ]);
  });

  it("has no companions for a party of one", () => {
    expect(buildCompanionFields(1)).toEqual([]);
  });
});

describe("RSVP completeness", () => {
  it("asks for attendance before any conditional fields", () => {
    expect(
      getMissingRsvpFields({
        status: "",
        guests: 1,
        maxGuests: 2,
        companionNames: {},
      }),
    ).toEqual([{ field: "status", message: "Let us know if you can make it." }]);
  });

  it("orders missing companion names before capacity errors", () => {
    expect(
      getMissingRsvpFields({
        status: "going",
        guests: 3,
        maxGuests: 2,
        companionNames: { "adult-2": "Marites" },
      }),
    ).toEqual([
      { field: "adult-3-name", message: "Add a name for Guest 3." },
      {
        field: "party",
        message: "We've saved 2 seats for you. You've used 1 too many.",
      },
    ]);
  });

  it("does not require conditional fields for a decline", () => {
    expect(
      getMissingRsvpFields({
        status: "not_going",
        guests: 7,
        maxGuests: 1,
        companionNames: {},
      }),
    ).toEqual([]);
  });
});

describe("capacity and fallback summaries", () => {
  it("describes remaining, full, and exceeded capacity", () => {
    expect(getCapacityMessage(1, 3)).toBe(
      "We've saved 3 seats for you. You've used 1.",
    );
    expect(getCapacityMessage(3, 3)).toBe(
      "We've saved 3 seats for you. You've used all 3.",
    );
    expect(getCapacityMessage(4, 3)).toBe(
      "We've saved 3 seats for you. You've used 1 too many.",
    );
  });

  it("builds the same going fallback shape rendered by the reply", () => {
    const companions = buildCompanionFields(3);
    expect(
      buildFallbackSummary({
        status: "going",
        guests: 3,
        companions,
        companionNames: { "adult-2": " Marites ", "adult-3": "Nino" },
      }),
    ).toEqual({
      status: "going",
      adults: 3,
      kids: 0,
      dietary: [],
      dietaryOther: null,
      guestNote: null,
      companions: [
        {
          kind: "adult",
          position: 2,
          name: "Marites",
          dietary: [],
          dietaryOther: null,
        },
        {
          kind: "adult",
          position: 3,
          name: "Nino",
          dietary: [],
          dietaryOther: null,
        },
      ],
    });
  });

  it("clears party details in a decline fallback", () => {
    expect(
      buildFallbackSummary({
        status: "not_going",
        guests: 3,
        companions: buildCompanionFields(3),
        companionNames: {},
      }),
    ).toMatchObject({
      status: "not_going",
      adults: null,
      kids: null,
      companions: [],
    });
  });
});
