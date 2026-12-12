"use client";

import { Fragment, useRef, useState, type ReactNode } from "react";

import { PinMap, type PinMapHandle } from "../components/map";

interface Props {
  events: Event[];
}

interface Event {
  id: string;

  title: string;
  description: ReactNode;

  date: string;
  timeRange: string;

  address: string | null;
  neighborhood: string | null;
  latitude: number | null;
  longitude: number | null;
}

interface Location {
  locationID: string;
  latitude: number;
  longitude: number;
  events: Event[];
}

export function HomeView(props: Props) {
  const { events } = props;

  const mapRef = useRef<PinMapHandle>(null);

  const [selection, setSelection] = useState<
    | null
    | { type: "singleEventFromSidebar"; eventID: Event["id"] }
    | { type: "locationFromMapPin"; locationID: Location["locationID"] }
  >(null);
  const [eventHoveredInSidebar, setEventHoveredInSidebar] = useState<
    Event["id"] | null
  >(null);

  const { locationsByID, eventIDToLocationID } = groupEventsByLocation(events);

  const openedPinID =
    (selection &&
      (selection.type === "locationFromMapPin"
        ? selection.locationID
        : eventIDToLocationID.get(selection.eventID))) ||
    (eventHoveredInSidebar && eventIDToLocationID.get(eventHoveredInSidebar));

  // TODO: Somehow show "weekly", "monthly," etc.
  return (
    <div className="home-flex">
      <PinMap
        ref={mapRef}
        className="map"
        pins={[...locationsByID.values()].map((eventsAtLocation) => {
          return {
            id: eventsAtLocation.locationID,
            latitude: eventsAtLocation.latitude,
            longitude: eventsAtLocation.longitude,
            infoWindowContents: (
              <InfoWindowContents eventsAtLocation={eventsAtLocation} />
            ),
          };
        })}
        openedPinID={openedPinID}
        onPinClick={(locationID) => {
          setSelection({ type: "locationFromMapPin", locationID });
        }}
        onPinClose={() => {
          setSelection(null);
        }}
      />
      <div className="home-sidebar">
        {(() => {
          if (selection == null) {
            return (
              <SidebarOverviewContents
                events={events}
                onSelectEvent={(eventID) => {
                  const locationID = eventIDToLocationID.get(eventID);
                  if (locationID != null) {
                    mapRef.current?.panTo(locationID);
                  }
                  setSelection({ type: "singleEventFromSidebar", eventID });
                }}
                onHoverEvent={(eventID) => {
                  setEventHoveredInSidebar(eventID);
                }}
              />
            );
          } else {
            const eventsToDisplay =
              selection.type === "locationFromMapPin"
                ? locationsByID.get(selection.locationID)!.events
                : events.filter((event) => event.id === selection.eventID);
            return (
              <SidebarDetailContents
                events={eventsToDisplay}
                onBack={() => {
                  setSelection(null);
                }}
              />
            );
          }
        })()}
      </div>
    </div>
  );
}

function InfoWindowContents({
  eventsAtLocation,
}: {
  eventsAtLocation: Location;
}) {
  const { events } = eventsAtLocation;
  return (
    <ul className="map-infowindow-list">
      {events.map((event) => (
        <li key={event.id} className="map-infowindow-list-item">
          {event.date}: <b>{event.title}</b>
        </li>
      ))}
    </ul>
  );
}

function SidebarOverviewContents(props: {
  events: Event[];
  onSelectEvent: (newEventID: string) => void;
  onHoverEvent: (newEventID: string | null) => void;
}): ReactNode {
  const { events, onSelectEvent, onHoverEvent } = props;
  return (
    <>
      <h2>Upcoming open jams</h2>
      {events.map((event) => {
        return (
          <Fragment key={event.id}>
            <h3>
              <button
                type="button"
                className="link-button"
                onClick={() => {
                  onSelectEvent(event.id);
                }}
                onPointerEnter={(e) => {
                  // Keep track of hover only with devices that can actually hover
                  // to avoid triggering confusing browser compatibility behavior.
                  // https://humanwhocodes.com/blog/2012/07/05/ios-has-a-hover-problem/
                  if (e.pointerType === "mouse") {
                    onHoverEvent(event.id);
                  }
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType === "mouse") {
                    onHoverEvent(null);
                  }
                }}
              >
                {event.title}
              </button>
            </h3>
            <p>
              {event.timeRange +
                (event.neighborhood != null ? ", " + event.neighborhood : "")}
            </p>
          </Fragment>
        );
      })}
    </>
  );
}

function SidebarDetailContents(props: {
  events: Event[];
  onBack: () => void;
}): ReactNode {
  const { events, onBack } = props;
  return (
    <>
      <button type="button" className="link-button" onClick={onBack}>
        &lt; all jams
      </button>
      <>
        {events.map((event) => (
          <Fragment key={event.id}>
            <h2>{event.title}</h2>
            <p>{event.timeRange}</p>
            {event.description}
            {event.neighborhood && <p>{event.neighborhood}</p>}
            {event.address && (
              <>
                <p>{displayAddress(event.address)}</p>
                <a href={googleMapsURL(event.address)}>directions</a>
              </>
            )}
          </Fragment>
        ))}
      </>
    </>
  );
}

function groupEventsByLocation(events: Event[]): {
  locationsByID: Map<Location["locationID"], Location>;
  eventIDToLocationID: Map<Event["id"], Location["locationID"]>;
} {
  const locationIDFromEvent = (event: Event): string | null => {
    return event.latitude != null && event.longitude != null
      ? `${event.latitude},${event.longitude}`
      : null;
  };

  const locationsByID = new Map<Location["locationID"], Location>();
  for (const event of events) {
    const { latitude, longitude } = event;
    if (latitude != null && longitude != null) {
      const key = locationIDFromEvent(event);
      if (key != null) {
        let aggregated = locationsByID.get(key);
        if (aggregated === undefined) {
          aggregated = {
            locationID: key,
            events: [],
            latitude,
            longitude,
          };
          locationsByID.set(key, aggregated);
        }
        aggregated.events.push(event);
      }
    }
  }

  const eventIDToLocationID = new Map<Event["id"], Location["locationID"]>(
    [...locationsByID.values()].flatMap((location) =>
      location.events.map((event) => [event.id, location.locationID]),
    ),
  );

  return {
    locationsByID,
    eventIDToLocationID,
  };
}

function googleMapsURL(address: string): string {
  // Per https://developers.google.com/maps/documentation/urls/get-started.
  const url = new URL("https://www.google.com/maps/search/");
  url.searchParams.set("api", "1");
  url.searchParams.set("query", address);
  return url.toString();
}

function displayAddress(address: string): string {
  // Google Calendar returns addresses ending in "USA". Strip that.
  return address.replace(/,\s*USA$/, "");
}
