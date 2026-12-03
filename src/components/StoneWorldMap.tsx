"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { geoGraticule10, geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import countries110m from "world-atlas/countries-110m.json";
import {
  EXPORT_LEADERS,
  LOGISTICS_HUBS,
  STONE_ORIGINS,
  TRADE_ROUTES,
  WORKSHOP_ORIGIN,
  type LogisticsHub,
  type RockType,
  type StoneOrigin,
  type StoneOriginCategory,
  type TradeRoute,
  type TransportMode,
} from "../data/stoneOrigins";

type MapStage = "origins" | "logistics";
type CategoryFilter = "all" | StoneOriginCategory;
type RockFilter = "all" | RockType;
type RouteModeFilter = "all" | TransportMode;
type RegionPreset = "world" | "europe" | "south-america" | "asia-africa" | "custom";

interface CameraBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface RegionView {
  id: Exclude<RegionPreset, "custom">;
  label: string;
  box: CameraBox;
}

const REGION_VIEWS: RegionView[] = [
  { id: "world", label: "Cały świat", box: { x: 0, y: 0, w: 1000, h: 520 } },
  { id: "europe", label: "Europa i Śródziemnomorze", box: { x: 430, y: 62, w: 195, h: 125 } },
  { id: "south-america", label: "Ameryka Płd.", box: { x: 255, y: 245, w: 225, h: 175 } },
  { id: "asia-africa", label: "Afryka i Azja", box: { x: 465, y: 145, w: 410, h: 265 } },
];

const ROCK_FILTERS: { id: RockFilter; label: string }[] = [
  { id: "all", label: "Wszystkie skały" },
  { id: "Granit / Dioryt", label: "Granit / Dioryt" },
  { id: "Kwarcyt", label: "Kwarcyt" },
  { id: "Marmur", label: "Marmur" },
  { id: "Onyks / Labradoryt", label: "Onyks / Labradoryt" },
];

function formatCoords([lng, lat]: [number, number]): string {
  const latDir = lat >= 0 ? "N" : "S";
  const lngDir = lng >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(2)}° ${latDir}, ${Math.abs(lng).toFixed(2)}° ${lngDir}`;
}

/** Smooth Catmull-Rom-like quadratic SVG path through projected waypoints */
function buildSmoothCurve(points: [number, number][]): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`;
  if (points.length === 2) {
    return `M ${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)} L ${points[1][0].toFixed(1)} ${points[1][1].toFixed(1)}`;
  }

  let d = `M ${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`;
  for (let i = 1; i < points.length - 1; i++) {
    const xc = (points[i][0] + points[i + 1][0]) / 2;
    const yc = (points[i][1] + points[i + 1][1]) / 2;
    d += ` Q ${points[i][0].toFixed(1)} ${points[i][1].toFixed(1)}, ${xc.toFixed(1)} ${yc.toFixed(1)}`;
  }
  const last = points[points.length - 1];
  d += ` L ${last[0].toFixed(1)} ${last[1].toFixed(1)}`;
  return d;
}

export default function StoneWorldMap() {
  const [stage, setStage] = useState<MapStage>("origins");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [rockFilter, setRockFilter] = useState<RockFilter>("all");
  const [routeModeFilter, setRouteModeFilter] = useState<RouteModeFilter>("all");
  const [regionPreset, setRegionPreset] = useState<RegionPreset>("world");
  const [selectedId, setSelectedId] = useState<string>("calacatta-gold");
  const [selectedRouteId, setSelectedRouteId] = useState<string>("sea-india-eu");
  const [selectedHubId, setSelectedHubId] = useState<string | null>(null);
  const [highlightedCountryIso, setHighlightedCountryIso] = useState<string>("380");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [hoveredHubId, setHoveredHubId] = useState<string | null>(null);
  const [replayNonce, setReplayNonce] = useState<number>(0);
  const [markerScale, setMarkerScale] = useState<number>(1);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const cameraRef = useRef<CameraBox>({ x: 0, y: 0, w: 1000, h: 520 });

  const { countryPaths, graticulePath, projection } = useMemo(() => {
    const topology = countries110m as unknown as Topology<{
      countries: GeometryCollection;
    }>;
    const geojson = feature(topology, topology.objects.countries);
    const proj = geoNaturalEarth1().fitExtent(
      [
        [18, 18],
        [982, 502],
      ],
      geojson
    );
    const pathGen = geoPath(proj);
    const paths = geojson.features.map((f, idx) => ({
      id: String(f.id ?? idx).padStart(3, "0"),
      d: pathGen(f) ?? "",
    }));
    const grat = pathGen(geoGraticule10()) ?? "";
    return { countryPaths: paths, graticulePath: grat, projection: proj };
  }, []);

  // Precompute smooth SVG paths for every sea & rail trade route
  const projectedRoutes = useMemo(() => {
    return TRADE_ROUTES.map((route) => {
      const pts = route.waypoints
        .map((coord) => projection(coord))
        .filter((p): p is [number, number] => p !== null);
      return {
        ...route,
        pathD: buildSmoothCurve(pts),
        points: pts,
      };
    });
  }, [projection]);

  const filteredStones = useMemo(() => {
    return STONE_ORIGINS.filter((stone) => {
      const catOk = categoryFilter === "all" || stone.category === categoryFilter;
      const rockOk = rockFilter === "all" || stone.rockType === rockFilter;
      return catOk && rockOk;
    });
  }, [categoryFilter, rockFilter]);

  const visibleRoutes = useMemo(() => {
    if (routeModeFilter === "all") return projectedRoutes;
    return projectedRoutes.filter((r) => r.mode === routeModeFilter);
  }, [projectedRoutes, routeModeFilter]);

  const activeStone: StoneOrigin = useMemo(() => {
    return (
      filteredStones.find((s) => s.id === selectedId) ??
      STONE_ORIGINS.find((s) => s.id === selectedId) ??
      filteredStones[0] ??
      STONE_ORIGINS[0]
    );
  }, [filteredStones, selectedId]);

  const activeRoute: TradeRoute = useMemo(() => {
    return (
      visibleRoutes.find((r) => r.id === selectedRouteId) ??
      TRADE_ROUTES.find((r) => r.id === selectedRouteId) ??
      visibleRoutes[0] ??
      TRADE_ROUTES[0]
    );
  }, [visibleRoutes, selectedRouteId]);

  const activeHub: LogisticsHub | null = useMemo(() => {
    if (!selectedHubId) return null;
    return LOGISTICS_HUBS.find((h) => h.id === selectedHubId) ?? null;
  }, [selectedHubId]);

  const workshopXY = projection(WORKSHOP_ORIGIN.coordinates) ?? [535, 110];

  // GSAP cinematic camera tweening
  const animateCameraTo = (target: CameraBox, preset: RegionPreset) => {
    setRegionPreset(preset);
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const nextScale = Math.max(0.28, Math.min(1, target.w / 1000));

    if (prefersReduced || !svgRef.current) {
      cameraRef.current = { ...target };
      svgRef.current?.setAttribute(
        "viewBox",
        `${target.x} ${target.y} ${target.w} ${target.h}`
      );
      setMarkerScale(nextScale);
      return;
    }

    gsap.killTweensOf(cameraRef.current);
    gsap.to(cameraRef.current, {
      x: target.x,
      y: target.y,
      w: target.w,
      h: target.h,
      duration: 0.85,
      ease: "power3.inOut",
      onUpdate: () => {
        const c = cameraRef.current;
        svgRef.current?.setAttribute(
          "viewBox",
          `${c.x.toFixed(2)} ${c.y.toFixed(2)} ${c.w.toFixed(2)} ${c.h.toFixed(2)}`
        );
      },
      onComplete: () => {
        setMarkerScale(nextScale);
      },
    });
    // Also update marker scale midway for crisp feel
    setMarkerScale(nextScale);
  };

  useEffect(() => {
    setHighlightedCountryIso(activeStone.countryIso);
  }, [activeStone]);

  const handleSelectRegion = (id: Exclude<RegionPreset, "custom">) => {
    const found = REGION_VIEWS.find((r) => r.id === id) ?? REGION_VIEWS[0];
    animateCameraTo(found.box, id);
  };

  const handleFocusOnStone = (stone: StoneOrigin) => {
    const xy = projection(stone.coordinates);
    if (!xy) return;
    const w = 230;
    const h = 120;
    const x = Math.max(0, Math.min(1000 - w, xy[0] - w / 2));
    const y = Math.max(0, Math.min(520 - h, xy[1] - h / 2));
    animateCameraTo({ x, y, w, h }, "custom");
  };

  const handleSelectStone = (stone: StoneOrigin) => {
    setSelectedId(stone.id);
    setSelectedHubId(null);
    setSelectedRouteId(stone.routeId);
    setHighlightedCountryIso(stone.countryIso);
  };

  const handleSwitchStage = (nextStage: MapStage) => {
    setStage(nextStage);
    setSelectedHubId(null);
    if (nextStage === "logistics") {
      setSelectedRouteId(activeStone.routeId);
      setReplayNonce((n) => n + 1);
      animateCameraTo(REGION_VIEWS[0].box, "world");
    }
  };

  const handleJumpToStoneRoute = (stone: StoneOrigin) => {
    setSelectedId(stone.id);
    setSelectedRouteId(stone.routeId);
    setSelectedHubId(null);
    setRouteModeFilter("all");
    setStage("logistics");
    setReplayNonce((n) => n + 1);
    animateCameraTo(REGION_VIEWS[0].box, "world");
  };

  const handleReplayRoute = () => {
    setReplayNonce((n) => n + 1);
    animateCameraTo(REGION_VIEWS[0].box, "world");
  };

  const ms = markerScale;

  return (
    <section className="bg-limestone pb-24 pt-10 md:pt-14">
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        {/* === PRZEŁĄCZNIK ETAPÓW (ETAP 1: ZŁOŻA | ETAP 2: SZLAKI I EKSPORT) === */}
        <div className="mb-8 grid grid-cols-1 gap-3 md:grid-cols-2">
          <button
            type="button"
            onClick={() => handleSwitchStage("origins")}
            className={`group flex cursor-pointer items-center justify-between border p-5 text-left transition-all duration-300 ${
              stage === "origins"
                ? "border-graphite bg-graphite text-limestone shadow-md"
                : "border-hairline bg-limestone-alt text-graphite hover:border-graphite/40"
            }`}
          >
            <div>
              <p
                className={`text-[10px] font-semibold tracking-[0.2em] uppercase ${
                  stage === "origins" ? "text-bronze" : "text-sage"
                }`}
              >
                Etap 01 · Geologia i kamieniołomy
              </p>
              <p className="mt-1 font-serif text-2xl">
                Miejsca wydobycia na świecie
              </p>
              <p
                className={`mt-1 text-xs ${
                  stage === "origins" ? "text-limestone/75" : "text-graphite-muted"
                }`}
              >
                16 złóż: wzornik Rygas + najcenniejsze kamienie świata
              </p>
            </div>
            <span
              className={`ml-4 flex h-9 w-9 shrink-0 items-center justify-center border text-xs font-semibold ${
                stage === "origins"
                  ? "border-limestone/30 bg-limestone/10 text-limestone"
                  : "border-hairline bg-limestone text-graphite-muted group-hover:text-graphite"
              }`}
            >
              01
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleSwitchStage("logistics")}
            className={`group flex cursor-pointer items-center justify-between border p-5 text-left transition-all duration-300 ${
              stage === "logistics"
                ? "border-graphite bg-graphite text-limestone shadow-md"
                : "border-hairline bg-limestone-alt text-graphite hover:border-graphite/40"
            }`}
          >
            <div>
              <p
                className={`text-[10px] font-semibold tracking-[0.2em] uppercase ${
                  stage === "logistics" ? "text-bronze" : "text-sage"
                }`}
              >
                Etap 02 · Globalna logistyka & eksport
              </p>
              <p className="mt-1 font-serif text-2xl">
                Szlaki kontenerowców i pociągów do Europy
              </p>
              <p
                className={`mt-1 text-xs ${
                  stage === "logistics" ? "text-limestone/75" : "text-graphite-muted"
                }`}
              >
                Porty ARA, Gdańsk, Carrara, Małaszewicze + liderzy eksportu
              </p>
            </div>
            <span
              className={`ml-4 flex h-9 w-9 shrink-0 items-center justify-center border text-xs font-semibold ${
                stage === "logistics"
                  ? "border-limestone/30 bg-limestone/10 text-limestone"
                  : "border-hairline bg-limestone text-graphite-muted group-hover:text-graphite"
              }`}
            >
              02
            </span>
          </button>
        </div>

        {/* === PASEK FILTRÓW (ADAPTACYJNY DO ETAPU) === */}
        {stage === "origins" ? (
          <div className="mb-8 flex flex-col gap-4 border-y border-hairline py-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: "all" as const, label: `Wszystkie złoża (${STONE_ORIGINS.length})` },
                {
                  id: "rygas" as const,
                  label: `Wzornik Rygas (${STONE_ORIGINS.filter((s) => s.category === "rygas").length})`,
                },
                {
                  id: "precious" as const,
                  label: `Najcenniejsze na świecie (${STONE_ORIGINS.filter((s) => s.category === "precious").length})`,
                },
              ].map((tab) => {
                const active = categoryFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCategoryFilter(tab.id)}
                    className={`cursor-pointer border px-4 py-2 text-[11px] font-medium tracking-[0.14em] uppercase transition-colors ${
                      active
                        ? "border-graphite bg-graphite text-limestone"
                        : "border-hairline bg-limestone text-graphite-muted hover:border-graphite/40 hover:text-graphite"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {ROCK_FILTERS.map((rf) => {
                const active = rockFilter === rf.id;
                return (
                  <button
                    key={rf.id}
                    type="button"
                    onClick={() => setRockFilter(rf.id)}
                    className={`cursor-pointer px-3 py-1.5 text-[11px] tracking-[0.12em] uppercase transition-colors ${
                      active
                        ? "bg-sage text-limestone"
                        : "bg-limestone-alt text-graphite-muted hover:text-graphite"
                    }`}
                  >
                    {rf.label}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="mb-8 flex flex-col gap-4 border-y border-hairline py-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: "all" as const, label: `Wszystkie szlaki (${TRADE_ROUTES.length})` },
                {
                  id: "sea" as const,
                  label: `Kontenerowce — Morze (${TRADE_ROUTES.filter((r) => r.mode === "sea").length})`,
                },
                {
                  id: "rail" as const,
                  label: `Kolej — Jedwabny Szlak i UE (${TRADE_ROUTES.filter((r) => r.mode === "rail").length})`,
                },
              ].map((tab) => {
                const active = routeModeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setRouteModeFilter(tab.id);
                      setReplayNonce((n) => n + 1);
                    }}
                    className={`cursor-pointer border px-4 py-2 text-[11px] font-medium tracking-[0.14em] uppercase transition-colors ${
                      active
                        ? "border-graphite bg-graphite text-limestone"
                        : "border-hairline bg-limestone text-graphite-muted hover:border-graphite/40 hover:text-graphite"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleReplayRoute}
              className="inline-flex cursor-pointer items-center gap-2 border border-sage bg-sage px-4 py-2 text-[11px] font-medium tracking-[0.14em] uppercase text-limestone transition-colors hover:bg-sage-dark"
            >
              <span>↻</span> Odtwórz animację szlaków
            </button>
          </div>
        )}

        {/* === GŁÓWNY UKŁAD: MAPA (8 KOLUMN) + PANEL INSPEKTORA (4 KOLUMNY) === */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* LEWA KOLUMNA: INTERAKTYWNA MAPA ŚWIATA */}
          <div className="lg:col-span-8">
            <div className="border border-hairline bg-limestone-alt shadow-sm">
              {/* Pasek narzędzi mapy (Kamera GSAP + Legenda) */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline bg-limestone px-4 py-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {REGION_VIEWS.map((rv) => {
                    const active = regionPreset === rv.id;
                    return (
                      <button
                        key={rv.id}
                        type="button"
                        onClick={() => handleSelectRegion(rv.id)}
                        className={`cursor-pointer px-3 py-1.5 text-[10px] font-medium tracking-[0.14em] uppercase transition-colors ${active
                          ? "bg-sage text-limestone"
                          : "border border-hairline bg-limestone-alt text-graphite-muted hover:text-graphite"
                          }`}
                      >
                        {rv.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-4 text-[10px] tracking-[0.12em] uppercase text-graphite-muted">
                  {stage === "origins" ? (
                    <>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-sage ring-1 ring-graphite/30" />
                        Wzornik Rygas
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-bronze ring-1 ring-graphite/30" />
                        Najcenniejsze
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-0.5 w-4 bg-[#2E5D6B]" />
                        Kontenerowiec
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-0.5 w-4 border-b-2 border-dashed border-[#B46A32]" />
                        Kolej
                      </span>
                    </>
                  )}
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rotate-45 bg-[#FF0000]" />
                    Pasiecznik 2
                  </span>
                </div>
              </div>

              {/* PŁÓTNO SVG MAPY */}
              <div className="relative aspect-[1000/520] w-full overflow-hidden bg-[#EAE3D5]">
                {/* Subtelny znacznik atlasowy w rogu */}
                <div className="pointer-events-none absolute left-3 top-3 z-10 border border-hairline/80 bg-limestone/85 px-2.5 py-1 text-[9px] font-medium tracking-[0.18em] uppercase text-graphite-muted backdrop-blur-xs">
                  {stage === "origins"
                    ? "Natural Earth · Atlas złóż"
                    : "Korytarze 20'DC · Morze & Kolej"}
                </div>

                <svg
                  ref={svgRef}
                  viewBox="0 0 1000 520"
                  className="h-full w-full select-none"
                  role="img"
                  aria-label="Wirtualna mapa złóż kamieni naturalnych oraz szlaków morskich i kolejowych do Europy"
                >
                  <defs>
                    <radialGradient id="oceanVignette" cx="50%" cy="48%" r="65%">
                      <stop offset="0%" stopColor="#F3EDE1" />
                      <stop offset="100%" stopColor="#E1D8C6" />
                    </radialGradient>
                    <filter id="routeGlow" x="-20%" y="-20%" width="140%" height="140%">
                      <feGaussianBlur stdDeviation="2.2" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  {/* Tło oceanu z delikatną winietą */}
                  <rect x="0" y="0" width="1000" height="520" fill="url(#oceanVignette)" />

                  {/* Siatka geograficzna */}
                  <path
                    d={graticulePath}
                    fill="none"
                    stroke="#D6CCB9"
                    strokeWidth={0.5 * ms}
                    strokeDasharray={`${2.2 * ms} ${2.2 * ms}`}
                  />

                  {/* Kontynenty i granice państw z podświetleniem aktywnego kraju */}
                  <g>
                    {countryPaths.map((c) => {
                      const isCountryActive = c.id === highlightedCountryIso;
                      return (
                        <path
                          key={c.id}
                          d={c.d}
                          fill={isCountryActive ? "#DFD4BE" : "#FEFBF7"}
                          stroke={isCountryActive ? "#9E8259" : "#CFC6B7"}
                          strokeWidth={(isCountryActive ? 0.95 : 0.55) * ms}
                          className="transition-colors duration-300 hover:fill-[#F6EFE2]"
                        />
                      );
                    })}
                  </g>

                  {/* === WARSTWA ETAPU 2: SZLAKI MORSKIE I KOLEJOWE === */}
                  {stage === "logistics" && (
                    <g key={`routes-${replayNonce}-${routeModeFilter}`}>
                      {visibleRoutes.map((route, idx) => {
                        const isSelected = activeRoute.id === route.id && !activeHub;
                        const isSea = route.mode === "sea";
                        const strokeColor = isSea ? "#2E5D6B" : "#B46A32";
                        const pathElementId = `trade-route-path-${route.id}-${replayNonce}`;
                        const durationSec = isSea ? 7.5 + idx * 0.6 : 5.5 + idx * 0.5;

                        return (
                          <g
                            key={route.id}
                            className="cursor-pointer"
                            onClick={() => {
                              setSelectedHubId(null);
                              setSelectedRouteId(route.id);
                            }}
                          >
                            {/* Niewidoczny szeroki pas do łatwego kliknięcia */}
                            <path
                              d={route.pathD}
                              fill="none"
                              stroke="transparent"
                              strokeWidth={14 * ms}
                            />

                            {/* Bazowa linia rysująca się animacją (route-draw-in) */}
                            <path
                              id={pathElementId}
                              d={route.pathD}
                              fill="none"
                              stroke={strokeColor}
                              strokeWidth={(isSelected ? 2.6 : 1.35) * ms}
                              strokeLinecap="round"
                              opacity={isSelected ? 0.92 : 0.34}
                              filter={isSelected ? "url(#routeGlow)" : undefined}
                              className="route-draw-in transition-opacity duration-300"
                            />

                            {/* Animowany strumień przerywany dla aktywnej trasy */}
                            {isSelected && (
                              <path
                                d={route.pathD}
                                fill="none"
                                stroke="#FEFBF7"
                                strokeWidth={1.1 * ms}
                                strokeDasharray={
                                  isSea ? `${5 * ms} ${7 * ms}` : `${3 * ms} ${4 * ms}`
                                }
                                opacity={0.85}
                                className="route-flow-active pointer-events-none"
                              />
                            )}

                            {/* Ruchomy punkt transportu (kontenerowiec / pociąg) */}
                            <circle
                              r={(isSelected ? 4.4 : 2.8) * ms}
                              fill={isSelected ? "#FEFBF7" : strokeColor}
                              stroke={strokeColor}
                              strokeWidth={1.5 * ms}
                              filter={isSelected ? "url(#routeGlow)" : undefined}
                              className="pointer-events-none"
                            >
                              <animateMotion
                                dur={`${durationSec}s`}
                                repeatCount="indefinite"
                                rotate="auto"
                              >
                                <mpath href={`#${pathElementId}`} />
                              </animateMotion>
                            </circle>

                            {/* Drugi statek/pociąg przesunięty w fazie dla aktywnej trasy */}
                            {isSelected && (
                              <circle
                                r={3.2 * ms}
                                fill={strokeColor}
                                stroke="#FEFBF7"
                                strokeWidth={1.1 * ms}
                                className="pointer-events-none"
                              >
                                <animateMotion
                                  dur={`${durationSec}s`}
                                  begin={`${(durationSec / 2).toFixed(1)}s`}
                                  repeatCount="indefinite"
                                >
                                  <mpath href={`#${pathElementId}`} />
                                </animateMotion>
                              </circle>
                            )}
                          </g>
                        );
                      })}

                      {/* Huby logistyczne: Porty morskie i suche porty kolejowe */}
                      {LOGISTICS_HUBS.map((hub) => {
                        const xy = projection(hub.coordinates);
                        if (!xy) return null;
                        const isSelected = selectedHubId === hub.id;
                        const isHovered = hoveredHubId === hub.id;
                        const isOnActiveRoute = activeRoute.hubs.includes(hub.id);
                        const hubColor = hub.type === "seaport" ? "#2E5D6B" : "#B46A32";

                        return (
                          <g
                            key={hub.id}
                            transform={`translate(${xy[0]}, ${xy[1]})`}
                            className="cursor-pointer"
                            onClick={() => setSelectedHubId(hub.id)}
                            onMouseEnter={() => setHoveredHubId(hub.id)}
                            onMouseLeave={() => setHoveredHubId(null)}
                            role="button"
                            tabIndex={0}
                            aria-label={`${hub.name} — ${hub.role}`}
                          >
                            <circle r={12 * ms} fill="transparent" />
                            {(isSelected || isOnActiveRoute) && (
                              <circle
                                r={8.5 * ms}
                                fill="none"
                                stroke={hubColor}
                                strokeWidth={1.1 * ms}
                                className="quarry-ripple"
                              />
                            )}
                            <rect
                              x={-4.2 * ms}
                              y={-4.2 * ms}
                              width={8.4 * ms}
                              height={8.4 * ms}
                              rx={hub.type === "seaport" ? 4.2 * ms : 1.2 * ms}
                              fill={isSelected ? "#2C2F2B" : hubColor}
                              stroke="#FEFBF7"
                              strokeWidth={1.4 * ms}
                            />
                            {(isSelected || isHovered) && (
                              <g
                                transform={`translate(${8 * ms}, ${3 * ms})`}
                                className="pointer-events-none"
                              >
                                <rect
                                  x={-2 * ms}
                                  y={-10 * ms}
                                  width={(hub.name.length * 5.4 + 12) * ms}
                                  height={14 * ms}
                                  rx={1.5 * ms}
                                  fill="#2C2F2B"
                                />
                                <text
                                  x={4 * ms}
                                  y={0}
                                  fontSize={8.2 * ms}
                                  fontWeight="600"
                                  fill="#FEFBF7"
                                  className="font-sans"
                                >
                                  {hub.name}
                                </text>
                              </g>
                            )}
                          </g>
                        );
                      })}
                    </g>
                  )}

                  {/* === PUNKT DOCELOWY: PRACOWNIA PASIECZNIK 2 (RYGAS) === */}
                  <g
                    transform={`translate(${workshopXY[0]}, ${workshopXY[1]})`}
                    className="pointer-events-none"
                  >
                    <circle
                      r={9 * ms}
                      fill="none"
                      stroke="#FF0000"
                      strokeWidth={1.1 * ms}
                      className="quarry-ripple"
                    />
                    <rect
                      x={-4.2 * ms}
                      y={-4.2 * ms}
                      width={8.4 * ms}
                      height={8.4 * ms}
                      transform="rotate(45)"
                      fill="#FF0000"
                      stroke="#FEFBF7"
                      strokeWidth={1.3 * ms}
                    />
                    {regionPreset === "europe" && (
                      <text
                        x={9 * ms}
                        y={-6 * ms}
                        fontSize={9.5 * ms}
                        fontWeight="600"
                        fill="#990000"
                        className="font-sans uppercase tracking-wider"
                      >
                        Pasiecznik 2 (Rygas)
                      </text>
                    )}
                  </g>

                  {/* === PUNKTY ZŁÓŻ KAMIENIA (AKTYWNY RENDEROWANY NA WIERZCHU) === */}
                  {[...filteredStones]
                    .sort((a, b) => {
                      const aRank = activeStone.id === a.id ? 2 : hoveredId === a.id ? 1 : 0;
                      const bRank = activeStone.id === b.id ? 2 : hoveredId === b.id ? 1 : 0;
                      return aRank - bRank;
                    })
                    .map((stone) => {
                      const xy = projection(stone.coordinates);
                      if (!xy) return null;
                      const isSelected = activeStone.id === stone.id && !activeHub;
                      const isHovered = hoveredId === stone.id;
                      const fillColor = stone.category === "rygas" ? "#707458" : "#9E8259";
                      const dimmed = stage === "logistics" && !activeRoute.stoneIds.includes(stone.id) && !isSelected;
                      const baseR = (isSelected ? 6.4 : stage === "logistics" ? 3.8 : 5) * ms;

                      return (
                        <g
                          key={stone.id}
                          transform={`translate(${xy[0]}, ${xy[1]})`}
                          className="cursor-pointer"
                          opacity={dimmed ? 0.45 : 1}
                          onClick={() => handleSelectStone(stone)}
                          onMouseEnter={() => setHoveredId(stone.id)}
                          onMouseLeave={() => setHoveredId(null)}
                          role="button"
                          tabIndex={0}
                          aria-label={`${stone.name} — ${stone.country}`}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              handleSelectStone(stone);
                            }
                          }}
                        >
                          <circle r={13 * ms} fill="transparent" />

                          {/* Pulsujący radar dla aktywnego złoża */}
                          {isSelected && stage === "origins" && (
                            <>
                              <circle
                                r={8 * ms}
                                fill="none"
                                stroke={fillColor}
                                strokeWidth={1.3 * ms}
                                className="quarry-ripple"
                              />
                              <circle
                                r={8 * ms}
                                fill="none"
                                stroke={fillColor}
                                strokeWidth={1.0 * ms}
                                className="quarry-ripple-delayed"
                              />
                            </>
                          )}

                          {(isSelected || isHovered) && (
                            <circle
                              r={10.5 * ms}
                              fill={fillColor}
                              opacity={isSelected ? 0.22 : 0.14}
                            />
                          )}

                          <circle
                            r={baseR}
                            fill={fillColor}
                            stroke={isSelected ? "#2C2F2B" : "#FEFBF7"}
                            strokeWidth={(isSelected ? 2 : 1.4) * ms}
                          />

                          {(isSelected || isHovered) && (
                            <g
                              transform={`translate(${8 * ms}, ${3 * ms})`}
                              className="pointer-events-none"
                            >
                              <rect
                                x={-2 * ms}
                                y={-10 * ms}
                                width={(stone.name.length * 5.6 + 12) * ms}
                                height={14 * ms}
                                rx={1.5 * ms}
                                fill={isSelected ? "#2C2F2B" : "rgba(254, 251, 247, 0.94)"}
                                stroke={isSelected ? "#2C2F2B" : "#D9D0C1"}
                                strokeWidth={0.6 * ms}
                              />
                              <text
                                x={4 * ms}
                                y={0}
                                fontSize={8.5 * ms}
                                fontWeight="600"
                                fill={isSelected ? "#FEFBF7" : "#2C2F2B"}
                                className="font-sans"
                              >
                                {stone.name}
                              </text>
                            </g>
                          )}
                        </g>
                      );
                    })}
                </svg>
              </div>

              {/* Stopka mapy */}
              <div className="flex flex-col gap-2 border-t border-hairline bg-limestone px-5 py-3.5 text-xs text-graphite-muted sm:flex-row sm:items-center sm:justify-between">
                {stage === "origins" ? (
                  <>
                    <p>
                      <span className="font-semibold uppercase tracking-[0.12em] text-sage">
                        Etap 1 · Złoża:
                      </span>{" "}
                      Kliknij kamieniołom na mapie lub użyj przybliżenia, aby obejrzeć szczegóły.
                    </p>
                    <button
                      type="button"
                      onClick={() => handleSwitchStage("logistics")}
                      className="cursor-pointer text-left text-[11px] font-semibold tracking-[0.12em] uppercase text-graphite underline underline-offset-4 hover:text-sage sm:text-right"
                    >
                      Przejdź do Etapu 2: Szlaki dostaw →
                    </button>
                  </>
                ) : (
                  <>
                    <p>
                      <span className="font-semibold uppercase tracking-[0.12em] text-bronze">
                        Etap 2 · Logistyka:
                      </span>{" "}
                      Kliknij dowolny szlak, port lub terminal kolejowy (Małaszewicze, Rotterdam, Gdańsk).
                    </p>
                    <span className="text-[11px] italic">
                      Kontenery 20&apos;DC (limit wagi 21–22 t)
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* === PRAWA KOLUMNA: INSPEKTOR ZŁOŻA LUB LOGISTYKI === */}
          <aside className="lg:col-span-4">
            {stage === "origins" ? (
              <div
                key={`origin-${activeStone.id}`}
                className="map-panel-reveal flex h-full flex-col justify-between border border-hairline bg-limestone p-6 md:p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-block px-2.5 py-1 text-[10px] font-semibold tracking-[0.16em] uppercase ${
                        activeStone.category === "rygas"
                          ? "bg-sage/15 text-sage-dark"
                          : "bg-bronze/15 text-graphite"
                      }`}
                    >
                      {activeStone.rarityLabel}
                    </span>
                    <span className="text-[10px] tracking-[0.14em] uppercase text-graphite-muted">
                      {activeStone.rockType}
                    </span>
                  </div>

                  {/* Podgląd tekstury z subtelnym ruchem Ken Burns */}
                  <div className="relative mt-4 aspect-[16/10] w-full overflow-hidden border border-hairline bg-limestone-alt">
                    {activeStone.image ? (
                      <img
                        src={activeStone.image}
                        alt={`${activeStone.name} — ${activeStone.country}`}
                        className="stone-preview-drift h-full w-full object-cover"
                      />
                    ) : (
                      <div
                        className="stone-preview-drift h-full w-full"
                        style={{ background: activeStone.swatchStyle }}
                      />
                    )}
                    <div className="absolute bottom-2.5 left-2.5 border border-limestone/30 bg-graphite/80 px-2.5 py-1 text-[10px] tracking-[0.14em] uppercase text-limestone backdrop-blur-xs">
                      {activeStone.country}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleFocusOnStone(activeStone)}
                      className="absolute right-2.5 top-2.5 cursor-pointer border border-limestone/30 bg-graphite/80 px-2.5 py-1 text-[10px] tracking-[0.12em] uppercase text-limestone backdrop-blur-xs transition-colors hover:bg-sage"
                    >
                      Przybliż złoże ⊕
                    </button>
                  </div>

                  <h2 className="mt-5 font-serif text-3xl leading-[1.1] text-graphite">
                    {activeStone.name}
                  </h2>
                  <p className="mt-1.5 text-xs font-medium tracking-[0.08em] uppercase text-sage">
                    {activeStone.region}
                  </p>
                  <p className="mt-1 tabular-nums text-[11px] text-graphite-muted">
                    {formatCoords(activeStone.coordinates)}
                  </p>

                  {/* Mini-telemetria podróży do Pasiecznika */}
                  <div className="mt-4 grid grid-cols-2 gap-2 border border-hairline bg-limestone-alt p-3">
                    <div>
                      <p className="text-[9px] font-semibold tracking-[0.14em] uppercase text-graphite-muted">
                        Dystans do pracowni
                      </p>
                      <p className="mt-0.5 tabular-nums text-sm font-semibold text-graphite">
                        ~{activeStone.distanceKm.toLocaleString("pl-PL")} km
                      </p>
                    </div>
                    <div>
                      <p className="text-[9px] font-semibold tracking-[0.14em] uppercase text-graphite-muted">
                        Transport
                      </p>
                      <p className="mt-0.5 truncate text-xs font-medium text-sage-dark">
                        {activeStone.transportBadge}
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-graphite-muted">
                    {activeStone.description}
                  </p>

                  <div className="mt-4 border-t border-hairline pt-4">
                    <p className="text-[10px] font-semibold tracking-[0.16em] uppercase text-graphite-muted">
                      Półka / klasa
                    </p>
                    <p className="mt-1 text-sm font-medium text-graphite">
                      {activeStone.priceTier}
                    </p>
                  </div>

                  <ul className="mt-4 space-y-2 border-t border-hairline pt-4">
                    {activeStone.highlights.map((h) => (
                      <li
                        key={h}
                        className="flex items-start gap-2.5 text-xs leading-relaxed text-graphite"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-sage" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 space-y-2.5 border-t border-hairline pt-5">
                  <button
                    type="button"
                    onClick={() => handleJumpToStoneRoute(activeStone)}
                    className="block w-full cursor-pointer border border-graphite bg-graphite px-5 py-3 text-center text-[11px] font-medium tracking-[0.16em] uppercase text-limestone transition-colors hover:bg-sage hover:border-sage"
                  >
                    Śledź drogę do Europy (Etap 2) →
                  </button>
                  {activeStone.graniteId ? (
                    <a
                      href="/#wycena"
                      className="block w-full border border-sage px-5 py-2.5 text-center text-[11px] font-medium tracking-[0.16em] uppercase text-sage-dark transition-colors hover:bg-sage hover:text-limestone"
                    >
                      Wycenić ten granit w kalkulatorze
                    </a>
                  ) : (
                    <a
                      href="/#kontakt"
                      className="block w-full border border-hairline px-5 py-2.5 text-center text-[11px] font-medium tracking-[0.16em] uppercase text-graphite transition-colors hover:border-graphite"
                    >
                      Zapytaj o dostępność na zamówienie
                    </a>
                  )}
                </div>
              </div>
            ) : activeHub ? (
              /* INSPEKTOR HUBU (PORTU MORSKIEGO / TERMINALU KOLEJOWEGO) */
              <div
                key={`hub-${activeHub.id}`}
                className="map-panel-reveal flex h-full flex-col justify-between border border-hairline bg-limestone p-6 md:p-7"
              >
                <div>
                  <span
                    className={`inline-block px-2.5 py-1 text-[10px] font-semibold tracking-[0.16em] uppercase ${
                      activeHub.type === "seaport"
                        ? "bg-[#2E5D6B]/15 text-[#2E5D6B]"
                        : "bg-[#B46A32]/15 text-[#8A4D1F]"
                    }`}
                  >
                    {activeHub.type === "seaport"
                      ? "Port morski · Kontenery 20'DC"
                      : "Hub kolejowy · Intermodal"}
                  </span>

                  <h2 className="mt-4 font-serif text-3xl leading-[1.1] text-graphite">
                    {activeHub.name}
                  </h2>
                  <p className="mt-1.5 text-xs font-medium tracking-[0.08em] uppercase text-sage">
                    {activeHub.country} · {activeHub.role}
                  </p>
                  <p className="mt-1 tabular-nums text-[11px] text-graphite-muted">
                    {formatCoords(activeHub.coordinates)}
                  </p>

                  <div className="mt-5 border border-hairline bg-limestone-alt p-4">
                    <p className="text-[10px] font-semibold tracking-[0.14em] uppercase text-graphite-muted">
                      Specyfika przeładunku
                    </p>
                    <p className="mt-1 text-sm font-semibold text-graphite">
                      {activeHub.volumeNote}
                    </p>
                  </div>

                  <p className="mt-5 text-sm leading-relaxed text-graphite-muted">
                    {activeHub.details}
                  </p>
                </div>

                <div className="mt-6 border-t border-hairline pt-5">
                  <button
                    type="button"
                    onClick={() => setSelectedHubId(null)}
                    className="block w-full cursor-pointer border border-graphite px-5 py-3 text-center text-[11px] font-medium tracking-[0.16em] uppercase text-graphite transition-colors hover:bg-graphite hover:text-limestone"
                  >
                    ← Wróć do opisu szlaku
                  </button>
                </div>
              </div>
            ) : (
              /* INSPEKTOR SZLAKU MORSKIEGO / KOLEJOWEGO */
              <div
                key={`route-${activeRoute.id}`}
                className="map-panel-reveal flex h-full flex-col justify-between border border-hairline bg-limestone p-6 md:p-7"
              >
                <div>
                  <span
                    className={`inline-block px-2.5 py-1 text-[10px] font-semibold tracking-[0.16em] uppercase ${
                      activeRoute.mode === "sea"
                        ? "bg-[#2E5D6B]/15 text-[#2E5D6B]"
                        : "bg-[#B46A32]/15 text-[#8A4D1F]"
                    }`}
                  >
                    {activeRoute.mode === "sea"
                      ? "Fracht morski · Kontenerowiec"
                      : "Transport kolejowy · Intermodal"}
                  </span>

                  <h2 className="mt-4 font-serif text-3xl leading-[1.12] text-graphite">
                    {activeRoute.name}
                  </h2>

                  <div className="mt-4 space-y-2 border border-hairline bg-limestone-alt p-4 text-xs">
                    <div className="flex justify-between gap-2">
                      <span className="uppercase tracking-[0.12em] text-graphite-muted">
                        Start:
                      </span>
                      <span className="text-right font-medium text-graphite">
                        {activeRoute.fromLabel}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2 border-t border-hairline/70 pt-2">
                      <span className="uppercase tracking-[0.12em] text-graphite-muted">
                        Cel:
                      </span>
                      <span className="text-right font-medium text-graphite">
                        {activeRoute.toLabel}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2 border-t border-hairline/70 pt-2">
                      <span className="uppercase tracking-[0.12em] text-graphite-muted">
                        Czas tranzytu:
                      </span>
                      <span className="tabular-nums font-semibold text-sage-dark">
                        {activeRoute.transitDays}
                      </span>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-graphite-muted">
                    {activeRoute.description}
                  </p>

                  <div className="mt-4 space-y-2.5 border-t border-hairline pt-4 text-xs">
                    <div>
                      <p className="text-[10px] font-semibold tracking-[0.14em] uppercase text-graphite-muted">
                        Jednostka ładunkowa
                      </p>
                      <p className="mt-0.5 font-medium text-graphite">
                        {activeRoute.containerSpec}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold tracking-[0.14em] uppercase text-graphite-muted">
                        Odprawa i cło UE
                      </p>
                      <p className="mt-0.5 text-graphite-muted">
                        {activeRoute.customsNote}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 space-y-2.5 border-t border-hairline pt-5">
                  <button
                    type="button"
                    onClick={handleReplayRoute}
                    className="block w-full cursor-pointer border border-sage bg-sage px-5 py-3 text-center text-[11px] font-medium tracking-[0.16em] uppercase text-limestone transition-colors hover:bg-sage-dark"
                  >
                    ↻ Odtwórz animację szlaku
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSwitchStage("origins")}
                    className="block w-full cursor-pointer border border-hairline px-5 py-2.5 text-center text-[11px] font-medium tracking-[0.16em] uppercase text-graphite transition-colors hover:border-graphite"
                  >
                    ← Wróć do widoku złóż (Etap 1)
                  </button>
                </div>
              </div>
            )}
          </aside>
        </div>

        {/* === DOLNA SEKCJA: INDEKS ZŁÓŻ (ETAP 1) LUB SZLAKI + EKSPORTERZY (ETAP 2) === */}
        {stage === "origins" ? (
          <div className="mt-14">
            <div className="mb-6 flex flex-col gap-2 border-b border-hairline pb-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-sage">
                  Indeks złóż
                </p>
                <h3 className="mt-1 font-serif text-3xl text-graphite">
                  Kamieniołomy i regiony wydobycia
                </h3>
              </div>
              <p className="text-xs text-graphite-muted">
                Kliknij kartę, aby wskazać złoże i podświetlić kraj wydobycia
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {filteredStones.map((stone) => {
                const selected = activeStone.id === stone.id;
                return (
                  <button
                    key={stone.id}
                    type="button"
                    onClick={() => handleSelectStone(stone)}
                    className={`group flex cursor-pointer flex-col border p-4 text-left transition-all ${
                      selected
                        ? "border-graphite bg-limestone-alt shadow-sm"
                        : "border-hairline bg-limestone hover:border-graphite/40"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold tracking-[0.16em] uppercase text-sage">
                        {stone.country}
                      </span>
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${
                          stone.category === "rygas" ? "bg-sage" : "bg-bronze"
                        }`}
                      />
                    </div>
                    <div className="mt-3 flex items-center gap-3">
                      <span
                        className="h-10 w-10 shrink-0 border border-hairline bg-cover bg-center"
                        style={
                          stone.image
                            ? { backgroundImage: `url('${stone.image}')` }
                            : { background: stone.swatchStyle }
                        }
                      />
                      <div className="min-w-0">
                        <p className="truncate font-serif text-xl text-graphite group-hover:text-sage">
                          {stone.name}
                        </p>
                        <p className="truncate text-[11px] text-graphite-muted">
                          {stone.rockType} · ~{stone.distanceKm.toLocaleString("pl-PL")} km
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <>
            {/* KARTY SZLAKÓW LOGISTYCZNYCH */}
            <div className="mt-14">
              <div className="mb-6 flex flex-col gap-2 border-b border-hairline pb-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-sage">
                    Korytarze transportowe
                  </p>
                  <h3 className="mt-1 font-serif text-3xl text-graphite">
                    Główne szlaki morskie i kolejowe do Europy
                  </h3>
                </div>
                <p className="text-xs text-graphite-muted">
                  Wybierz szlak, aby podświetlić go na mapie
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {visibleRoutes.map((route) => {
                  const selected = activeRoute.id === route.id && !activeHub;
                  const isSea = route.mode === "sea";
                  return (
                    <button
                      key={route.id}
                      type="button"
                      onClick={() => {
                        setSelectedHubId(null);
                        setSelectedRouteId(route.id);
                      }}
                      className={`flex cursor-pointer flex-col justify-between border p-5 text-left transition-all ${
                        selected
                          ? "border-graphite bg-limestone-alt shadow-sm"
                          : "border-hairline bg-limestone hover:border-graphite/40"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-[10px] font-semibold tracking-[0.16em] uppercase ${
                              isSea ? "text-[#2E5D6B]" : "text-[#B46A32]"
                            }`}
                          >
                            {isSea ? "Kontenerowiec" : "Kolej / Intermodal"}
                          </span>
                          <span className="tabular-nums text-[11px] font-semibold text-graphite">
                            {route.transitDays}
                          </span>
                        </div>
                        <p className="mt-2 font-serif text-2xl leading-snug text-graphite">
                          {route.name}
                        </p>
                        <p className="mt-2 text-xs leading-relaxed text-graphite-muted">
                          {route.fromLabel} → {route.toLabel}
                        </p>
                      </div>
                      <p className="mt-4 border-t border-hairline pt-3 text-[11px] text-graphite-muted">
                        {route.containerSpec}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* GLOBALNI LIDERZY EKSPORTU KAMIENIA */}
            <div className="mt-16">
              <div className="mb-6 flex flex-col gap-2 border-b border-hairline pb-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-bronze">
                    Rynek światowy
                  </p>
                  <h3 className="mt-1 font-serif text-3xl text-graphite">
                    Kraje przodujące w eksporcie kamienia naturalnego
                  </h3>
                </div>
                <p className="text-xs text-graphite-muted">
                  Kliknij kraj, aby podświetlić go na mapie
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {EXPORT_LEADERS.map((leader) => {
                  const active = highlightedCountryIso === leader.countryIso;
                  return (
                    <button
                      key={leader.id}
                      type="button"
                      onClick={() => {
                        setHighlightedCountryIso(leader.countryIso);
                        animateCameraTo(REGION_VIEWS[0].box, "world");
                      }}
                      className={`flex cursor-pointer flex-col justify-between border p-5 text-left transition-all ${
                        active
                          ? "border-bronze bg-limestone-alt shadow-sm"
                          : "border-hairline bg-limestone hover:border-graphite/40"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-serif text-2xl text-graphite">
                            {leader.country}
                          </span>
                          <span className="bg-sage/12 px-2 py-0.5 text-[10px] font-semibold tracking-[0.12em] uppercase text-sage-dark">
                            {leader.shareLabel}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs font-medium text-bronze">
                          {leader.specialty}
                        </p>
                        <p className="mt-2.5 text-xs leading-relaxed text-graphite-muted">
                          {leader.role}
                        </p>
                      </div>

                      <div className="mt-4">
                        <div className="h-1.5 w-full overflow-hidden bg-hairline/60">
                          <div
                            className="h-full bg-sage transition-all duration-700"
                            style={{ width: `${leader.strengthPercent}%` }}
                          />
                        </div>
                        <p className="mt-2 text-[11px] text-graphite-muted">
                          <span className="font-medium text-graphite">Flagowe:</span>{" "}
                          {leader.flagshipStones}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
