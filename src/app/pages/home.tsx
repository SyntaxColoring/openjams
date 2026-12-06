import { getEventData } from "../lib/events";

import { RichTextDescription } from "../components/rich-text-description";
import { HomeView } from "../components/home-view";
import { dateString, timeRangeString } from "../lib/date-time-strings";
import { TIME_ZONE } from "../../time-zone";

export async function Home() {
  const now = Temporal.Now.instant();
  const eventData = await getEventData(now);
  return (
    <HomeView
      events={eventData.map((event) => {
        const firstOccurrence = event.occurrences[0];
        return {
          id: event.id,
          title: firstOccurrence.title,
          description: (
            <RichTextDescription untrustedHTML={firstOccurrence.description} />
          ),
          date: dateString({
            now,
            eventStartsAt: firstOccurrence.start,
            timeZone: TIME_ZONE,
          }),
          timeRange: timeRangeString(
            firstOccurrence.start,
            firstOccurrence.end,
            TIME_ZONE,
          ),
          address: firstOccurrence.location,
          latitude: firstOccurrence.geosearchResult?.latitude ?? null,
          longitude: firstOccurrence.geosearchResult?.longitude ?? null,
          neighborhood: firstOccurrence.geosearchResult?.neighborhood ?? null,
        };
      })}
    />
  );
}
