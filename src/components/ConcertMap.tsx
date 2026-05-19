"use client";

import { useEffect, useMemo, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { geocodeLocation } from "@/lib/geocode";
import "leaflet/dist/leaflet.css";

export type MapPin = {
  id: string;
  artist: string;
  city: string;
  state: string;
  venue: string;
  kind: "attended" | "upcoming";
};

function pinIcon(color: string) {
  return L.divIcon({
    className: "",
    html: `<span style="display:block;width:16px;height:16px;background:${color};border:2px solid #fff;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,.35)"></span>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });
}

const GREEN = "#22c55e";
const ORANGE = "#f97316";

export default function ConcertMap({ pins }: { pins: MapPin[] }) {
  const [coords, setCoords] = useState<
    { pin: MapPin; lat: number; lng: number }[]
  >([]);
  const [loading, setLoading] = useState(true);

  const geocodable = useMemo(
    () =>
      pins.filter(
        (p) =>
          p.city.trim() &&
          p.state.trim() &&
          p.city !== "TBD" &&
          p.state !== "TBD"
      ),
    [pins]
  );

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      const results: { pin: MapPin; lat: number; lng: number }[] = [];
      for (const pin of geocodable) {
        const loc = await geocodeLocation(pin.city, pin.state);
        if (loc) results.push({ pin, ...loc });
        await new Promise((r) => setTimeout(r, 250));
      }
      if (!cancelled) {
        setCoords(results);
        setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [geocodable]);

  const center = useMemo(() => {
    if (coords.length === 0) return { lat: 39.8283, lng: -98.5795 };
    const lat =
      coords.reduce((s, c) => s + c.lat, 0) / coords.length;
    const lng =
      coords.reduce((s, c) => s + c.lng, 0) / coords.length;
    return { lat, lng };
  }, [coords]);

  const zoom = coords.length <= 1 ? 6 : 4;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-4 text-sm">
        <span className="flex items-center gap-2">
          <span
            className="inline-block w-4 h-4 rounded-full border-2 border-white shadow"
            style={{ background: GREEN }}
          />
          Attended concert
        </span>
        <span className="flex items-center gap-2">
          <span
            className="inline-block w-4 h-4 rounded-full border-2 border-white shadow"
            style={{ background: ORANGE }}
          />
          Upcoming concert
        </span>
      </div>

      {loading && (
        <p className="text-sm text-base-content/60">Loading map pins…</p>
      )}

      {!loading && geocodable.length === 0 && (
        <p className="text-sm text-base-content/60">
          Add city and state to your concerts to see them on the map.
        </p>
      )}

      <div className="h-[22rem] sm:h-[28rem] rounded-xl overflow-hidden border border-base-300 z-0">
        <MapContainer
          center={[center.lat, center.lng]}
          zoom={zoom}
          scrollWheelZoom
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {coords.map(({ pin, lat, lng }) => (
            <Marker
              key={`${pin.kind}-${pin.id}`}
              position={[lat, lng]}
              icon={pinIcon(pin.kind === "attended" ? GREEN : ORANGE)}
            >
              <Popup>
                <strong>{pin.artist}</strong>
                <br />
                {pin.venue && pin.venue !== "TBD" ? `${pin.venue}, ` : ""}
                {pin.city}, {pin.state}
                <br />
                <span className="text-xs opacity-80">
                  {pin.kind === "attended" ? "Attended" : "Upcoming"}
                </span>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}


