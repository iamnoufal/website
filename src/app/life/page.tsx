import { MapPin } from "lucide-react";
import type { Metadata } from "next";
import ReadsAndWatches from "@/components/life/ReadsAndWatches";
import Reveal from "@/components/life/Reveal";
import SpotifyWidget from "@/components/life/SpotifyWidget";
import TravelAtlas from "@/components/life/TravelAtlas";
import { getPostBySlug } from "@/utils/ghost";
import { getLibrary, getRecentMovies, getTravelLogs } from "@/utils/sheets";
import { SITE_URL } from "@/utils/site";
import { getCurrentlyPlaying } from "@/utils/spotify";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Life",
  description:
    "OfflineMode.exe — Music on repeat, trips worth writing about, and the films and books that stick around.",
  alternates: {
    canonical: "/life",
  },
  openGraph: {
    title: "Life | Noufal Rahman",
    description:
      "Music on repeat, trips worth writing about, and the films and books that stick around.",
    url: `${SITE_URL}/life`,
  },
};

function extractBlogSlug(link?: string): string | null {
  if (!link) return null;
  if (!link.startsWith("http")) {
    return link.replace(/^\/?blog\//, "").replace(/^\/+/, "");
  }
  return null;
}

export default async function LifePage() {
  const [{ logs: travelLogs, currentLocation }, movies, books, spotifyData] =
    await Promise.all([
      getTravelLogs(),
      getRecentMovies(),
      getLibrary(),
      getCurrentlyPlaying().catch(() => null),
    ]);

  const uniqueSlugs = Array.from(
    new Set(
      travelLogs
        .flatMap((log) => log.visits.map((v) => extractBlogSlug(v.link)))
        .filter((slug): slug is string => Boolean(slug)),
    ),
  );

  const fetchedPosts = await Promise.all(
    uniqueSlugs.map(async (slug) => {
      try {
        const post = await getPostBySlug(slug);
        return { slug, post };
      } catch {
        return { slug, post: null };
      }
    }),
  );

  const storiesBySlug: Record<string, TravelStory> = {};
  for (const { slug, post } of fetchedPosts) {
    if (post) {
      storiesBySlug[slug] = {
        slug: post.slug || slug,
        title: post.title,
        excerpt: post.excerpt,
        feature_image: post.feature_image,
        reading_time: post.reading_time,
      };
    }
  }

  const storiesCount = travelLogs.reduce(
    (acc, log) => acc + log.visits.filter((v) => Boolean(v.link)).length,
    0,
  );

  const isOverride = currentLocation.type === "override";
  const isKarur =
    currentLocation.type === "weekend" ||
    currentLocation.location.toLowerCase() === "karur";
  const locationContext = isOverride
    ? "Away from the usual routine"
    : isKarur
      ? "Weekend · Home"
      : "Weekday · Zoho";

  return (
    <div
      id="life-page-root"
      className="min-h-screen pt-28 pb-28 relative overflow-x-clip"
    >
      <div className="absolute top-0 left-0 h-96 w-96 rounded-full bg-secondary/10 blur-3xl filter -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
      <div className="absolute top-40 right-0 h-72 w-72 rounded-full bg-accent/5 blur-3xl filter translate-x-1/3 pointer-events-none" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
        <header className="pt-14 pb-24 sm:pt-20 sm:pb-32">
          <Reveal>
            <div className="mb-6 inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1.5 text-xs font-medium text-primary gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
              </span>
              <span>Online, mostly offline</span>
            </div>
          </Reveal>

          <Reveal delay={0.06}>
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-heading text-white mb-6 tracking-tight font-bold">
              OfflineMode
              <span className="text-transparent bg-clip-text bg-linear-to-r from-primary to-accent">
                .exe
              </span>
            </h1>
          </Reveal>

          <Reveal delay={0.12}>
            <p className="text-base sm:text-xl text-text-muted max-w-2xl leading-relaxed">
              Music on repeat, trips worth writing about, and the films and
              books that stick around.
            </p>
          </Reveal>

          <Reveal delay={0.18}>
            <nav
              aria-label="Life page sections"
              className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm font-mono text-text-muted"
            >
              <a
                href="#right-now"
                className="hover:text-primary transition-colors"
              >
                Right now
              </a>
              <a
                href="#travel-atlas"
                className="hover:text-primary transition-colors"
              >
                On the map
              </a>
              <a
                href="#reads-and-watches"
                className="hover:text-primary transition-colors"
              >
                Off the clock
              </a>
            </nav>
          </Reveal>
        </header>

        <section
          id="right-now"
          className="py-24 sm:py-32 border-t border-white/10 scroll-mt-24"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-center">
            <Reveal className="lg:col-span-7 space-y-6">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-primary mb-3">
                  Right now
                </p>
                <h2 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
                  Between workweeks and slow weekends.
                </h2>
                <p className="text-sm sm:text-base text-text-muted leading-relaxed mt-4 max-w-xl">
                  Work pulls me to Madurai, home pulls me back to Karur, and
                  good music keeps the ride going.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                <span className="inline-flex items-center gap-2 text-white font-medium">
                  <MapPin className="h-4 w-4 text-primary" />
                  <span>{currentLocation.location}</span>
                </span>
                <span className="text-text-muted">{locationContext}</span>
              </div>

              <p className="font-mono text-xs text-text-muted/80">
                {travelLogs.length}{" "}
                {travelLogs.length === 1 ? "place" : "places"}
                {storiesCount > 0
                  ? ` · ${storiesCount} ${storiesCount === 1 ? "story" : "stories"}`
                  : ""}
                {movies.length > 0 ? ` · ${movies.length} films` : ""}
                {books.length > 0
                  ? ` · ${books.length} ${books.length === 1 ? "book" : "books"}`
                  : ""}
              </p>
            </Reveal>

            <Reveal
              delay={0.1}
              className="lg:col-span-5 w-full max-w-md lg:ml-auto"
            >
              <SpotifyWidget initialData={spotifyData} />
            </Reveal>
          </div>
        </section>

        <TravelAtlas
          logs={travelLogs}
          currentLocation={currentLocation}
          storiesBySlug={storiesBySlug}
        />

        <ReadsAndWatches movies={movies} books={books} />
      </div>
    </div>
  );
}
