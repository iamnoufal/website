"use client";

import indiaMap from "@svg-maps/india";
import { AnimatePresence, animate, motion, useMotionValue } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BookText,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import TransitionLink from "@/components/transition/TransitionLink";
import { projectIndiaCoords, resolveIndiaPin } from "@/utils/indiaCities";

interface TravelAtlasProps {
  logs: TravelLog[];
  currentLocation: CurrentLocation;
  storiesBySlug: Record<string, TravelStory>;
}

interface MapBounds {
  x: number;
  y: number;
  w: number;
  h: number;
}

const VIEW_ASPECT = 6 / 5;
const INDIA_CONTENT_BOUNDS: MapBounds = { x: 0, y: 0, w: 612, h: 696 };
const ALL_INDIA_BOUNDS: MapBounds = {
  x: -123.6,
  y: -10,
  w: 859.2,
  h: 716,
};
const DESKTOP_STICKY_TOP = 96;

interface PendingScroll {
  location: string;
  source: "map" | "list";
  seq: number;
  delayMs?: number;
}

const BASE_ANCHORS = [
  {
    name: "Karur",
    role: "Hometown",
    ...projectIndiaCoords(10.9601, 78.0766),
    stateId: "tn",
  },
  {
    name: "Madurai",
    role: "Workweek Base",
    ...projectIndiaCoords(9.9252, 78.1198),
    stateId: "tn",
  },
];

// Primary tight focus centered around hometown Karur (6:5 aspect matching container)
const KARUR_CENTER = BASE_ANCHORS[0];
const KARUR_FOCUS_BOUNDS: MapBounds = {
  x: Number((KARUR_CENTER.x - 78).toFixed(2)),
  y: Number((KARUR_CENTER.y - 62.1).toFixed(2)),
  w: 156,
  h: 130,
};

function normalizeSlug(link?: string): string | null {
  if (!link || link.startsWith("http")) return null;
  return link.replace(/^\/?blog\//, "").replace(/^\/+/, "");
}

function isPointInBounds(x: number, y: number, bounds: MapBounds, pad = 2): boolean {
  return (
    x >= bounds.x + pad &&
    x <= bounds.x + bounds.w - pad &&
    y >= bounds.y + pad &&
    y <= bounds.y + bounds.h - pad
  );
}

function clampBoundsToIndia(bounds: MapBounds): MapBounds {
  if (bounds.w >= ALL_INDIA_BOUNDS.w || bounds.h >= ALL_INDIA_BOUNDS.h) {
    return ALL_INDIA_BOUNDS;
  }
  const minX = bounds.w <= INDIA_CONTENT_BOUNDS.w ? 0 : ALL_INDIA_BOUNDS.x;
  const maxX =
    bounds.w <= INDIA_CONTENT_BOUNDS.w
      ? INDIA_CONTENT_BOUNDS.w - bounds.w
      : ALL_INDIA_BOUNDS.x + ALL_INDIA_BOUNDS.w - bounds.w;
  const minY = 0;
  const maxY = Math.max(0, INDIA_CONTENT_BOUNDS.h - bounds.h);

  const x = Math.max(minX, Math.min(maxX, bounds.x));
  const y = Math.max(minY, Math.min(maxY, bounds.y));
  return {
    x: Number(x.toFixed(2)),
    y: Number(y.toFixed(2)),
    w: Number(bounds.w.toFixed(2)),
    h: Number(bounds.h.toFixed(2)),
  };
}

function fitRouteBounds(from: { x: number; y: number }, to: { x: number; y: number }): MapBounds {
  const minX = Math.min(from.x, to.x);
  const maxX = Math.max(from.x, to.x);
  const minY = Math.min(from.y, to.y);
  const maxY = Math.max(from.y, to.y);

  const spanX = maxX - minX;
  const spanY = maxY - minY;

  const rawW = Math.max(130, spanX * 1.55 + 48);
  const rawH = Math.max(108.33, spanY * 1.55 + 48);

  let w = rawW;
  let h = rawH;
  if (rawW / rawH > VIEW_ASPECT) {
    h = rawW / VIEW_ASPECT;
  } else {
    w = rawH * VIEW_ASPECT;
  }

  if (w >= ALL_INDIA_BOUNDS.w || h >= ALL_INDIA_BOUNDS.h) {
    return ALL_INDIA_BOUNDS;
  }

  const midX = (minX + maxX) / 2;
  const midY = (minY + maxY) / 2;

  return clampBoundsToIndia({
    x: midX - w / 2,
    y: midY - h / 2,
    w,
    h,
  });
}

function getCurveGeometry(from: { x: number; y: number }, to: { x: number; y: number }) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy);
  const mx = (from.x + to.x) / 2;
  const my = (from.y + to.y) / 2;
  const offset = Math.min(45, dist * 0.18);
  const cx = mx - (dy / (dist || 1)) * offset;
  const cy = my + (dx / (dist || 1)) * offset;
  return {
    path: `M ${from.x} ${from.y} Q ${cx} ${cy} ${to.x} ${to.y}`,
    cx,
    cy,
  };
}

function findCurveExitPoint(
  from: { x: number; y: number },
  to: { x: number; y: number },
  cx: number,
  cy: number,
  bounds: MapBounds,
): { x: number; y: number } | null {
  const padX = bounds.w * 0.045;
  const padY = bounds.h * 0.04;
  let lastInside: { x: number; y: number } | null = null;

  for (let i = 1; i <= 80; i++) {
    const t = i / 80;
    const inv = 1 - t;
    const px = inv * inv * from.x + 2 * inv * t * cx + t * t * to.x;
    const py = inv * inv * from.y + 2 * inv * t * cy + t * t * to.y;

    const inside =
      px >= bounds.x + padX &&
      px <= bounds.x + bounds.w - padX &&
      py >= bounds.y + padY &&
      py <= bounds.y + bounds.h - padY;

    if (inside) {
      lastInside = { x: px, y: py };
    } else if (lastInside) {
      return lastInside;
    }
  }

  return lastInside;
}

function DestinationStoryCard({
  location,
  storyLink,
  story,
}: {
  location: string;
  storyLink: string;
  story?: TravelStory;
}) {
  if (story) {
    return (
      <TransitionLink
        href={`/blog/${story.slug}`}
        aria-label={`Read blog story: ${story.title}`}
        className="group flex items-center gap-3.5 rounded-xl bg-background/90 hover:bg-background/95 backdrop-blur-md border border-primary/25 hover:border-primary/50 p-3 shadow-xl transition-all"
      >
        <div className="relative w-20 sm:w-24 aspect-16/10 rounded-lg overflow-hidden bg-surface border border-white/10 shrink-0">
          {story.feature_image ? (
            <Image
              src={story.feature_image}
              alt={story.title}
              fill
              sizes="96px"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <BookText className="h-5 w-5 text-primary/70" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[11px] font-medium text-primary mb-1">
            <span className="inline-flex items-center gap-1 uppercase tracking-wider">
              <BookText className="h-3 w-3" />
              <span>Story</span>
            </span>
            {story.reading_time ? (
              <span className="inline-flex items-center gap-1 text-text-muted">
                <span>·</span>
                <Clock className="h-2.5 w-2.5" />
                <span>{story.reading_time} min read</span>
              </span>
            ) : null}
          </div>

          <h4 className="font-heading font-bold text-sm text-white group-hover:text-primary transition-colors line-clamp-1">
            {story.title}
          </h4>

          {story.excerpt && (
            <p className="text-xs text-text-muted line-clamp-1 mt-0.5">{story.excerpt}</p>
          )}
        </div>

        <ArrowRight className="h-4 w-4 text-primary shrink-0 transition-transform group-hover:translate-x-0.5" />
      </TransitionLink>
    );
  }

  const isExternal = storyLink.startsWith("http");
  const href = isExternal ? storyLink : `/blog/${normalizeSlug(storyLink) ?? storyLink}`;

  const content = (
    <div className="flex items-center justify-between gap-3 w-full">
      <div className="flex items-center gap-3 min-w-0">
        <div className="h-10 w-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
          <BookText className="h-4 w-4 text-primary" />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
            Travel Story
          </p>
          <p className="text-sm font-heading font-bold text-white group-hover:text-primary transition-colors truncate">
            Read story about {location}
          </p>
        </div>
      </div>
      <ArrowUpRight className="h-4 w-4 text-primary shrink-0" />
    </div>
  );

  if (isExternal) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Read travel story about ${location}`}
        className="group block rounded-xl bg-background/90 hover:bg-background/95 backdrop-blur-md border border-primary/25 hover:border-primary/50 p-3 shadow-xl transition-all"
      >
        {content}
      </a>
    );
  }

  return (
    <TransitionLink
      href={href}
      aria-label={`Read travel blog about ${location}`}
      className="group block rounded-xl bg-background/90 hover:bg-background/95 backdrop-blur-md border border-primary/25 hover:border-primary/50 p-3 shadow-xl transition-all"
    >
      {content}
    </TransitionLink>
  );
}

function MapPinLabel({
  label,
  x,
  y,
  bounds,
  variant,
}: {
  label: string;
  x: number;
  y: number;
  bounds: MapBounds;
  variant: "active" | "hometown" | "anchor";
}) {
  if (!isPointInBounds(x, y, bounds, 1)) return null;

  const leftPct = ((x - bounds.x) / bounds.w) * 100;
  const topPct = ((y - bounds.y) / bounds.h) * 100;
  const flipLeft = leftPct > 65;

  const variantClasses =
    variant === "active"
      ? "z-20 bg-background/90 border-primary/40 text-white font-bold"
      : variant === "hometown"
        ? "z-10 bg-background/85 border-accent/30 text-accent font-bold"
        : "z-10 bg-background/85 border-white/10 text-text-muted font-semibold";

  return (
    <span
      style={{
        left: `${leftPct}%`,
        top: `${topPct}%`,
        transform: flipLeft ? "translate(calc(-100% - 10px), -50%)" : "translate(10px, -50%)",
      }}
      className={`pointer-events-none absolute select-none whitespace-nowrap rounded px-1.5 py-0.5 text-xs border backdrop-blur-xs shadow-sm ${variantClasses}`}
    >
      {label}
    </span>
  );
}

export default function TravelAtlas({ logs, currentLocation, storiesBySlug }: TravelAtlasProps) {
  const resolvedLogs = useMemo(() => {
    return logs.map((log) => ({
      ...log,
      pin: resolveIndiaPin(log.location, log.coords),
    }));
  }, [logs]);

  const initialSelected = useMemo(() => {
    const currentMatch = resolvedLogs.find(
      (l) => l.location.toLowerCase() === currentLocation.location.toLowerCase(),
    );
    if (currentMatch) return currentMatch.location;
    const hometown = resolvedLogs.find((l) => l.location.toLowerCase() === "karur");
    if (hometown) return hometown.location;
    const firstMapped = resolvedLogs.find((l) => l.pin);
    return firstMapped?.location || resolvedLogs[0]?.location || "Karur";
  }, [resolvedLogs, currentLocation.location]);

  const hometownPin = BASE_ANCHORS[0];

  const initialCamera = useMemo<{ mode: "focus" | "route"; bounds: MapBounds }>(() => {
    const selectedPin = resolvedLogs.find(
      (l) => l.location.toLowerCase() === initialSelected.toLowerCase(),
    )?.pin;

    if (
      initialSelected.toLowerCase() !== "karur" &&
      selectedPin &&
      !isPointInBounds(selectedPin.x, selectedPin.y, KARUR_FOCUS_BOUNDS, 2)
    ) {
      return { mode: "route", bounds: fitRouteBounds(hometownPin, selectedPin) };
    }

    return { mode: "focus", bounds: KARUR_FOCUS_BOUNDS };
  }, [resolvedLogs, initialSelected, hometownPin]);

  const [selectedLocation, setSelectedLocation] = useState<string>(initialSelected);
  const [hoveredLocation, setHoveredLocation] = useState<string | null>(null);
  const [cameraMode, setCameraMode] = useState<"focus" | "route">(initialCamera.mode);
  const [cameraBounds, setCameraBounds] = useState<MapBounds>(initialCamera.bounds);
  const [mapWidthPx, setMapWidthPx] = useState<number>(612);
  const [isDesktop, setIsDesktop] = useState(false);
  const [mapHeightPx, setMapHeightPx] = useState<number>(0);
  const [stickyHeightPx, setStickyHeightPx] = useState<number>(0);
  const [listContentHeightPx, setListContentHeightPx] = useState<number>(0);
  const [pendingScroll, setPendingScroll] = useState<PendingScroll | null>(null);

  const mapViewportRef = useRef<HTMLDivElement>(null);
  const mapCardRef = useRef<HTMLDivElement>(null);
  const stickyContentRef = useRef<HTMLDivElement>(null);
  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const listInnerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const scrollSeqRef = useRef(0);
  const boundsRef = useRef<MapBounds>(initialCamera.bounds);
  boundsRef.current = cameraBounds;
  const listY = useMotionValue(0);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!isDesktop) return;
    const mapCard = mapCardRef.current;
    const stickyContent = stickyContentRef.current;
    const listInner = listInnerRef.current;
    if (!mapCard && !stickyContent && !listInner) return;

    const update = () => {
      if (mapCard) {
        const h = mapCard.getBoundingClientRect().height;
        if (h > 0) setMapHeightPx(h);
      }
      if (stickyContent) {
        const h = stickyContent.getBoundingClientRect().height;
        if (h > 0) setStickyHeightPx(h);
      }
      if (listInner) {
        setListContentHeightPx(listInner.scrollHeight);
      }
    };

    update();
    const observer = new ResizeObserver(update);
    if (mapCard) observer.observe(mapCard);
    if (stickyContent) observer.observe(stickyContent);
    if (listInner) observer.observe(listInner);
    return () => observer.disconnect();
  }, [isDesktop]);

  useEffect(() => {
    const el = mapViewportRef.current;
    if (!el) return;
    const updateWidth = () => {
      const width = el.getBoundingClientRect().width;
      if (width > 0) setMapWidthPx(width);
    };
    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const targetBounds = useMemo<MapBounds>(() => {
    if (cameraMode === "focus") return KARUR_FOCUS_BOUNDS;

    const match = resolvedLogs.find(
      (l) => l.location.toLowerCase() === selectedLocation.toLowerCase(),
    );
    if (!match?.pin || match.location.toLowerCase() === "karur") {
      return KARUR_FOCUS_BOUNDS;
    }
    return fitRouteBounds(hometownPin, match.pin);
  }, [cameraMode, resolvedLogs, selectedLocation, hometownPin]);

  useEffect(() => {
    const from = boundsRef.current;
    const to = targetBounds;

    if (
      Math.abs(from.x - to.x) < 0.1 &&
      Math.abs(from.y - to.y) < 0.1 &&
      Math.abs(from.w - to.w) < 0.1 &&
      Math.abs(from.h - to.h) < 0.1
    ) {
      return;
    }

    const controls = animate(0, 1, {
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (t) => {
        setCameraBounds({
          x: from.x + (to.x - from.x) * t,
          y: from.y + (to.y - from.y) * t,
          w: from.w + (to.w - from.w) * t,
          h: from.h + (to.h - from.h) * t,
        });
      },
    });

    return () => controls.stop();
  }, [targetBounds]);

  const visitedStateIds = useMemo(() => {
    const ids = new Set<string>(["tn"]);
    for (const item of resolvedLogs) {
      if (item.pin?.stateId) ids.add(item.pin.stateId);
    }
    return ids;
  }, [resolvedLogs]);

  const selectedEntry = useMemo(
    () =>
      resolvedLogs.find((l) => l.location.toLowerCase() === selectedLocation.toLowerCase()) || null,
    [resolvedLogs, selectedLocation],
  );

  const selectedStateId = selectedEntry?.pin?.stateId;
  const selectedStoryLink = selectedEntry?.visits.find((v) => v.link)?.link;
  const selectedSlug = normalizeSlug(selectedStoryLink);
  const selectedStory = selectedSlug ? storiesBySlug[selectedSlug] : undefined;

  const storiesCount = useMemo(
    () =>
      resolvedLogs.reduce((acc, log) => acc + log.visits.filter((v) => Boolean(v.link)).length, 0),
    [resolvedLogs],
  );

  const storyLogs = useMemo(
    () => resolvedLogs.filter((log) => log.visits.some((v) => Boolean(v.link))),
    [resolvedLogs],
  );

  const selectedIndex = useMemo(
    () =>
      resolvedLogs.findIndex((l) => l.location.toLowerCase() === selectedLocation.toLowerCase()),
    [resolvedLogs, selectedLocation],
  );

  const overflowPx =
    isDesktop && mapHeightPx > 0 ? Math.max(0, listContentHeightPx - mapHeightPx) : 0;

  useEffect(() => {
    if (!isDesktop || overflowPx <= 0) {
      listY.set(0);
      return;
    }

    const updateListY = () => {
      const track = scrollTrackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const scrolled = Math.max(0, Math.min(overflowPx, DESKTOP_STICKY_TOP - rect.top));
      listY.set(-scrolled);
    };

    updateListY();
    window.addEventListener("scroll", updateListY, { passive: true });
    window.addEventListener("resize", updateListY);
    return () => {
      window.removeEventListener("scroll", updateListY);
      window.removeEventListener("resize", updateListY);
    };
  }, [isDesktop, overflowPx, listY]);

  useEffect(() => {
    if (!pendingScroll) return;
    if (!isDesktop) {
      setPendingScroll(null);
      return;
    }
    if (pendingScroll.delayMs && pendingScroll.delayMs > 0) {
      const targetSeq = pendingScroll.seq;
      const timerId = window.setTimeout(() => {
        setPendingScroll((curr) =>
          curr && curr.seq === targetSeq ? { ...curr, delayMs: 0 } : curr,
        );
      }, pendingScroll.delayMs);
      return () => window.clearTimeout(timerId);
    }

    const key = pendingScroll.location.toLowerCase();
    const cardEl = cardRefs.current.get(key);
    const track = scrollTrackRef.current;
    const listInner = listInnerRef.current;
    if (!cardEl || !track || !listInner || mapHeightPx <= 0) return;

    const liveOverflow = Math.max(0, listInner.scrollHeight - mapHeightPx);
    if (Math.abs(liveOverflow - overflowPx) > 4) return;

    const rafId = requestAnimationFrame(() => {
      const innerRect = listInner.getBoundingClientRect();
      const cardRect = cardEl.getBoundingClientRect();
      const cardTop = cardRect.top - innerRect.top;
      const currentScrolled = Math.max(
        0,
        Math.min(liveOverflow, DESKTOP_STICKY_TOP - track.getBoundingClientRect().top),
      );
      const hasStory = Boolean(
        resolvedLogs
          .find((l) => l.location.toLowerCase() === key)
          ?.visits.some((v) => Boolean(v.link)),
      );
      const estimatedCardBottom =
        cardTop + cardRect.height + (pendingScroll.source === "list" && hasStory ? 104 : 0);

      if (
        pendingScroll.source === "list" &&
        cardTop >= currentScrolled + 4 &&
        estimatedCardBottom <= currentScrolled + mapHeightPx - 4
      ) {
        setPendingScroll(null);
        return;
      }

      if (
        liveOverflow === 0 &&
        cardRect.top >= DESKTOP_STICKY_TOP &&
        cardRect.bottom <= window.innerHeight - 16
      ) {
        setPendingScroll(null);
        return;
      }

      const desiredScrolled = Math.max(0, Math.min(liveOverflow, cardTop - 8));
      const targetPageY =
        window.scrollY + track.getBoundingClientRect().top - DESKTOP_STICKY_TOP + desiredScrolled;

      window.__lenis?.resize();
      if (window.__lenis) {
        window.__lenis.scrollTo(targetPageY, { duration: 0.6 });
      } else {
        window.scrollTo({ top: targetPageY, behavior: "smooth" });
      }
      setPendingScroll(null);
    });

    return () => cancelAnimationFrame(rafId);
  }, [pendingScroll, isDesktop, mapHeightPx, overflowPx, resolvedLogs]);

  const zoomScale = cameraBounds.w / Math.max(mapWidthPx, 280);
  const activeViewBox = `${cameraBounds.x.toFixed(2)} ${cameraBounds.y.toFixed(2)} ${cameraBounds.w.toFixed(2)} ${cameraBounds.h.toFixed(2)}`;

  const queueScrollToCity = (location: string, source: "map" | "list") => {
    if (!isDesktop) return;
    const targetIdx = resolvedLogs.findIndex(
      (l) => l.location.toLowerCase() === location.toLowerCase(),
    );
    if (targetIdx === -1) return;

    const prevIdx = resolvedLogs.findIndex(
      (l) => l.location.toLowerCase() === selectedLocation.toLowerCase(),
    );
    const prevHasStory =
      prevIdx !== -1 &&
      prevIdx < targetIdx &&
      resolvedLogs[prevIdx].visits.some((v) => Boolean(v.link));

    scrollSeqRef.current += 1;
    setPendingScroll({
      location,
      source,
      seq: scrollSeqRef.current,
      delayMs: prevHasStory ? 220 : 0,
    });
  };

  const handleFocusKarur = (source: "map" | "list" = "map") => {
    const hometown = resolvedLogs.find((l) => l.location.toLowerCase() === "karur");
    const target = hometown?.location || "Karur";
    setSelectedLocation(target);
    setCameraMode("focus");
    queueScrollToCity(target, source);
  };

  const handleSelectLocation = (location: string, source: "map" | "list" = "map") => {
    if (location.toLowerCase() === "karur") {
      handleFocusKarur(source);
      return;
    }
    if (cameraMode === "route" && selectedLocation.toLowerCase() === location.toLowerCase()) {
      handleFocusKarur(source);
      return;
    }
    setSelectedLocation(location);
    setCameraMode("route");

    const hasStory = Boolean(
      resolvedLogs
        .find((l) => l.location.toLowerCase() === location.toLowerCase())
        ?.visits.some((v) => Boolean(v.link)),
    );
    if (source === "map" || hasStory) {
      queueScrollToCity(location, source);
    }
  };

  const focusLocationDirect = (location: string, source: "map" | "list" = "map") => {
    setSelectedLocation(location);
    setCameraMode(location.toLowerCase() === "karur" ? "focus" : "route");
    queueScrollToCity(location, source);
  };

  const handleStepLocation = (delta: -1 | 1) => {
    if (resolvedLogs.length === 0) return;
    const baseIdx = selectedIndex === -1 ? 0 : selectedIndex;
    const nextIdx = (baseIdx + delta + resolvedLogs.length) % resolvedLogs.length;
    focusLocationDirect(resolvedLogs[nextIdx].location, "map");
  };

  const handleCycleStory = () => {
    if (storyLogs.length === 0) return;
    const currentIdx = storyLogs.findIndex(
      (l) => l.location.toLowerCase() === selectedLocation.toLowerCase(),
    );
    const nextIdx = (currentIdx + 1) % storyLogs.length;
    focusLocationDirect(storyLogs[nextIdx].location, "map");
  };

  const mapPins = useMemo(() => {
    return resolvedLogs.filter((l) => l.pin !== null);
  }, [resolvedLogs]);

  const currentOverridePin = useMemo(() => {
    if (currentLocation.type !== "override") return null;
    return resolveIndiaPin(currentLocation.location);
  }, [currentLocation]);

  const offscreenRouteExitBadges = useMemo(() => {
    const inBoundsPins = mapPins
      .filter((item) => item.pin && isPointInBounds(item.pin.x, item.pin.y, cameraBounds, 1))
      .map((item) => ({
        leftPct: (((item.pin?.x ?? 0) - cameraBounds.x) / cameraBounds.w) * 100,
        topPct: (((item.pin?.y ?? 0) - cameraBounds.y) / cameraBounds.h) * 100,
      }));

    const rawBadges = mapPins
      .filter((item) => {
        if (!item.pin) return false;
        if (item.location.toLowerCase() === "karur") return false;
        return !isPointInBounds(item.pin.x, item.pin.y, cameraBounds, 2);
      })
      .map((item) => {
        if (!item.pin) return null;
        const { cx, cy } = getCurveGeometry(hometownPin, item.pin);
        const exitPt = findCurveExitPoint(hometownPin, item.pin, cx, cy, cameraBounds);
        if (!exitPt) return null;

        const leftPct = Math.max(
          5,
          Math.min(95, ((exitPt.x - cameraBounds.x) / cameraBounds.w) * 100),
        );
        const topPct = Math.max(
          5,
          Math.min(95, ((exitPt.y - cameraBounds.y) / cameraBounds.h) * 100),
        );

        const dx = item.pin.x - exitPt.x;
        const dy = item.pin.y - exitPt.y;
        const dist = Math.hypot(dx, dy);
        const fallbackDx = item.pin.x - hometownPin.x;
        const fallbackDy = item.pin.y - hometownPin.y;
        const fallbackDist = Math.hypot(fallbackDx, fallbackDy) || 1;
        const dirX = dist > 0.001 ? dx / dist : fallbackDx / fallbackDist;
        const dirY = dist > 0.001 ? dy / dist : fallbackDy / fallbackDist;

        return {
          location: item.location,
          leftPct,
          topPct,
          dirX,
          dirY,
        };
      })
      .filter((b): b is NonNullable<typeof b> => b !== null);

    const widthPx = Math.max(mapWidthPx, 280);
    const heightPx = widthPx / VIEW_ASPECT;
    const pinClearancePct = (32 / heightPx) * 100;

    const getBadgeRect = (leftPct: number, topPct: number, locations: string[]) => {
      const countLabel = String(locations.length);
      const w = Math.max(41, countLabel.length * 7.5 + 34);
      const h = 26;
      const left = (leftPct / 100) * Math.max(0, widthPx - w);
      const top = (topPct / 100) * Math.max(0, heightPx - h);
      return { left, right: left + w, top, bottom: top + h };
    };

    const rectsOverlap = (
      a: ReturnType<typeof getBadgeRect>,
      b: ReturnType<typeof getBadgeRect>,
      gap = 8,
    ) =>
      a.left < b.right + gap &&
      a.right + gap > b.left &&
      a.top < b.bottom + gap &&
      a.bottom + gap > b.top;

    const clusters: {
      locations: string[];
      leftPct: number;
      topPct: number;
      dirXSum: number;
      dirYSum: number;
    }[] = [];

    for (const badge of rawBadges) {
      const adjLeft = badge.leftPct;
      let adjTop = badge.topPct;

      const nearestPin = inBoundsPins.find(
        (p) =>
          (Math.abs(p.leftPct - adjLeft) / 100) * widthPx < 84 &&
          (Math.abs(p.topPct - adjTop) / 100) * heightPx < 30,
      );
      if (nearestPin) {
        if (adjTop <= nearestPin.topPct) {
          adjTop = Math.max(4.5, nearestPin.topPct - pinClearancePct);
        } else {
          adjTop = Math.min(95.5, nearestPin.topPct + pinClearancePct);
        }
      }

      const candidateRect = getBadgeRect(adjLeft, adjTop, [badge.location]);
      const existing = clusters.find((c) =>
        rectsOverlap(getBadgeRect(c.leftPct, c.topPct, c.locations), candidateRect),
      );
      if (existing) {
        existing.locations.push(badge.location);
        existing.dirXSum += badge.dirX;
        existing.dirYSum += badge.dirY;
      } else {
        clusters.push({
          locations: [badge.location],
          leftPct: adjLeft,
          topPct: adjTop,
          dirXSum: badge.dirX,
          dirYSum: badge.dirY,
        });
      }
    }

    let merged = true;
    while (merged) {
      merged = false;
      for (let i = 0; i < clusters.length; i++) {
        for (let j = i + 1; j < clusters.length; j++) {
          const rectA = getBadgeRect(
            clusters[i].leftPct,
            clusters[i].topPct,
            clusters[i].locations,
          );
          const rectB = getBadgeRect(
            clusters[j].leftPct,
            clusters[j].topPct,
            clusters[j].locations,
          );
          if (rectsOverlap(rectA, rectB)) {
            clusters[i].locations.push(...clusters[j].locations);
            clusters[i].dirXSum += clusters[j].dirXSum;
            clusters[i].dirYSum += clusters[j].dirYSum;
            clusters.splice(j, 1);
            merged = true;
            break;
          }
        }
        if (merged) break;
      }
    }

    return clusters.map((cluster) => ({
      locations: cluster.locations,
      leftPct: cluster.leftPct,
      topPct: cluster.topPct,
      angleDeg: Math.round((Math.atan2(cluster.dirYSum, cluster.dirXSum) * 180) / Math.PI),
    }));
  }, [mapPins, cameraBounds, hometownPin, mapWidthPx]);

  const isRouteView =
    cameraMode === "route" &&
    Boolean(selectedEntry?.pin) &&
    selectedLocation.toLowerCase() !== "karur";

  return (
    <section id="travel-atlas" className="py-24 sm:py-32 scroll-mt-24">
      <div
        ref={scrollTrackRef}
        style={
          isDesktop && overflowPx > 0
            ? { height: `${(stickyHeightPx || mapHeightPx) + overflowPx}px` }
            : undefined
        }
      >
        <div
          ref={stickyContentRef}
          className={isDesktop && overflowPx > 0 ? "lg:sticky lg:top-24" : undefined}
        >
          {/* Section Header */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10"
          >
            <div>
              <p className="text-xs font-medium uppercase tracking-widest text-primary mb-3">
                02 / On the map
              </p>
              <div className="flex items-center gap-3.5">
                <div>
                  <h2 className="font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
                    Places I've cached.
                  </h2>
                  <p className="text-xs sm:text-sm text-text-muted mt-1">
                    Every dot is a day away from the desk. Some were quick visits, some became
                    stories.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-text-muted">
              <span className="rounded-full bg-white/4 border border-white/10 px-3 py-1.5">
                <strong className="font-semibold text-text-main">{resolvedLogs.length}</strong>{" "}
                places
              </span>
              <span className="rounded-full bg-white/4 border border-white/10 px-3 py-1.5">
                <strong className="font-semibold text-text-main">{visitedStateIds.size}</strong>{" "}
                states
              </span>
              {storiesCount > 0 && (
                <button
                  type="button"
                  onClick={handleCycleStory}
                  className="rounded-full bg-white/4 hover:bg-white/8 border border-white/10 hover:border-white/25 px-3 py-1.5 text-text-muted hover:text-white transition-colors cursor-pointer"
                  aria-label="Jump to next place with a blog story"
                >
                  <strong className="font-semibold text-text-main">{storiesCount}</strong>{" "}
                  {storiesCount === 1 ? "story" : "stories"}
                </button>
              )}
            </div>
          </motion.div>

          {/* Split Atlas on Desktop, Map + Active Card on Mobile */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{
              duration: 0.55,
              delay: 0.08,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-10 items-start lg:items-stretch"
          >
            {/* Interactive India SVG Map */}
            <div
              ref={mapCardRef}
              className="lg:col-span-7 rounded-2xl bg-surface/50 border border-white/10 backdrop-blur-md p-3 sm:p-5 relative overflow-hidden"
            >
              {/* SVG Canvas - Fits full width of parent container */}
              <div
                ref={mapViewportRef}
                className="relative w-full aspect-6/5 rounded-xl bg-background/40 border border-white/5 overflow-hidden"
              >
                {/* Subtle background radial glow */}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      "radial-gradient(circle at 48% 55%, rgba(79, 255, 176, 0.09), transparent 62%)",
                  }}
                />

                <svg
                  viewBox={activeViewBox}
                  preserveAspectRatio="xMidYMid meet"
                  role="img"
                  aria-label={
                    isRouteView
                      ? `Interactive travel map showing route from Karur to ${selectedLocation}`
                      : "Interactive travel map centered on Karur"
                  }
                  className="w-full h-full block"
                >
                  {/* States */}
                  <g>
                    {indiaMap.locations.map((state) => {
                      const isVisited = visitedStateIds.has(state.id);
                      const isSelectedState = selectedStateId === state.id;

                      return (
                        <path
                          key={state.id}
                          d={state.path}
                          fill={
                            isSelectedState
                              ? "rgba(79, 255, 176, 0.24)"
                              : isVisited
                                ? "rgba(79, 255, 176, 0.12)"
                                : "rgba(11, 54, 85, 0.55)"
                          }
                          stroke={
                            isSelectedState
                              ? "rgba(79, 255, 176, 0.65)"
                              : isVisited
                                ? "rgba(79, 255, 176, 0.32)"
                                : "rgba(255, 255, 255, 0.1)"
                          }
                          strokeWidth={0.8 * zoomScale}
                          className="transition-colors duration-300"
                        >
                          <title>{state.name}</title>
                        </path>
                      );
                    })}
                  </g>

                  {/* Clickable Dotted Route Arcs from Karur Hometown */}
                  <g>
                    {mapPins.map((item) => {
                      if (!item.pin) return null;
                      if (item.location.toLowerCase() === "karur") return null;
                      const isSelected =
                        item.location.toLowerCase() === selectedLocation.toLowerCase();
                      const isHovered =
                        hoveredLocation?.toLowerCase() === item.location.toLowerCase();
                      const { path } = getCurveGeometry(hometownPin, item.pin);

                      return (
                        <g key={`arc-${item.location}`}>
                          <path
                            d={path}
                            fill="none"
                            stroke={
                              isSelected || isHovered
                                ? "rgba(79, 255, 176, 0.9)"
                                : "rgba(79, 255, 176, 0.32)"
                            }
                            strokeWidth={(isSelected || isHovered ? 2.2 : 1.15) * zoomScale}
                            strokeDasharray={`${4 * zoomScale} ${4 * zoomScale}`}
                            className="pointer-events-none transition-colors duration-200"
                          />

                          {/* biome-ignore lint/a11y/noStaticElementInteractions: Keyboard access is provided by pin overlays, exit badges, and trip list buttons */}
                          <path
                            d={path}
                            fill="none"
                            stroke="transparent"
                            strokeWidth={14 * zoomScale}
                            onClick={() => handleSelectLocation(item.location)}
                            onMouseEnter={() => setHoveredLocation(item.location)}
                            onMouseLeave={() => setHoveredLocation(null)}
                            className="cursor-pointer"
                          >
                            <title>{`Karur → ${item.location} (click to zoom route)`}</title>
                          </path>
                        </g>
                      );
                    })}
                  </g>

                  {/* Fallback Base Anchors if not present in sheet */}
                  <g className="pointer-events-none">
                    {BASE_ANCHORS.map((anchor) => {
                      const hasLogMatch = mapPins.some(
                        (l) => l.location.toLowerCase() === anchor.name.toLowerCase(),
                      );
                      if (hasLogMatch) return null;

                      const isCurrentBase =
                        currentLocation.type !== "override" &&
                        currentLocation.location.toLowerCase() === anchor.name.toLowerCase();

                      return (
                        <g key={anchor.name} transform={`translate(${anchor.x}, ${anchor.y})`}>
                          {isCurrentBase && (
                            <circle
                              r={11 * zoomScale}
                              fill="rgba(79, 255, 176, 0.22)"
                              className="animate-ping"
                            />
                          )}
                          <circle
                            r={4.5 * zoomScale}
                            fill="#052640"
                            stroke="#80FFCE"
                            strokeWidth={1.8 * zoomScale}
                          />
                        </g>
                      );
                    })}
                  </g>

                  {/* Active Override Pin */}
                  {currentOverridePin &&
                    !mapPins.some(
                      (l) => l.location.toLowerCase() === currentLocation.location.toLowerCase(),
                    ) && (
                      <g
                        className="pointer-events-none"
                        transform={`translate(${currentOverridePin.x}, ${currentOverridePin.y})`}
                      >
                        <circle
                          r={11 * zoomScale}
                          fill="rgba(79, 255, 176, 0.28)"
                          className="animate-ping"
                        />
                        <circle
                          r={5 * zoomScale}
                          fill="#4FFFB0"
                          stroke="#052640"
                          strokeWidth={1.5 * zoomScale}
                        />
                      </g>
                    )}

                  {/* Visited Destination Pins (Visual Layer) */}
                  <g className="pointer-events-none">
                    {mapPins.map((item) => {
                      if (!item.pin) return null;
                      const isSelected =
                        item.location.toLowerCase() === selectedLocation.toLowerCase();
                      const isHovered =
                        hoveredLocation?.toLowerCase() === item.location.toLowerCase();
                      const isHometown = item.location.toLowerCase() === "karur";
                      const isBase = isHometown || item.location.toLowerCase() === "madurai";
                      const hasStory = item.visits.some((v) => Boolean(v.link));

                      return (
                        <g
                          key={item.location}
                          transform={`translate(${item.pin.x}, ${item.pin.y})`}
                        >
                          {isHometown && (
                            <circle
                              r={9 * zoomScale}
                              fill="none"
                              stroke="rgba(128, 255, 206, 0.55)"
                              strokeWidth={1.2 * zoomScale}
                            />
                          )}

                          {hasStory && !isHometown && (
                            <circle
                              r={8.2 * zoomScale}
                              fill="none"
                              stroke="rgba(79, 255, 176, 0.65)"
                              strokeWidth={1.15 * zoomScale}
                              strokeDasharray={`${2.2 * zoomScale} ${2 * zoomScale}`}
                            />
                          )}

                          {(isSelected || isHovered) && (
                            <circle r={12 * zoomScale} fill="rgba(79, 255, 176, 0.25)" />
                          )}

                          <circle
                            r={
                              (isSelected || isHovered ? 5.5 : isHometown ? 5 : isBase ? 4.5 : 4) *
                              zoomScale
                            }
                            fill={
                              isSelected || isHovered
                                ? "#4FFFB0"
                                : isHometown
                                  ? "#052640"
                                  : hasStory
                                    ? "#2DD4A0"
                                    : "#1C8C6E"
                            }
                            stroke={isHometown ? "#80FFCE" : "#F5F9FC"}
                            strokeWidth={
                              (isSelected || isHovered || isHometown ? 1.8 : 1.1) * zoomScale
                            }
                          />
                        </g>
                      );
                    })}
                  </g>
                </svg>

                {/* Accessible Pin Button Overlays */}
                {mapPins.map((item) => {
                  if (!item.pin) return null;
                  if (!isPointInBounds(item.pin.x, item.pin.y, cameraBounds, 1)) {
                    return null;
                  }
                  const leftPct = ((item.pin.x - cameraBounds.x) / cameraBounds.w) * 100;
                  const topPct = ((item.pin.y - cameraBounds.y) / cameraBounds.h) * 100;
                  const hasStory = item.visits.some((v) => Boolean(v.link));

                  return (
                    <button
                      key={`btn-${item.location}`}
                      type="button"
                      onClick={() => handleSelectLocation(item.location)}
                      onMouseEnter={() => setHoveredLocation(item.location)}
                      onMouseLeave={() => setHoveredLocation(null)}
                      onFocus={() => setHoveredLocation(item.location)}
                      onBlur={() => setHoveredLocation(null)}
                      aria-label={
                        hasStory
                          ? `Focus ${item.location} on travel map (has story)`
                          : `Focus ${item.location} on travel map`
                      }
                      title={hasStory ? `${item.location} · Story` : item.location}
                      style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 h-8 w-8 sm:h-6 sm:w-6 rounded-full bg-transparent cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    />
                  );
                })}

                {BASE_ANCHORS.map((anchor) => {
                  const hasLogMatch = mapPins.some(
                    (l) => l.location.toLowerCase() === anchor.name.toLowerCase(),
                  );
                  if (hasLogMatch) return null;

                  return (
                    <MapPinLabel
                      key={`anchor-label-${anchor.name}`}
                      label={anchor.name}
                      x={anchor.x}
                      y={anchor.y}
                      bounds={cameraBounds}
                      variant="anchor"
                    />
                  );
                })}

                {mapPins.map((item) => {
                  if (!item.pin) return null;
                  const isSelected = item.location.toLowerCase() === selectedLocation.toLowerCase();
                  const isHovered = hoveredLocation?.toLowerCase() === item.location.toLowerCase();
                  const isHometown = item.location.toLowerCase() === "karur";
                  if (!(isSelected || isHovered || isHometown)) return null;

                  return (
                    <MapPinLabel
                      key={`pin-label-${item.location}`}
                      label={item.location}
                      x={item.pin.x}
                      y={item.pin.y}
                      bounds={cameraBounds}
                      variant={isSelected || isHovered ? "active" : "hometown"}
                    />
                  );
                })}

                {/* Off-screen Route Badges */}
                {offscreenRouteExitBadges.map((cluster) => {
                  const primary = cluster.locations[0];
                  const extraCount = cluster.locations.length - 1;

                  return (
                    <button
                      key={`exit-${cluster.locations.join("-")}`}
                      type="button"
                      onClick={() => handleSelectLocation(primary)}
                      onMouseEnter={() => setHoveredLocation(primary)}
                      onMouseLeave={() => setHoveredLocation(null)}
                      onFocus={() => setHoveredLocation(primary)}
                      onBlur={() => setHoveredLocation(null)}
                      aria-label={
                        extraCount > 0
                          ? `Zoom out to view ${cluster.locations.length} hidden places: ${cluster.locations.join(", ")}`
                          : `Zoom out to view route from Karur to ${primary}`
                      }
                      title={cluster.locations.join(", ")}
                      style={{
                        left: `${cluster.leftPct}%`,
                        top: `${cluster.topPct}%`,
                        transform: `translate(-${cluster.leftPct}%, -${cluster.topPct}%)`,
                      }}
                      className="absolute z-30 rounded-full bg-surface/90 hover:bg-primary border border-primary/40 hover:border-primary px-2 py-1 text-xs font-semibold tabular-nums text-primary hover:text-background shadow-lg backdrop-blur-md transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1"
                    >
                      <span>{cluster.locations.length}</span>
                      <ArrowRight
                        className="h-3 w-3 shrink-0"
                        style={{ transform: `rotate(${cluster.angleDeg}deg)` }}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mobile: Active Place Card */}
            <div className="lg:hidden min-w-0">
              {resolvedLogs.length === 0 ? (
                <div className="rounded-2xl bg-surface/50 border border-white/10 p-5 text-sm text-text-muted">
                  No trips logged yet—currently alternating between Madurai and Karur.
                </div>
              ) : (
                selectedEntry && (
                  <div className="rounded-2xl bg-surface/65 border border-primary/25 backdrop-blur-md shadow-[0_0_24px_rgba(79,255,176,0.06)] overflow-hidden">
                    <div className="p-4 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <MapPin className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                          <h3 className="font-heading font-bold text-base text-white">
                            {selectedEntry.location}
                          </h3>
                          {(selectedEntry.location.toLowerCase() === "karur" ||
                            selectedEntry.location.toLowerCase() === "madurai") && (
                            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-text-muted">
                              {selectedEntry.location.toLowerCase() === "karur"
                                ? "Hometown"
                                : "Work Base"}
                            </span>
                          )}
                        </div>
                        {selectedEntry.latestDate && (
                          <p className="text-xs tabular-nums text-text-muted mt-0.5 pl-6">
                            {selectedEntry.latestDate}
                          </p>
                        )}
                      </div>

                      {resolvedLogs.length > 1 && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="text-xs tabular-nums text-text-muted mr-1">
                            {selectedIndex >= 0 ? selectedIndex + 1 : 1} / {resolvedLogs.length}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleStepLocation(-1)}
                            aria-label="Previous place"
                            className="h-8 w-8 rounded-full border border-white/10 bg-white/5 hover:bg-primary/15 hover:border-primary/40 flex items-center justify-center text-text-muted hover:text-primary transition-colors cursor-pointer"
                          >
                            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStepLocation(1)}
                            aria-label="Next place"
                            className="h-8 w-8 rounded-full border border-white/10 bg-white/5 hover:bg-primary/15 hover:border-primary/40 flex items-center justify-center text-text-muted hover:text-primary transition-colors cursor-pointer"
                          >
                            <ChevronRight className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </div>

                    <AnimatePresence initial={false}>
                      {selectedStoryLink && (
                        <motion.div
                          key={selectedEntry.location}
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.22 }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-4 pt-1 border-t border-white/5">
                            <DestinationStoryCard
                              location={selectedEntry.location}
                              storyLink={selectedStoryLink}
                              story={selectedStory}
                            />
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )
              )}
            </div>

            {/* Desktop: Full Scrollable Trip Log List with Inline Stories */}
            <div className="hidden lg:block lg:col-span-5 lg:relative min-w-0">
              <div className="lg:absolute lg:inset-0 lg:overflow-hidden">
                <motion.div
                  ref={listInnerRef}
                  style={{ y: isDesktop ? listY : 0 }}
                  className="space-y-3"
                >
                  {resolvedLogs.length === 0 ? (
                    <div className="rounded-2xl bg-surface/50 border border-white/10 p-6 text-sm text-text-muted">
                      No trips logged yet—currently alternating between Madurai and Karur.
                    </div>
                  ) : (
                    resolvedLogs.map((log) => {
                      const isSelected =
                        log.location.toLowerCase() === selectedLocation.toLowerCase();
                      const isHometown = log.location.toLowerCase() === "karur";
                      const isBase = isHometown || log.location.toLowerCase() === "madurai";
                      const storyLink = log.visits.find((v) => v.link)?.link;
                      const slug = normalizeSlug(storyLink);
                      const story = slug ? storiesBySlug[slug] : undefined;
                      const key = log.location.toLowerCase();

                      return (
                        <div
                          key={log.location}
                          ref={(el) => {
                            if (el) {
                              cardRefs.current.set(key, el);
                            } else {
                              cardRefs.current.delete(key);
                            }
                          }}
                          className={`rounded-2xl border transition-all duration-200 ${
                            isSelected
                              ? "bg-surface/85 border-primary/40 shadow-[0_0_24px_rgba(79,255,176,0.08)]"
                              : "bg-surface/50 border-white/10 hover:border-white/25"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => handleSelectLocation(log.location, "list")}
                            aria-pressed={isSelected}
                            className="w-full text-left p-4 flex items-center justify-between gap-3 cursor-pointer"
                          >
                            <div className="flex flex-wrap items-center gap-2 min-w-0">
                              <MapPin
                                className={`h-4 w-4 shrink-0 ${
                                  isSelected ? "text-primary" : "text-text-muted"
                                }`}
                              />
                              <h3 className="font-heading font-bold text-base text-white">
                                {log.location}
                              </h3>
                              {isBase && (
                                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-text-muted">
                                  {isHometown ? "Hometown" : "Work Base"}
                                </span>
                              )}
                            </div>

                            <span className="text-xs tabular-nums text-text-muted shrink-0">
                              {log.latestDate}
                            </span>
                          </button>

                          <AnimatePresence initial={false}>
                            {isSelected && storyLink && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.2 }}
                                className="overflow-hidden"
                              >
                                <div className="px-4 pb-4">
                                  <DestinationStoryCard
                                    location={log.location}
                                    storyLink={storyLink}
                                    story={story}
                                  />
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })
                  )}
                </motion.div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
