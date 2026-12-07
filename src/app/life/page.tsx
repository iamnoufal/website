import type { Metadata } from "next";
import CinemaShelf from "@/components/life/CinemaShelf";
import LifeBento from "@/components/life/LifeBento";
import TravelAtlas from "@/components/life/TravelAtlas";
import { getPostBySlug } from "@/utils/ghost";
import {
  getLibrary,
  getRandomFacts,
  getRecentMovies,
  getTravelLogs,
} from "@/utils/sheets";
import { SITE_URL } from "@/utils/site";

export const metadata: Metadata = {
  title: "Life",
  description:
    "OfflineMode.exe — Life beyond code. Music on rotation, India travel atlas, cinema recommendations, and what I'm slowly reading.",
  alternates: {
    canonical: "/life",
  },
  openGraph: {
    title: "Life | Noufal Rahman",
    description:
      "Life beyond code. Music on rotation, India travel atlas, cinema recommendations, and what I'm slowly reading.",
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
  const [{ logs: travelLogs, currentLocation }, movies, books, facts] =
    await Promise.all([
      getTravelLogs(),
      getRecentMovies(),
      getLibrary(),
      getRandomFacts(),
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

  return (
    <div
      id="life-page-root"
      className="min-h-screen pt-28 pb-24 relative overflow-x-clip"
    >
      {/* Background Decorative Elements */}
      <div className="absolute top-0 left-0 h-96 w-96 rounded-full bg-secondary/10 blur-3xl filter -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
      <div className="absolute top-40 right-0 h-72 w-72 rounded-full bg-accent/5 blur-3xl filter translate-x-1/3 pointer-events-none" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Compact OfflineMode.exe Hero */}
        <header className="pt-8 pb-12 mb-10 border-b border-white/10">
          <div className="mb-5 inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1.5 text-xs font-medium text-primary gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
            </span>
            <span>Online, mostly offline</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-heading text-white mb-4 tracking-tight font-bold">
            OfflineMode
            <span className="text-transparent bg-clip-text bg-linear-to-r from-primary to-accent">
              .exe
            </span>
          </h1>
          <p className="text-base sm:text-lg text-text-muted max-w-2xl leading-relaxed">
            Beyond Zoho &amp; terminals — what&apos;s playing on Spotify,
            occasional escapes across India, cinema worth recommending, and
            slowly building a reading habit.
          </p>
        </header>

        {/* Live Bento Pulse */}
        <LifeBento
          currentLocation={currentLocation}
          books={books}
          facts={facts}
          placesCount={travelLogs.length}
          storiesCount={storiesCount}
          moviesCount={movies.length}
        />

        {/* Interactive India Travel Atlas */}
        <TravelAtlas
          logs={travelLogs}
          currentLocation={currentLocation}
          storiesBySlug={storiesBySlug}
        />

        {/* Minimal Cinema Recommendations */}
        <CinemaShelf movies={movies} />
      </div>
    </div>
  );
}
