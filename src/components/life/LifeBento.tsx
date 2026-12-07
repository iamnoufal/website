"use client";

import { ArrowDownRight, Compass, MapPin, Sparkles } from "lucide-react";
import FactDeck from "./FactDeck";
import NightstandCard from "./NightstandCard";
import SpotifyWidget from "./SpotifyWidget";

interface LifeBentoProps {
  currentLocation: CurrentLocation;
  books: Book[];
  facts: Fact[];
  placesCount: number;
  storiesCount: number;
  moviesCount: number;
}

export default function LifeBento({
  currentLocation,
  books,
  facts,
  placesCount,
  storiesCount,
  moviesCount,
}: LifeBentoProps) {
  const isOverride = currentLocation.type === "override";
  const isKarur =
    currentLocation.type === "weekend" ||
    currentLocation.location.toLowerCase() === "karur";

  return (
    <section aria-label="Right now snapshot" className="mb-20">
      <div className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-4 md:gap-5">
        {/* 1. Spotify Live Pulse */}
        <div className="md:col-span-6 lg:col-span-5">
          <SpotifyWidget />
        </div>

        {/* 2. Base Camp / Live Ping */}
        <div className="md:col-span-3 lg:col-span-4">
          <div className="h-full min-h-[192px] rounded-2xl bg-surface/60 border border-white/10 backdrop-blur-md p-5 flex flex-col justify-between hover:border-primary/30 transition-colors">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
                </span>
                <span className="text-[11px] font-bold tracking-widest uppercase text-primary">
                  {isOverride ? "Currently Exploring" : "Base Camp"}
                </span>
              </div>
              <span className="font-mono text-[11px] text-text-muted/60">
                whereami
              </span>
            </div>

            <div className="my-4">
              <div className="flex items-center gap-2.5 mb-2">
                <div className="h-9 w-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                  <MapPin className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <h3 className="font-heading text-xl font-bold text-white leading-tight">
                    {currentLocation.location}
                  </h3>
                  <p className="text-xs text-primary/80">
                    {isOverride
                      ? "Away from usual routine"
                      : isKarur
                        ? "Weekend · Home"
                        : "Weekday · Zoho"}
                  </p>
                </div>
              </div>

              {/* Madurai <-> Karur cadence */}
              <div className="mt-3 grid grid-cols-2 gap-2">
                <div
                  className={`rounded-xl px-3 py-2 border text-xs transition-colors ${
                    !isOverride && !isKarur
                      ? "bg-primary/10 border-primary/30 text-white"
                      : "bg-white/5 border-white/5 text-text-muted"
                  }`}
                >
                  <div className="font-semibold">Madurai</div>
                  <div className="text-[10px] opacity-75">Mon – Fri</div>
                </div>
                <div
                  className={`rounded-xl px-3 py-2 border text-xs transition-colors ${
                    !isOverride && isKarur
                      ? "bg-primary/10 border-primary/30 text-white"
                      : "bg-white/5 border-white/5 text-text-muted"
                  }`}
                >
                  <div className="font-semibold">Karur</div>
                  <div className="text-[10px] opacity-75">Sat – Sun</div>
                </div>
              </div>
            </div>

            <a
              href="#travel-atlas"
              className="inline-flex items-center justify-between text-xs text-text-muted hover:text-primary transition-colors group"
            >
              <span className="inline-flex items-center gap-1.5">
                <Compass className="h-3.5 w-3.5" />
                <span>Explore India footprint</span>
              </span>
              <ArrowDownRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 group-hover:translate-y-0.5 transition-transform" />
            </a>
          </div>
        </div>

        {/* 3. On the Nightstand (Books) */}
        <div className="md:col-span-3 lg:col-span-3">
          <NightstandCard books={books} />
        </div>

        {/* 4. Interactive Random Facts */}
        <div className="md:col-span-6 lg:col-span-7">
          <FactDeck facts={facts} />
        </div>

        {/* 5. Lately / Offline Pulse */}
        <div className="md:col-span-6 lg:col-span-5">
          <div className="h-full rounded-2xl bg-surface/50 border border-white/10 backdrop-blur-md p-5 flex flex-col justify-between hover:border-secondary/40 transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-secondary" />
                <span className="text-[11px] font-bold tracking-widest uppercase text-primary">
                  Lately
                </span>
              </div>
              <span className="font-mono text-[11px] text-text-muted/60">
                status.md
              </span>
            </div>

            <p className="text-sm text-text-muted leading-relaxed my-4">
              Shipping code in{" "}
              <span className="text-white font-medium">Madurai</span>,
              recharging in{" "}
              <span className="text-white font-medium">Karur</span>, taking
              occasional escapes across India, and queuing up classics worth
              recommending.
            </p>

            <div className="flex flex-wrap gap-2">
              <a
                href="#travel-atlas"
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/5 hover:bg-primary/10 border border-white/10 hover:border-primary/30 px-2.5 py-1.5 text-xs text-text-muted hover:text-white transition-colors"
              >
                <span className="font-bold text-primary">{placesCount}</span>
                <span>{placesCount === 1 ? "place" : "places"} logged</span>
              </a>
              {storiesCount > 0 && (
                <a
                  href="#travel-atlas"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/5 hover:bg-primary/10 border border-white/10 hover:border-primary/30 px-2.5 py-1.5 text-xs text-text-muted hover:text-white transition-colors"
                >
                  <span className="font-bold text-primary">{storiesCount}</span>
                  <span>travel {storiesCount === 1 ? "story" : "stories"}</span>
                </a>
              )}
              {moviesCount > 0 && (
                <a
                  href="#cinema-picks"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/5 hover:bg-primary/10 border border-white/10 hover:border-primary/30 px-2.5 py-1.5 text-xs text-text-muted hover:text-white transition-colors"
                >
                  <span className="font-bold text-primary">{moviesCount}</span>
                  <span>cinema picks</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
