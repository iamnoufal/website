"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Clapperboard, ExternalLink, Play, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

interface CinemaShelfProps {
  movies: Movie[];
}

export default function CinemaShelf({ movies }: CinemaShelfProps) {
  const [activeMovie, setActiveMovie] = useState<Movie | null>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveMovie(null);
    };

    const blockScroll = (e: Event) => {
      e.stopPropagation();
    };

    if (activeMovie) {
      document.addEventListener("keydown", handleEsc);
      document.body.style.overflow = "hidden";
      window.__lenis?.stop();

      const overlay = overlayRef.current;
      if (overlay) {
        overlay.addEventListener("wheel", blockScroll, { passive: false });
        overlay.addEventListener("touchmove", blockScroll, { passive: false });
      }
    }

    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "";
      window.__lenis?.start();

      const overlay = overlayRef.current;
      if (overlay) {
        overlay.removeEventListener("wheel", blockScroll);
        overlay.removeEventListener("touchmove", blockScroll);
      }
    };
  }, [activeMovie]);

  if (!movies.length) return null;

  return (
    <section id="cinema-picks" className="scroll-mt-24">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
            <Clapperboard className="text-primary h-5 w-5" />
          </div>
          <div>
            <h2 className="font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Cinema Picks
            </h2>
            <p className="text-xs font-mono text-text-muted mt-1">
              tail -n {movies.length} recommended_watches.log · classics &
              recent favorites
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {movies.map((movie, index) => (
          <motion.div
            key={`${movie.title}-${movie.youtubeId}`}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: index * 0.05 }}
            viewport={{ once: true }}
            className="group rounded-2xl overflow-hidden bg-surface/50 border border-white/10 backdrop-blur-sm hover:border-primary/35 transition-all duration-300 flex flex-col"
          >
            <button
              type="button"
              onClick={() => setActiveMovie(movie)}
              aria-label={`Play trailer for ${movie.title}`}
              className="relative aspect-video w-full overflow-hidden text-left cursor-pointer"
            >
              <Image
                src={`https://img.youtube.com/vi/${movie.youtubeId}/hqdefault.jpg`}
                alt={`${movie.title} trailer thumbnail`}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-linear-to-t from-background/80 via-black/25 to-transparent group-hover:bg-black/40 transition-colors flex items-center justify-center">
                <div className="h-11 w-11 rounded-full bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center group-hover:bg-primary group-hover:border-primary group-hover:scale-110 transition-all duration-300">
                  <Play className="w-4 h-4 text-white group-hover:text-background fill-current ml-0.5" />
                </div>
              </div>

              {movie.tag && (
                <span className="absolute top-2.5 left-2.5 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-background/80 backdrop-blur-md border border-white/15 text-primary">
                  {movie.tag}
                </span>
              )}
            </button>

            <div className="p-4 flex-1 flex flex-col justify-between gap-2">
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-white font-heading font-bold text-sm leading-snug group-hover:text-primary transition-colors">
                    {movie.title}
                  </h3>
                  <span className="text-[11px] font-mono text-text-muted shrink-0">
                    {movie.year}
                  </span>
                </div>

                {movie.note && (
                  <p className="text-xs text-text-muted mt-1.5 leading-relaxed line-clamp-2">
                    {movie.note}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-white/5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setActiveMovie(movie)}
                  className="text-primary hover:text-accent font-medium transition-colors cursor-pointer"
                >
                  Watch trailer
                </button>
                <a
                  href={`https://www.youtube.com/watch?v=${movie.youtubeId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${movie.title} trailer on YouTube`}
                  className="inline-flex items-center gap-1 text-text-muted hover:text-white transition-colors"
                >
                  <span>YouTube</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Inline Trailer Modal */}
      <AnimatePresence>
        {activeMovie && (
          <motion.div
            ref={overlayRef}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setActiveMovie(null)}
            onWheel={(e) => e.stopPropagation()}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ overscrollBehavior: "contain" }}
          >
            <div className="absolute inset-0 bg-black/80 backdrop-blur-md" />

            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={`${activeMovie.title} trailer`}
              className="relative z-10 w-full max-w-3xl rounded-2xl bg-surface border border-white/15 overflow-hidden shadow-2xl"
            >
              <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-white/10">
                <div>
                  <h3 className="font-heading font-bold text-white text-base sm:text-lg">
                    {activeMovie.title}{" "}
                    <span className="text-text-muted font-normal text-sm">
                      ({activeMovie.year})
                    </span>
                  </h3>
                  {activeMovie.note && (
                    <p className="text-xs text-text-muted mt-0.5">
                      {activeMovie.note}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={`https://www.youtube.com/watch?v=${activeMovie.youtubeId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${activeMovie.title} on YouTube`}
                    className="h-8 px-3 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-text-muted hover:text-white inline-flex items-center gap-1.5 transition-colors"
                  >
                    <span>YouTube</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setActiveMovie(null)}
                    aria-label="Close trailer modal"
                    className="h-8 w-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-text-muted hover:text-white transition-colors cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="aspect-video w-full bg-black">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${activeMovie.youtubeId}?autoplay=1`}
                  title={`${activeMovie.title} trailer`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
