"use client";

import { motion } from "framer-motion";
import { ExternalLink, Music } from "lucide-react";
import Image from "next/image";

interface TopTracksProps {
  tracks: SpotifyTopTrack[];
}

export default function TopTracks({ tracks }: TopTracksProps) {
  if (!tracks.length) return null;

  return (
    <section id="top-tracks" className="py-24 sm:py-32 scroll-mt-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5 space-y-4"
        >
          <p className="text-xs font-medium uppercase tracking-widest text-primary">
            03 / On rotation
          </p>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Skip button: unused.
          </h2>
          <p className="text-sm sm:text-base text-text-muted leading-relaxed max-w-md">
            Blame these if you catch me humming.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7 divide-y divide-white/10 border-y border-white/10"
        >
          {tracks.map((track, idx) => (
            <a
              key={track.id}
              href={track.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Listen to ${track.title} by ${track.artist} on Spotify`}
              className="group py-4 flex items-center gap-4 hover:bg-white/[0.02] transition-colors"
            >
              <span className="tabular-nums text-xs text-text-muted/60 w-5 shrink-0">
                {String(idx + 1).padStart(2, "0")}
              </span>

              <div className="relative h-12 w-12 rounded-lg overflow-hidden border border-white/10 bg-surface shrink-0">
                {track.album_art ? (
                  <Image
                    src={track.album_art}
                    alt={track.album}
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-white/5">
                    <Music className="h-4 w-4 text-text-muted/60" />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="font-heading text-base font-bold text-white group-hover:text-primary transition-colors truncate">
                  {track.title}
                </h3>
                <p className="text-xs sm:text-sm text-text-muted truncate mt-0.5">
                  {track.artist} · {track.album}
                </p>
              </div>

              <ExternalLink className="h-4 w-4 text-text-muted/50 group-hover:text-primary transition-colors shrink-0" />
            </a>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
