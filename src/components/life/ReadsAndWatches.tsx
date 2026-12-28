"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, BookOpen, Clapperboard, Star } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";

interface ReadsAndWatchesProps {
  movies: Movie[];
  books: Book[];
}

export default function ReadsAndWatches({ movies, books }: ReadsAndWatchesProps) {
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

  return (
    <section id="reads-and-watches" className="py-24 sm:py-32 scroll-mt-24">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="mb-14 max-w-2xl"
      >
        <p className="text-xs font-medium uppercase tracking-widest text-primary mb-3">
          04 / Off the clock
        </p>
        <h2 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-white">
          Reads &amp; Watches
        </h2>
        <p className="text-sm sm:text-base text-text-muted leading-relaxed mt-4">
          Movies are frequent — old classics mixed with whatever recent gem sticks with me. Books
          are slower: trying to turn a couple of reads a year into a real habit.
        </p>
      </motion.div>

      <div className="space-y-16">
        {movies.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-text-muted pb-3 mb-8 border-b border-white/10">
              <Clapperboard className="h-3.5 w-3.5 text-primary" />
              <span>Cinema</span>
              <span className="ml-auto text-text-muted/60">{movies.length}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-10">
              {movies.map((movie) => (
                <div
                  key={`${movie.title}-${movie.youtubeId}`}
                  className="group flex flex-col gap-2"
                >
                  <div className="flex items-center gap-2 tabular-nums text-xs text-text-muted/70">
                    <span>{movie.year}</span>
                    {movie.tag && (
                      <>
                        <span>·</span>
                        <span>{movie.tag}</span>
                      </>
                    )}
                  </div>

                  <h3 className="font-heading text-lg font-bold text-white group-hover:text-primary transition-colors leading-snug">
                    {movie.title}
                  </h3>

                  {movie.note && (
                    <p className="text-sm text-text-muted leading-relaxed">{movie.note}</p>
                  )}

                  <a
                    href={`https://www.youtube.com/watch?v=${movie.youtubeId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Watch trailer for ${movie.title} on YouTube`}
                    className="mt-1 inline-flex w-fit items-center gap-1 text-xs font-medium text-text-muted hover:text-primary transition-colors"
                  >
                    <span>Trailer</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {orderedBooks.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-text-muted pb-3 mb-8 border-b border-white/10">
              <BookOpen className="h-3.5 w-3.5 text-primary" />
              <span>Reading</span>
              <span className="ml-auto text-text-muted/60">{books.length}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
              {orderedBooks.map((book) => (
                <div key={`${book.title}-${book.author}`} className="flex items-start gap-4">
                  <div className="relative w-12 sm:w-14 aspect-2/3 rounded-md overflow-hidden bg-surface shrink-0">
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
                        <span
                          className={
                            book.status.toLowerCase().includes("reading")
                              ? "inline-flex items-center rounded-full border border-primary/40 px-2.5 py-0.5 text-xs font-medium lowercase text-primary"
                              : "text-xs font-medium lowercase text-text-muted/80"
                          }
                        >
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

                    <h3 className="font-heading text-base font-bold text-white leading-snug">
                      {book.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-text-muted mt-0.5">{book.author}</p>
                    {book.note && (
                      <p className="text-sm text-text-muted/90 mt-2 leading-relaxed">{book.note}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
