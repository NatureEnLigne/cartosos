"use client";

import "maplibre-gl/dist/maplibre-gl.css";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FeatureCollection, Point } from "geojson";
import type { ExpressionSpecification, GeoJSONSource } from "maplibre-gl";
import type { MapRef, MapLayerMouseEvent } from "react-map-gl/maplibre";
import {
  Map as MaplibreMap,
  Layer,
  NavigationControl,
  Popup,
  Source,
} from "react-map-gl/maplibre";

import { StructurePopup } from "@/components/map/StructurePopup";
import { CATEGORIE_COULEURS } from "@/lib/labels";
import { STYLE_URL } from "@/lib/map-style";
import type { Categorie, Structure } from "@/types/structure";

type Bounds = [[number, number], [number, number]];

/** France métropolitaine, Corse comprise. */
const FRANCE_BOUNDS: Bounds = [
  [-5.2, 41.3],
  [9.6, 51.1],
];
const CLUSTER_COLOR = "#445733";

/** Cadrage sur une sélection : on ne zoome pas plus près qu'un département.
 *  La marge du bas, plus large, garde les points hors de la légende. */
const FIT_OPTIONS = {
  padding: { top: 64, right: 64, bottom: 190, left: 64 },
  maxZoom: 9,
};

const SOURCE_ID = "structures";
const CLUSTER_LAYER = "structures-clusters";
const CLUSTER_COUNT_LAYER = "structures-cluster-count";
const POINT_LAYER = "structures-points";
const CLUSTER_HIT_LAYER = "structures-clusters-hit";
const POINT_HIT_LAYER = "structures-points-hit";

const COLOR_EXPR = [
  "match",
  ["get", "categorie"],
  ...Object.entries(CATEGORIE_COULEURS).flat(),
  "#6b7280",
] as unknown as ExpressionSpecification;

const POINT_RADIUS = 8;
const CLUSTER_RADIUS_EXPR: ExpressionSpecification = [
  "step",
  ["get", "point_count"],
  18,
  10,
  24,
  25,
  30,
];

/** Marge ajoutée au rayon visible pour former la cible cliquable. Au doigt
 *  elle porte le point à 44px de diamètre, le minimum recommandé ; à la
 *  souris elle reste discrète pour que le curseur main ne s'allume pas loin
 *  du point. */
const HIT_PADDING = { coarse: 14, fine: 4 };

/** Marge conservée entre l'étiquette et les bords de la carte. */
const POPUP_MARGIN = 12;

type StructureProperties = {
  slug: string;
  categorie: Categorie;
};

type Props = {
  structures: Structure[];
  embed: boolean;
  /** Clé du cadrage demandé (les régions choisies) : quand elle change, la
   *  carte se recadre sur les structures affichées, ou sur la France entière
   *  si la clé est vide. Les autres filtres ne déplacent pas la carte. */
  cadrage: string;
};

function boundsOf(items: Structure[]): Bounds {
  const lngs = items.map((s) => s.lng);
  const lats = items.map((s) => s.lat);
  return [
    [Math.min(...lngs), Math.min(...lats)],
    [Math.max(...lngs), Math.max(...lats)],
  ];
}

export function MapView({ structures, embed, cadrage }: Props) {
  const mapRef = useRef<MapRef | null>(null);
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [hitPadding, setHitPadding] = useState(HIT_PADDING.fine);
  // Un lien partagé avec une région ouvre directement la carte sur elle.
  const [initialBounds] = useState<Bounds>(() =>
    cadrage && structures.length > 0 ? boundsOf(structures) : FRANCE_BOUNDS,
  );
  const dernierCadrage = useRef(cadrage);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: coarse)");
    const sync = () =>
      setHitPadding(mq.matches ? HIT_PADDING.coarse : HIT_PADDING.fine);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (dernierCadrage.current === cadrage) return;
    dernierCadrage.current = cadrage;
    const map = mapRef.current?.getMap();
    if (!map) return;
    const bounds = cadrage && structures.length > 0 ? boundsOf(structures) : FRANCE_BOUNDS;
    map.fitBounds(bounds, { ...FIT_OPTIONS, duration: 600 });
  }, [cadrage, structures]);

  const bySlug = useMemo(() => {
    const m = new Map<string, Structure>();
    for (const s of structures) m.set(s.slug, s);
    return m;
  }, [structures]);

  // Une structure retirée par un filtre ne doit pas laisser son étiquette ouverte.
  const active = activeSlug ? (bySlug.get(activeSlug) ?? null) : null;

  // L'étiquette est ancrée sur les coordonnées du point : près d'un bord,
  // MapLibre la laisse déborder de l'écran. On la mesure une fois peinte et
  // on déplace la carte de ce qui manque. Mesurer plutôt que calculer un
  // décalage à l'avance couvre les quatre ancrages choisis par MapLibre
  // comme le débordement latéral.
  useEffect(() => {
    if (!active) return;
    const map = mapRef.current?.getMap();
    if (!map) return;

    const container = map.getContainer();

    const fit = () => {
      const popup = container.querySelector<HTMLElement>(".cse-popup");
      if (!popup) return;

      const box = container.getBoundingClientRect();
      const rect = popup.getBoundingClientRect();

      let dx = 0;
      if (rect.left < box.left + POPUP_MARGIN) {
        dx = rect.left - (box.left + POPUP_MARGIN);
      } else if (rect.right > box.right - POPUP_MARGIN) {
        dx = rect.right - (box.right - POPUP_MARGIN);
      }

      let dy = 0;
      if (rect.top < box.top + POPUP_MARGIN) {
        dy = rect.top - (box.top + POPUP_MARGIN);
      } else if (rect.bottom > box.bottom - POPUP_MARGIN) {
        dy = rect.bottom - (box.bottom - POPUP_MARGIN);
      }

      if (dx !== 0 || dy !== 0) map.panBy([dx, dy], { duration: 350 });
    };

    // La hauteur de l'étiquette peut encore bouger après la première peinture
    // (chargement de l'image, retour à la ligne d'un titre long). L'observer
    // garde l'étiquette entière à l'écran quand elle grandit après coup.
    let observer: ResizeObserver | null = null;
    const frame = requestAnimationFrame(() => {
      fit();
      const popup = container.querySelector<HTMLElement>(".cse-popup");
      if (!popup) return;
      observer = new ResizeObserver(fit);
      observer.observe(popup);
    });

    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, [active]);

  const data = useMemo<FeatureCollection<Point, StructureProperties>>(
    () => ({
      type: "FeatureCollection",
      features: structures.map((s) => ({
        type: "Feature",
        geometry: { type: "Point", coordinates: [s.lng, s.lat] },
        properties: { slug: s.slug, categorie: s.categorie },
      })),
    }),
    [structures],
  );

  // Seules les couches invisibles sont interrogées : elles portent la cible
  // élargie, les couches de rendu gardent leur taille d'origine.
  const interactiveLayerIds = [CLUSTER_HIT_LAYER, POINT_HIT_LAYER];

  const onClick = useCallback((e: MapLayerMouseEvent) => {
    const feature = e.features?.[0];
    if (!feature) {
      setActiveSlug(null);
      return;
    }

    if (feature.layer?.id === CLUSTER_HIT_LAYER) {
      const clusterId = feature.properties?.cluster_id as number | undefined;
      const map = mapRef.current?.getMap();
      const source = map?.getSource(SOURCE_ID) as GeoJSONSource | undefined;
      if (!map || !source || clusterId == null) return;
      // MapLibre 5 rend une Promise ; la signature à callback des versions
      // précédentes était acceptée sans erreur mais n'appelait jamais rien,
      // ce qui laissait les clusters muets au clic.
      source
        .getClusterExpansionZoom(clusterId)
        .then((zoom) => {
          if (zoom == null) return;
          map.easeTo({
            center: (feature.geometry as Point).coordinates as [number, number],
            zoom,
            duration: 400,
          });
        })
        .catch(() => {});
      return;
    }

    if (feature.layer?.id === POINT_HIT_LAYER) {
      const slug = feature.properties?.slug as string | undefined;
      if (slug) setActiveSlug(slug);
    }
  }, []);

  const onMouseMove = useCallback((e: MapLayerMouseEvent) => {
    const map = mapRef.current?.getMap();
    if (!map) return;
    map.getCanvas().style.cursor =
      e.features && e.features.length > 0 ? "pointer" : "";
  }, []);

  return (
    <div
      role="region"
      aria-label={`Carte des structures SOS Serpents, tortues, grenouilles : ${structures.length} affichées`}
      className="absolute inset-0"
    >
      <MaplibreMap
        ref={mapRef}
        initialViewState={{
          bounds: initialBounds,
          fitBoundsOptions: initialBounds === FRANCE_BOUNDS ? { padding: 24 } : FIT_OPTIONS,
        }}
        mapStyle={STYLE_URL}
        style={{ width: "100%", height: "100%" }}
        interactiveLayerIds={interactiveLayerIds}
        onClick={onClick}
        onMouseMove={onMouseMove}
        attributionControl={{ compact: true }}
      >
        <NavigationControl position="top-right" />

        <Source
          id={SOURCE_ID}
          type="geojson"
          data={data}
          cluster
          clusterMaxZoom={11}
          clusterRadius={40}
        >
          <Layer
            id={CLUSTER_LAYER}
            type="circle"
            filter={["has", "point_count"]}
            paint={{
              "circle-color": CLUSTER_COLOR,
              "circle-opacity": 0.9,
              "circle-stroke-color": "#ffffff",
              "circle-stroke-width": 2,
              "circle-radius": CLUSTER_RADIUS_EXPR,
            }}
          />
          <Layer
            id={CLUSTER_COUNT_LAYER}
            type="symbol"
            filter={["has", "point_count"]}
            layout={{
              "text-field": ["get", "point_count_abbreviated"],
              "text-font": ["Noto Sans Bold"],
              "text-size": 12,
            }}
            paint={{ "text-color": "#ffffff" }}
          />
          <Layer
            id={POINT_LAYER}
            type="circle"
            filter={["!", ["has", "point_count"]]}
            paint={{
              "circle-color": COLOR_EXPR,
              "circle-radius": POINT_RADIUS,
              "circle-stroke-color": "#ffffff",
              "circle-stroke-width": 2,
            }}
          />

          <Layer
            id={CLUSTER_HIT_LAYER}
            type="circle"
            filter={["has", "point_count"]}
            paint={{
              "circle-color": "#000000",
              "circle-opacity": 0,
              "circle-radius": [
                "+",
                CLUSTER_RADIUS_EXPR,
                hitPadding,
              ] as ExpressionSpecification,
            }}
          />
          <Layer
            id={POINT_HIT_LAYER}
            type="circle"
            filter={["!", ["has", "point_count"]]}
            paint={{
              "circle-color": "#000000",
              "circle-opacity": 0,
              "circle-radius": POINT_RADIUS + hitPadding,
            }}
          />
        </Source>

        {active && (
          <Popup
            longitude={active.lng}
            latitude={active.lat}
            onClose={() => setActiveSlug(null)}
            closeOnClick={false}
            offset={20}
            maxWidth="340px"
            className="cse-popup"
          >
            <StructurePopup structure={active} embed={embed} />
          </Popup>
        )}
      </MaplibreMap>
    </div>
  );
}
