"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, Clapperboard, Play, Star } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";

interface ReadsAndWatchesProps {
  movies: Movie[];
  books: Book[];
}

type CultureTab = "cinema" | "reading";

export default function ReadsAndWatches({ movies, books }: ReadsAndWatchesProps) {
  const defaultTab: CultureTab = movies.length > 0 ? "cinema" : "reading";
  const [activeTab, setActiveTab] = useState<CultureTab>(defaultTab);
  const [failedCovers, setFailedCovers] = useState<Record<string, boolean>>({});

  const orderedBooks = useMemo(() => {
    if (!books.length) return [];
    const readingIndex = books.findIndex((b) => b.status?.toLowerCase().includes("reading"));
    if (readingIndex <= 0) return books;
    const copy = [...books];
    const [active] = copy.splice(readingIndex, 1);
    return [active, ...copy];
  }, [books]);

  if (!movies.length && !books.length) return null;

  const tabs: { id: CultureTab; label: string; count: number }[] = [
    { id: "cinema", label: "Cinema", count: movies.length },
    { id: "reading", label: "Reading", count: books.length },
  ];

  return (
    <section id="reads-and-watches" className="py-24 sm:py-32 scroll-mt-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5 space-y-6"
        >
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-primary mb-3">
              03 / Off the clock
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Reads &amp; Watches
            </h2>
            <p className="text-sm sm:text-base text-text-muted leading-relaxed mt-4 max-w-md">
              Movies are frequent — old classics mixed with whatever recent gem sticks with me.
              Books are slower: trying to turn a couple of reads a year into a real habit.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Reads and Watches categories"
            className="inline-flex items-center gap-1 rounded-full bg-surface/60 border border-white/10 p-1"
          >
            {tabs.map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer inline-flex items-center gap-2 ${
                    isSelected ? "text-background" : "text-text-muted hover:text-white"
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="culture-tab-pill"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-full bg-primary"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    {tab.id === "cinema" ? (
                      <Clapperboard className="h-3.5 w-3.5" />
                    ) : (
                      <BookOpen className="h-3.5 w-3.5" />
                    )}
                    <span>{tab.label}</span>
                    <span
                      className={`font-mono text-[11px] ${
                        isSelected ? "text-background/70" : "text-text-muted/70"
                      }`}
                    >
                      {tab.count}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7"
        >
          <AnimatePresence mode="wait">
            {activeTab === "cinema" ? (
              <motion.div
                key="cinema"
                role="tabpanel"
                aria-label="Cinema recommendations"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="divide-y divide-white/10 border-y border-white/10"
              >
                {movies.length === 0 ? (
                  <p className="py-10 text-sm text-text-muted">No films queued up right now.</p>
                ) : (
                  movies.map((movie) => (
                    <div
                      key={`${movie.title}-${movie.youtubeId}`}
                      className="group py-5 flex items-start sm:items-center justify-between gap-4"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                          <h3 className="font-heading text-lg font-bold text-white group-hover:text-primary transition-colors">
                            {movie.title}
                          </h3>
                          <span className="font-mono text-xs text-text-muted">{movie.year}</span>
                          {movie.tag && (
                            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-primary/10 border border-primary/20 text-primary">
                              {movie.tag}
                            </span>
                          )}
                        </div>
                        {movie.note && (
                          <p className="text-sm text-text-muted mt-1.5 leading-relaxed max-w-xl">
                            {movie.note}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <a
                          href={`https://www.youtube.com/watch?v=${movie.youtubeId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Watch trailer for ${movie.title} on YouTube`}
                          className="inline-flex items-center gap-1.5 rounded-full bg-white/5 hover:bg-primary/15 border border-white/10 hover:border-primary/35 px-3 py-1.5 text-xs font-medium text-text-main hover:text-primary transition-colors"
                        >
                          <Play className="h-3 w-3 fill-current" />
                          <span>Trailer</span>
                        </a>
                      </div>
                    </div>
                  ))
                )}
              </motion.div>
            ) : (
              <motion.div
                key="reading"
                role="tabpanel"
                aria-label="Reading list"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="divide-y divide-white/10 border-y border-white/10"
              >
                {orderedBooks.length === 0 ? (
                  <p className="py-10 text-sm text-text-muted">
                    Building the reading habit slowly — open for good recommendations.
                  </p>
                ) : (
                  orderedBooks.map((book) => (
                    <div
                      key={`${book.title}-${book.author}`}
                      className="py-5 flex items-start gap-4"
                    >
                      <div className="relative w-12 sm:w-14 aspect-2/3 rounded-lg overflow-hidden border border-white/10 bg-surface shrink-0">
                        {book.cover && !failedCovers[book.cover] ? (
                          <Image
                            src={book.cover}
                            alt={book.title}
                            fill
                            sizes="56px"
                            onError={() =>
                              setFailedCovers((prev) => ({
                                ...prev,
                                [book.cover]: true,
                              }))
                            }
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-white/5">
                            <BookOpen className="h-5 w-5 text-text-muted/60" />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          {book.status && (
                            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-primary/10 border border-primary/20 text-primary">
                              {book.status}
                            </span>
                          )}
                          {book.rating > 0 && (
                            <div className="flex items-center gap-0.5">
                              <span className="sr-only">Rated {book.rating} out of 5 stars</span>
                              {[1, 2, 3, 4, 5].map((starNum) => (
                                <Star
                                  key={starNum}
                                  aria-hidden="true"
                                  className={`w-3 h-3 ${
                                    starNum <= book.rating
                                      ? "text-yellow-400 fill-yellow-400"
                                      : "text-white/15"
                                  }`}
                                />
                              ))}
                            </div>
                          )}
                        </div>

                        <h3 className="font-heading text-base sm:text-lg font-bold text-white leading-snug">
                          {book.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-text-muted mt-0.5">{book.author}</p>
                        {book.note && (
                          <p className="text-sm text-text-muted/90 mt-2 leading-relaxed">
                            {book.note}
                          </p>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
