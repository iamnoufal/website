"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, ChevronLeft, ChevronRight, Star } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";

interface NightstandCardProps {
  books: Book[];
}

export default function NightstandCard({ books }: NightstandCardProps) {
  // Prioritize a book marked as "Reading" first
  const orderedBooks = useMemo(() => {
    if (!books.length) return [];
    const readingIndex = books.findIndex((b) =>
      b.status?.toLowerCase().includes("reading"),
    );
    if (readingIndex <= 0) return books;
    const copy = [...books];
    const [active] = copy.splice(readingIndex, 1);
    return [active, ...copy];
  }, [books]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [failedCovers, setFailedCovers] = useState<Record<string, boolean>>({});

  if (!orderedBooks.length) {
    return (
      <div className="h-full min-h-[192px] rounded-2xl bg-surface/50 border border-white/10 backdrop-blur-md p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-accent" />
            <span className="text-[11px] font-bold tracking-widest uppercase text-accent">
              Nightstand
            </span>
          </div>
          <span className="font-mono text-[11px] text-text-muted/60">
            reader.app
          </span>
        </div>

        <div className="my-4">
          <h3 className="font-heading font-bold text-white text-base mb-1">
            Building the habit
          </h3>
          <p className="text-xs text-text-muted leading-relaxed">
            Picking up a book slowly—only a couple a year, but always trying to
            make time for one.
          </p>
        </div>

        <span className="text-[11px] font-mono text-text-muted/60">
          queue: open for recommendations
        </span>
      </div>
    );
  }

  const book = orderedBooks[activeIndex];
  const hasMultiple = orderedBooks.length > 1;
  const statusLabel =
    book.status || (activeIndex === 0 ? "Recent Read" : "Finished");

  const prevBook = () => {
    setActiveIndex((prev) => (prev === 0 ? orderedBooks.length - 1 : prev - 1));
  };

  const nextBook = () => {
    setActiveIndex((prev) => (prev === orderedBooks.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="h-full min-h-[192px] rounded-2xl bg-surface/60 border border-white/10 backdrop-blur-md p-5 flex flex-col justify-between hover:border-primary/30 transition-colors">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BookOpen className="h-3.5 w-3.5 text-accent" />
          <span className="text-[11px] font-bold tracking-widest uppercase text-accent">
            Nightstand
          </span>
        </div>

        {hasMultiple ? (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={prevBook}
              aria-label="Previous book"
              className="h-6 w-6 rounded-md bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-text-muted hover:text-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="font-mono text-[10px] text-text-muted px-1">
              {activeIndex + 1}/{orderedBooks.length}
            </span>
            <button
              type="button"
              onClick={nextBook}
              aria-label="Next book"
              className="h-6 w-6 rounded-md bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-text-muted hover:text-white transition-colors cursor-pointer"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <span className="font-mono text-[11px] text-text-muted/60">
            reader.app
          </span>
        )}
      </div>

      {/* Book Spotlight */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${book.title}-${activeIndex}`}
          initial={{ opacity: 0, x: 8 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -8 }}
          transition={{ duration: 0.2 }}
          className="flex gap-3.5 items-start my-3"
        >
          <div className="relative w-14 aspect-2/3 rounded-lg overflow-hidden border border-white/10 bg-surface shrink-0 shadow-md">
            {book.cover && !failedCovers[book.cover] ? (
              <Image
                src={book.cover}
                alt={book.title}
                fill
                sizes="56px"
                onError={() =>
                  setFailedCovers((prev) => ({ ...prev, [book.cover]: true }))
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
            <span className="inline-block text-[10px] font-medium text-primary bg-primary/10 border border-primary/20 px-2 py-0.5 rounded-full mb-1.5">
              {statusLabel}
            </span>
            <h3 className="text-sm font-bold font-heading text-white leading-snug line-clamp-2">
              {book.title}
            </h3>
            <p className="text-xs text-text-muted truncate mt-0.5">
              {book.author}
            </p>

            {book.rating > 0 && (
              <div className="flex items-center gap-0.5 mt-1.5">
                <span className="sr-only">
                  Rated {book.rating} out of 5 stars
                </span>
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
        </motion.div>
      </AnimatePresence>

      {/* Footer note */}
      <p className="text-[11px] text-text-muted/80 line-clamp-2 leading-relaxed">
        {book.note ||
          "Taking it slow — 1 or 2 reads a year, building the habit."}
      </p>
    </div>
  );
}
