"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ChevronUp, Lightbulb, Shuffle } from "lucide-react";
import { useState } from "react";

interface FactDeckProps {
  facts: Fact[];
}

export default function FactDeck({ facts }: FactDeckProps) {
  const [index, setIndex] = useState(0);
  const [showAll, setShowAll] = useState(false);

  if (!facts.length) {
    return (
      <div className="h-full rounded-2xl bg-surface/50 border border-white/10 backdrop-blur-md p-5 flex flex-col justify-between">
        <div className="flex items-center gap-2">
          <Lightbulb className="h-4 w-4 text-yellow-400" />
          <span className="text-[11px] font-bold tracking-widest uppercase text-yellow-400">
            Field Notes
          </span>
        </div>
        <p className="text-sm text-text-muted my-4">
          No random facts loaded right now.
        </p>
        <span className="font-mono text-[11px] text-text-muted/60">
          facts.txt
        </span>
      </div>
    );
  }

  const currentFact = facts[index % facts.length];

  const handleShuffle = () => {
    if (facts.length <= 1) return;
    let next = Math.floor(Math.random() * facts.length);
    if (next === index) {
      next = (index + 1) % facts.length;
    }
    setIndex(next);
  };

  return (
    <div className="h-full rounded-2xl bg-surface/60 border border-white/10 backdrop-blur-md p-5 flex flex-col justify-between hover:border-yellow-400/30 transition-colors">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="h-7 w-7 rounded-lg bg-yellow-400/10 border border-yellow-400/20 flex items-center justify-center">
            <Lightbulb className="h-3.5 w-3.5 text-yellow-400" />
          </div>
          <div>
            <span className="text-[11px] font-bold tracking-widest uppercase text-yellow-400 block leading-none">
              Random Facts
            </span>
            <span className="font-mono text-[10px] text-text-muted/70">
              shuf -n 1 facts.txt
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {facts.length > 1 && (
            <button
              type="button"
              onClick={handleShuffle}
              aria-label="Shuffle to another random fact"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/5 hover:bg-yellow-400/15 border border-white/10 hover:border-yellow-400/30 px-3 py-1.5 text-xs font-medium text-text-main hover:text-yellow-300 transition-colors cursor-pointer"
            >
              <Shuffle className="h-3 w-3" />
              <span>Shuffle</span>
            </button>
          )}

          {facts.length > 1 && (
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              aria-expanded={showAll}
              className="inline-flex items-center gap-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 px-2.5 py-1.5 text-xs font-medium text-text-muted hover:text-white transition-colors cursor-pointer"
            >
              <span>{showAll ? "Hide" : `All (${facts.length})`}</span>
              {showAll ? (
                <ChevronUp className="h-3 w-3" />
              ) : (
                <ChevronDown className="h-3 w-3" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Featured Fact */}
      <div className="my-4 min-h-[60px] flex items-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="flex items-start gap-3.5"
          >
            <span className="text-2xl leading-none mt-0.5 shrink-0">
              {currentFact.icon}
            </span>
            <p className="text-base sm:text-lg font-medium text-white leading-relaxed">
              {currentFact.text}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Expandable Full Grid */}
      <AnimatePresence initial={false}>
        {showAll && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="pt-3 mt-1 mb-3 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {facts.map((fact, idx) => (
                <button
                  key={`${fact.text}-${idx}`}
                  type="button"
                  onClick={() => setIndex(idx)}
                  className={`text-left px-3 py-2 rounded-xl border text-xs transition-colors flex items-start gap-2 cursor-pointer ${
                    idx === index
                      ? "bg-yellow-400/10 border-yellow-400/30 text-white"
                      : "bg-white/5 border-white/5 text-text-muted hover:text-white hover:border-white/15"
                  }`}
                >
                  <span className="shrink-0 text-sm">{fact.icon}</span>
                  <span className="leading-snug">{fact.text}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer counter */}
      <div className="flex items-center justify-between text-[11px] font-mono text-text-muted/70">
        <span>
          entry {String(index + 1).padStart(2, "0")} /{" "}
          {String(facts.length).padStart(2, "0")}
        </span>
        <span>tap shuffle for another</span>
      </div>
    </div>
  );
}
