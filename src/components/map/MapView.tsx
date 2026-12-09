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

import { EvenementPopup } from "@/components/map/EvenementPopup";
import { typeColorExpression } from "@/components/map/typeColors";
import { statutOf } from "@/lib/filters";
import { STYLE_URL } from "@/lib/map-style";
import type { EvenementCarte, TypeEvenement } from "@/types/evenement";

/** France métropolitaine, Corse comprise. */
const FRANCE_BOUNDS: [[number, number], [number, number]] = [
  [-5.2, 41.3],
  [9.6, 51.1],
];
const CLUSTER_COLOR = "#1f6b3e";

const SOURCE_ID = "evenements";
const CLUSTER_LAYER = "evenements-clusters";
const CLUSTER_COUNT_LAYER = "evenements-cluster-count";
const POINT_LAYER = "evenements-points";
const CLUSTER_HIT_LAYER = "evenements-clusters-hit";
const POINT_HIT_LAYER = "evenements-points-hit";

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

type EvenementProperties = {
  slug: string;
  type: string;
  passe: boolean;
};

type Props = {
  evenements: EvenementCarte[];
  types: TypeEvenement[];
  today: string;
  embed: boolean;
};

export function MapView({ evenements, types, today, embed }: Props) {
  const mapRef = useRef<MapRef | null>(null);
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [hitPadding, setHitPadding] = useState(HIT_PADDING.fine);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: coarse)");
    const sync = () =>
      setHitPadding(mq.matches ? HIT_PADDING.coarse : HIT_PADDING.fine);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const bySlug = useMemo(() => {
    const m = new Map<string, EvenementCarte>();
    for (const e of evenements) m.set(e.slug, e);
    return m;
  }, [evenements]);

  const typesById = useMemo(
    () => new Map(types.map((t) => [t.id, t])),
    [types],
  );

  // Un événement retiré par un filtre ne doit pas laisser son étiquette ouverte.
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

  const data = useMemo<FeatureCollection<Point, EvenementProperties>>(
    () => ({
      type: "FeatureCollection",
      features: evenements.map((e) => ({
        type: "Feature",
        geometry: { type: "Point", coordinates: [e.lieu.lng, e.lieu.lat] },
        properties: {
          slug: e.slug,
          type: e.type,
          passe: statutOf(e, today) === "passe",
        },
      })),
    }),
    [evenements, today],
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

  const colorExpr = useMemo(() => typeColorExpression(types), [types]);
  // Les événements passés, quand on les affiche, restent lisibles mais en retrait.
  const opacityExpr: ExpressionSpecification = ["case", ["get", "passe"], 0.45, 1];

  return (
    <div
      role="region"
      aria-label={`Carte des événements SOS Serpents, tortues, grenouilles : ${evenements.length} affichés`}
      className="absolute inset-0"
    >
      <MaplibreMap
        ref={mapRef}
        initialViewState={{ bounds: FRANCE_BOUNDS, fitBoundsOptions: { padding: 24 } }}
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
              "circle-color": colorExpr,
              "circle-opacity": opacityExpr,
              "circle-stroke-opacity": opacityExpr,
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
            longitude={active.lieu.lng}
            latitude={active.lieu.lat}
            onClose={() => setActiveSlug(null)}
            closeOnClick={false}
            offset={20}
            maxWidth="340px"
            className="cse-popup"
          >
            <EvenementPopup
              evenement={active}
              type={typesById.get(active.type)}
              statut={statutOf(active, today)}
              embed={embed}
            />
          </Popup>
        )}
      </MaplibreMap>
    </div>
  );
}
