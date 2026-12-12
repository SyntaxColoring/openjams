"use client";

import {
  AdvancedMarker,
  InfoWindow,
  Map as RGMMap,
  useAdvancedMarkerRef,
  useMap,
  useMapsLibrary,
} from "@vis.gl/react-google-maps";
import {
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
  type Ref,
} from "react";

import { GOOGLE_MAPS_MAP_ID } from "../../constants";

const BOUNDS: Bounds = {
  north: 40.9,
  south: 40.54,
  east: -73.73,
  west: -74.1,
};

interface Props {
  ref?: Ref<PinMapHandle>;
  className: string;
  pins: Pin[];
  openedPinID?: string | null;
  onPinClick?: (pinID: string) => void;
}

interface Pin {
  id: string;
  latitude: number;
  longitude: number;
  infoWindowContents: ReactNode;
}

export interface PinMapHandle {
  panTo: (pinID: string) => void;
}

export function PinMap(props: Props) {
  const { className, pins, openedPinID, onPinClick, ref } = props;

  const id = useId();
  const map = useMap(id);
  useImperativeHandle(ref, () => {
    return {
      panTo: (id: string) => {
        const pin = props.pins.find((pin) => pin.id === id);
        if (pin != null) {
          // TODO: Simultaneous pan and zoom works inconsistently.
          map?.setZoom(15);
          map?.panTo({ lat: pin.latitude, lng: pin.longitude });
        }
      },
    };
  }, [map, props.pins]);

  const [hoveredPin, setHoveredPin] = useState<string | null>(null);

  return (
    <RGMMap
      className={className}
      id={id}
      mapId={GOOGLE_MAPS_MAP_ID}
      defaultBounds={getBounds(pins)}
      restriction={{ latLngBounds: BOUNDS }}
      mapTypeId="roadmap"
      mapTypeControl={false}
      streetViewControl={false}
      reuseMaps
    >
      {pins.map((pin) => (
        <MarkerWithInfoWindow
          key={pin.id}
          position={{ lat: pin.latitude, lng: pin.longitude }}
          onClick={() => onPinClick?.(pin.id)}
          onMouseEnter={() => {
            setHoveredPin(pin.id);
          }}
          onMouseLeave={() => {
            if (hoveredPin === pin.id) {
              setHoveredPin(null);
            }
          }}
          isOpen={pin.id === hoveredPin || pin.id === openedPinID}
          // Show the hovered pin's info window above others.
          infoWindowZIndex={pin.id === hoveredPin ? 1 : undefined}
        >
          {pin.infoWindowContents}
        </MarkerWithInfoWindow>
      ))}
      <TransitLayer />
    </RGMMap>
  );
}

// https://github.com/visgl/react-google-maps/discussions/440
function TransitLayer() {
  const map = useMap();
  const mapsLib = useMapsLibrary("maps");
  useLayoutEffect(() => {
    if (map && mapsLib) {
      const transitLayer = new mapsLib.TransitLayer();
      transitLayer.setMap(map);
      return () => {
        transitLayer.setMap(null);
      };
    }
  }, [map, mapsLib]);
  return <></>;
}

function MarkerWithInfoWindow(
  props: ComponentPropsWithoutRef<typeof AdvancedMarker> & {
    isOpen: boolean;
    infoWindowZIndex?: number;
  },
): ReactNode {
  const { children, isOpen, infoWindowZIndex, ...markerProps } = props;
  const [markerRef, marker] = useAdvancedMarkerRef();
  return (
    <>
      <AdvancedMarker {...markerProps} ref={markerRef} />
      {isOpen && (
        <InfoWindow
          zIndex={infoWindowZIndex}
          disableAutoPan
          shouldFocus={false}
          anchor={marker}
          headerDisabled
        >
          {children}
        </InfoWindow>
      )}
    </>
  );
}

interface Bounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

function getBounds(pins: Pin[]): Bounds {
  if (pins.length > 0) {
    const longitudes = pins.map((p) => p.longitude);
    const latitudes = pins.map((p) => p.latitude);
    return {
      north: Math.max(...latitudes),
      south: Math.min(...latitudes),
      east: Math.max(...longitudes),
      west: Math.min(...longitudes),
    };
  } else {
    return BOUNDS;
  }
}
