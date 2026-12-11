"use client";

import { useEffect, useRef } from "react";
import "maplibre-gl/dist/maplibre-gl.css";

// OpenFreeMap: free, no key, OpenStreetMap data. Its dark style is repainted in the brand's colours.
const STYLE = "https://tiles.openfreemap.org/styles/dark";

function colour(id: string, type: string): [string, string][] {
  if (type === "background") return [["background-color", "#07171b"]];
  if (id === "water") return [["fill-color", "#0c4149"]];
  if (id === "waterway") return [["line-color", "#0c4149"]];
  if (id === "building") return [["fill-color", "#0f2b31"]];
  if (/^(landuse|landcover)/.test(id)) return [["fill-color", "#0a2024"]];
  if (type === "line" && /motorway/.test(id)) return [["line-color", /casing/.test(id) ? "#07171b" : "#00b4c7"]];
  if (type === "line" && /highway_major/.test(id)) return [["line-color", /casing/.test(id) ? "#07171b" : "#1f7c88"]];
  if (type === "line" && /highway|road/.test(id)) return [["line-color", "#1c474f"]];
  if (type === "symbol") return [["text-color", "#b9cfd3"], ["text-halo-color", "#07171b"]];
  return [];
}

export default function BrandMap({ lat, lng, href, title }: { lat: number; lng: number; href: string; title: string }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current!;
    let map: import("maplibre-gl").Map | undefined, gone = false;
    // the map library is only fetched once the map is close to the screen
    const near = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      const gl = await import("maplibre-gl");
      if (gone) return;
      try {
        map = new gl.Map({
          container: el, style: STYLE, center: [lng, lat], zoom: 14.5,
          scrollZoom: false, dragRotate: false, pitchWithRotate: false, attributionControl: { compact: true },
          cooperativeGestures: matchMedia("(pointer: coarse)").matches, // one finger still scrolls the page
        });
      } catch { return; } // no WebGL: the address beside the map still links to Google Maps
      map.on("style.load", () => {
        for (const layer of map!.getStyle().layers) for (const [prop, value] of colour(layer.id, layer.type)) map!.setPaintProperty(layer.id, prop as "line-color", value);
      });
      const pin = document.createElement("a");
      pin.className = "map-pin";
      pin.href = href;
      pin.target = "_blank";
      pin.rel = "noreferrer";
      pin.setAttribute("aria-label", title);
      pin.innerHTML = '<svg viewBox="0 0 32 42" aria-hidden="true"><path d="M16 0C7.2 0 0 7 0 15.7 0 27.5 16 42 16 42s16-14.500 16-26.300C32 7 24.800 0 16 0Z"/><circle cx="16" cy="15.500" r="6"/></svg>';
      new gl.Marker({ element: pin, anchor: "bottom" }).setLngLat([lng, lat]).addTo(map);
    }, { rootMargin: "400px" });
    near.observe(el);
    return () => { gone = true; near.disconnect(); map?.remove(); };
  }, [lat, lng, href, title]);

  return (
    <figure className="ways-map" data-lenis-prevent-touch="">
      <div ref={box} role="region" aria-label={title} />
      <a className="map-go" href={`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`} target="_blank" rel="noreferrer">Get directions<img src="/img/arrow-up-right.svg" alt="" /></a>
    </figure>
  );
}
