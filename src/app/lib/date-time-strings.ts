/**
 * Returns e.g. "Today 3/14", "Tomorrow 3/14", "Tue 3/14", etc.
 */
export function dateString(options: {
  now: Temporal.Instant;
  eventStartsAt: Temporal.Instant;
  timeZone: string;
}): string {
  const { now, eventStartsAt: eventAt, timeZone } = options;
  const zonedNow = now.toZonedDateTimeISO(timeZone);
  const zonedEventAt = eventAt.toZonedDateTimeISO(timeZone);

  const todayBeginsAt = zonedNow.withPlainTime(new Temporal.PlainTime(0));
  const tomorrowBeginsAt = todayBeginsAt.add({ days: 1 });
  const dayAfterTomorrowBeginsAt = tomorrowBeginsAt.add({ days: 1 });

  const comp = Temporal.Instant.compare.bind(Temporal.Instant);
  let label: string;
  if (
    comp(eventAt, todayBeginsAt) >= 0 &&
    comp(eventAt, tomorrowBeginsAt) < 0
  ) {
    label = "Today";
  } else if (
    comp(eventAt, tomorrowBeginsAt) >= 0 &&
    comp(eventAt, dayAfterTomorrowBeginsAt) < 0
  ) {
    label = "Tomorrow";
  } else {
    label = ["", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][
      zonedEventAt.dayOfWeek
    ];
  }
  return `${label} ${zonedEventAt.month}/${zonedEventAt.day}`;
}

/**
 * Returns e.g. "Sun, Mar 14 6:00-10:00pm".
 */
export function timeRangeString(
  start: Temporal.Instant,
  end: Temporal.Instant,
  timeZone: string,
): string {
  const format = Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
  });
  return format.formatRange(start, end);
}
