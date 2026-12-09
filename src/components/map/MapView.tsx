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

import { ParcoursPopup } from "@/components/map/ParcoursPopup";
import type { ColorMode } from "@/components/map/colorMode";
import { COLOR_EXPRESSIONS } from "@/components/map/colorMode";
import type { ParcoursDerived } from "@/types/parcours";

const HDF_CENTER = { longitude: 2.65, latitude: 50.05, zoom: 7.5 };
const SOURCE_ID = "parcours";
const CLUSTER_LAYER = "parcours-clusters";
const CLUSTER_COUNT_LAYER = "parcours-cluster-count";
const POINT_LAYER = "parcours-points";
const CLUSTER_HIT_LAYER = "parcours-clusters-hit";
const POINT_HIT_LAYER = "parcours-points-hit";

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

type ParcoursProperties = {
  slug: string;
  thematique: ParcoursDerived["thematique"];
  statut: ParcoursDerived["statut"];
  cadre: ParcoursDerived["cadre"];
};

type Props = {
  parcours: ParcoursDerived[];
  colorMode: ColorMode;
};

export function MapView({ parcours, colorMode }: Props) {
  const mapRef = useRef<MapRef | null>(null);
  const [active, setActive] = useState<ParcoursDerived | null>(null);
  const [hitPadding, setHitPadding] = useState(HIT_PADDING.fine);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: coarse)");
    const sync = () =>
      setHitPadding(mq.matches ? HIT_PADDING.coarse : HIT_PADDING.fine);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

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
    // (bascule de police, retour à la ligne d'un nom long). L'observer garde
    // l'étiquette entière à l'écran quand elle grandit après coup.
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

  const bySlug = useMemo(() => {
    const m: Record<string, ParcoursDerived> = {};
    for (const p of parcours) m[p.slug] = p;
    return m;
  }, [parcours]);

  const data = useMemo<FeatureCollection<Point, ParcoursProperties>>(
    () => ({
      type: "FeatureCollection",
      features: parcours.map((p) => ({
        type: "Feature",
        geometry: {
          type: "Point",
          coordinates: [p.etablissement.lng, p.etablissement.lat],
        },
        properties: {
          slug: p.slug,
          thematique: p.thematique,
          statut: p.statut,
          cadre: p.cadre,
        },
      })),
    }),
    [parcours],
  );

  // Seules les couches invisibles sont interrogées : elles portent la cible
  // élargie, les couches de rendu gardent leur taille d'origine.
  const interactiveLayerIds = [CLUSTER_HIT_LAYER, POINT_HIT_LAYER];

  const onClick = useCallback(
    (e: MapLayerMouseEvent) => {
      const feature = e.features?.[0];
      if (!feature) {
        setActive(null);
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
              center: (feature.geometry as Point).coordinates as [
                number,
                number,
              ],
              zoom,
              duration: 400,
            });
          })
          .catch(() => {});
        return;
      }

      if (feature.layer?.id === POINT_HIT_LAYER) {
        const slug = feature.properties?.slug as string | undefined;
        if (!slug) return;
        const p = bySlug[slug];
        if (p) setActive(p);
      }
    },
    [bySlug],
  );

  const colorExpr = COLOR_EXPRESSIONS[colorMode];

  const onMouseMove = useCallback((e: MapLayerMouseEvent) => {
    const map = mapRef.current?.getMap();
    if (!map) return;
    map.getCanvas().style.cursor = e.features && e.features.length > 0 ? "pointer" : "";
  }, []);

  return (
    <div
      role="region"
      aria-label={`Carte des parcours Super-Espèces — ${parcours.length} parcours affichés`}
      className="absolute inset-0"
    >
      <MaplibreMap
        ref={mapRef}
        initialViewState={HDF_CENTER}
        mapStyle="/api/style"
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
          clusterMaxZoom={12}
          clusterRadius={48}
        >
          <Layer
            id={CLUSTER_LAYER}
            type="circle"
            filter={["has", "point_count"]}
            paint={{
              "circle-color": "#217179",
              "circle-opacity": 0.85,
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
            paint={{
              "text-color": "#ffffff",
            }}
          />
          <Layer
            id={POINT_LAYER}
            type="circle"
            filter={["!", ["has", "point_count"]]}
            paint={{
              "circle-color": colorExpr,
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
            longitude={active.etablissement.lng}
            latitude={active.etablissement.lat}
            onClose={() => setActive(null)}
            closeOnClick={false}
            offset={20}
            maxWidth="340px"
            className="cse-popup"
          >
            <ParcoursPopup parcours={active} />
          </Popup>
        )}
      </MaplibreMap>
    </div>
  );
}
