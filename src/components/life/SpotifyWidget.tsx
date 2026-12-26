"use client";

import { motion } from "framer-motion";
import { Disc3, ExternalLink, Music } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { getCurrentlyPlaying } from "@/utils/spotify";

function EqualizerBars() {
  const bars = [
    { id: "eq-1", heights: ["30%", "95%", "45%", "80%", "30%"], duration: 0.9 },
    {
      id: "eq-2",
      heights: ["65%", "35%", "100%", "50%", "65%"],
      duration: 0.75,
    },
    {
      id: "eq-3",
      heights: ["40%", "85%", "30%", "95%", "40%"],
      duration: 1.05,
    },
  ];

  return (
    <span className="inline-flex items-end gap-0.5 h-3" aria-hidden="true">
      {bars.map((bar) => (
        <motion.span
          key={bar.id}
          className="w-0.5 rounded-full bg-primary"
          animate={{ height: bar.heights }}
          transition={{
            duration: bar.duration,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
        />
      ))}
    </span>
  );
}

export default function SpotifyWidget({
  initialData,
}: {
  initialData?: SpotifyData | null;
}) {
  const [spotifyData, setSpotifyData] = useState<SpotifyData | null>(
    initialData ?? null,
  );
  const [currentTime, setCurrentTime] = useState<number>(
    initialData?.current_time || 0,
  );
  const [lastFetchTime, setLastFetchTime] = useState<number>(() => Date.now());
  const [isLoading, setIsLoading] = useState(initialData === undefined);

  const masterTimerRef = useRef<NodeJS.Timeout | null>(null);

  const calculateCurrentTime = useCallback(() => {
    if (!spotifyData?.is_playing || !spotifyData.current_time) {
      return spotifyData?.current_time || 0;
    }
    const timeSinceLastFetch = Date.now() - lastFetchTime;
    return (spotifyData.current_time || 0) + timeSinceLastFetch;
  }, [spotifyData, lastFetchTime]);

  const refreshData = useCallback(async () => {
    try {
      const data = await getCurrentlyPlaying();
      setSpotifyData(data);
      if (data) {
        setCurrentTime(data.current_time || 0);
        setLastFetchTime(Date.now());
      }
    } catch (error) {
      console.error("Failed to refresh Spotify data:", error);
    }
  }, []);

  useEffect(() => {
    if (initialData !== undefined) return;
    let active = true;

    const fetchInitialData = async () => {
      try {
        const data = await getCurrentlyPlaying();
        if (!active) return;
        setSpotifyData(data);
        if (data?.current_time) {
          setCurrentTime(data.current_time);
          setLastFetchTime(Date.now());
        }
      } catch (error) {
        console.error("Failed to fetch initial Spotify data:", error);
        if (active) setSpotifyData(null);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void fetchInitialData();
    return () => {
      active = false;
    };
  }, [initialData]);

  useEffect(() => {
    if (masterTimerRef.current) {
      clearInterval(masterTimerRef.current);
      masterTimerRef.current = null;
    }

    if (spotifyData?.is_playing) {
      masterTimerRef.current = setInterval(() => {
        const newCurrentTime = calculateCurrentTime();
        setCurrentTime(newCurrentTime);

        if (spotifyData.duration && newCurrentTime >= spotifyData.duration) {
          refreshData();
        }
      }, 1000);
    }

    return () => {
      if (masterTimerRef.current) {
        clearInterval(masterTimerRef.current);
        masterTimerRef.current = null;
      }
    };
  }, [
    spotifyData?.is_playing,
    spotifyData?.duration,
    calculateCurrentTime,
    refreshData,
  ]);

  const formatTime = (ms: number) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  if (isLoading) {
    return (
      <section
        aria-busy="true"
        aria-label="Loading Spotify playback status"
        className="h-full min-h-[192px] rounded-2xl bg-surface/60 border border-white/10 backdrop-blur-md p-5 flex flex-col justify-between"
      >
        <div className="flex items-center justify-between">
          <div className="h-3 w-28 rounded-full bg-white/10 animate-pulse" />
          <div className="h-4 w-16 rounded-full bg-white/5 animate-pulse" />
        </div>
        <div className="flex items-center gap-4 my-4">
          <div className="h-16 w-16 rounded-xl bg-white/10 animate-pulse shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-3/4 rounded bg-white/10 animate-pulse" />
            <div className="h-3 w-1/2 rounded bg-white/5 animate-pulse" />
            <div className="h-2.5 w-2/3 rounded bg-white/5 animate-pulse" />
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="h-1 w-full rounded-full bg-white/5 animate-pulse" />
          <div className="flex justify-between">
            <div className="h-2.5 w-8 rounded bg-white/5 animate-pulse" />
            <div className="h-2.5 w-8 rounded bg-white/5 animate-pulse" />
          </div>
        </div>
      </section>
    );
  }

  if (!spotifyData || spotifyData.is_playing === null) {
    return (
      <div className="h-full min-h-[192px] rounded-2xl bg-surface/50 border border-white/10 backdrop-blur-md p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-text-muted/40" />
            <span className="text-[11px] font-semibold tracking-wider uppercase text-text-muted">
              Audio Offline
            </span>
          </div>
          <span className="font-mono text-[11px] text-text-muted/60">
            /dev/spotify
          </span>
        </div>

        <div className="flex items-center gap-4 my-4">
          <div className="h-16 w-16 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
            <Disc3 className="h-7 w-7 text-text-muted/60" />
          </div>
          <div>
            <p className="font-heading font-bold text-base text-white">
              Quiet hours right now
            </p>
            <p className="text-xs text-text-muted mt-1 leading-relaxed">
              Spotify playback is idle or resting between playlists.
            </p>
          </div>
        </div>

        <div className="text-[11px] font-mono text-text-muted/60">
          status: standing by
        </div>
      </div>
    );
  }

  const statusText = spotifyData.is_playing ? "Now Playing" : "Last Played";
  const displayCurrentTime = spotifyData.is_playing
    ? currentTime
    : spotifyData.current_time || 0;
  const progressPercentage = spotifyData.duration
    ? Math.min((displayCurrentTime / spotifyData.duration) * 100, 100)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="h-full min-h-[192px] rounded-2xl bg-surface/60 border border-white/10 backdrop-blur-md p-5 flex flex-col justify-between transition-all hover:border-primary/30 hover:shadow-[0_0_30px_rgba(79,255,176,0.08)] group"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {spotifyData.is_playing ? (
            <EqualizerBars />
          ) : (
            <span className="h-2 w-2 rounded-full bg-primary/60" />
          )}
          <span className="text-[11px] font-bold tracking-widest uppercase text-primary">
            {statusText}
          </span>
        </div>
        <span className="font-mono text-[11px] text-text-muted/60">
          /dev/spotify
        </span>
      </div>

      {/* Track Info */}
      <div className="flex items-center gap-3.5 my-4">
        <div className="relative h-16 w-16 shrink-0">
          <div className="relative h-full w-full rounded-xl overflow-hidden shadow-lg border border-white/10 z-10">
            {spotifyData.album_art ? (
              <Image
                src={spotifyData.album_art}
                alt={spotifyData.album || "Album Art"}
                fill
                sizes="64px"
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full bg-surface flex items-center justify-center">
                <Music className="text-text-muted" size={20} />
              </div>
            )}
          </div>

          {spotifyData.is_playing && (
            <motion.div
              className="absolute -inset-1.5 border border-primary/30 rounded-2xl pointer-events-none z-0"
              animate={{ rotate: 360 }}
              transition={{
                duration: 10,
                repeat: Number.POSITIVE_INFINITY,
                ease: "linear",
              }}
            />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <Link
            href={spotifyData.url || "https://open.spotify.com"}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={
              spotifyData.title
                ? `Listen to ${spotifyData.title} on Spotify`
                : "Listen on Spotify"
            }
            className="group/text block"
          >
            <h3 className="text-base font-bold font-heading text-white truncate mb-0.5 group-hover/text:text-primary transition-colors">
              {spotifyData.title}
            </h3>
          </Link>
          <p className="text-xs text-text-muted truncate mb-0.5">
            {spotifyData.artist}
          </p>
          <p className="text-[11px] text-text-muted/60 truncate">
            {spotifyData.album}
          </p>
        </div>

        <Link
          href={spotifyData.url || "https://open.spotify.com"}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={
            spotifyData.title
              ? `Open ${spotifyData.title} in Spotify`
              : "Open in Spotify"
          }
          className="h-8 w-8 rounded-full bg-white/5 hover:bg-primary/15 border border-white/10 hover:border-primary/30 text-text-muted hover:text-primary transition-colors flex items-center justify-center shrink-0"
        >
          <ExternalLink size={14} />
        </Link>
      </div>

      {/* Progress */}
      <div>
        <div className="w-full bg-white/10 rounded-full h-1 overflow-hidden mb-1.5">
          <motion.div
            className="bg-primary h-full rounded-full shadow-[0_0_10px_rgba(79,255,176,0.5)]"
            style={{ width: `${progressPercentage}%` }}
            layoutId="spotify-progress"
          />
        </div>
        <div className="flex justify-between text-[11px] font-mono text-text-muted/80">
          <span>
            {spotifyData.is_playing ? formatTime(displayCurrentTime) : "recent"}
          </span>
          <span>{formatTime(spotifyData.duration || 0)}</span>
        </div>
      </div>
    </motion.div>
  );
}
