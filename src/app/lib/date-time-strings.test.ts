import { describe, expect, it } from "vitest";

import { dateString } from "./date-time-strings";

const NEW_YORK = "America/New_York";

/** Interpret a wall-clock time like "2023-03-14T20:00" in the given time zone. */
function at(wallClock: string, timeZone = NEW_YORK): Temporal.Instant {
  return Temporal.PlainDateTime.from(wallClock)
    .toZonedDateTime(timeZone)
    .toInstant();
}

function relative(now: string, eventAt: string, timeZone = NEW_YORK): string {
  return dateString({
    now: at(now, timeZone),
    eventStartsAt: at(eventAt, timeZone),
    timeZone,
  });
}

describe("relativeDateString", () => {
  it("returns a full time string for events before today", () => {
    expect(relative("2026-12-05T00:00", "2026-12-04T23:59")).toStrictEqual(
      "Fri 12/4",
    );
  });

  it("returns today for events today", () => {
    expect(relative("2026-12-05T12:00", "2026-12-05T11:00")).toStrictEqual(
      "Today 12/5",
    );
    expect(relative("2026-12-05T12:00", "2026-12-05T13:00")).toStrictEqual(
      "Today 12/5",
    );
  });

  it("returns tomorrow for events tomorrow", () => {
    expect(relative("2026-12-05T23:59", "2026-12-06T00:00")).toStrictEqual(
      "Tomorrow 12/6",
    );
  });

  it("returns a full time string for events further in the future", () => {
    expect(relative("2026-12-05T12:00", "2026-12-10T12:00")).toStrictEqual(
      "Thu 12/10",
    );
  });
});
