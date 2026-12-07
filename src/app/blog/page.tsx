import type { Metadata } from "next";
import { BlogGrid } from "@/components/blog/BlogGrid";
import { getPosts } from "@/utils/ghost";
import { SITE_URL } from "@/utils/site";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Thoughts on technology, life, and everything in between. Insights, tutorials, and stories from my journey as a developer.",
  alternates: {
    canonical: "/blog",
  },
  openGraph: {
    title: "Blog | Noufal Rahman",
    description:
      "Thoughts on technology, life, and everything in between. Insights, tutorials, and stories from my journey.",
    url: `${SITE_URL}/blog`,
  },
};

export default async function BlogPage() {
  const posts = await getPosts();

  return (
    <div className="min-h-screen pt-20 pb-24 bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto mb-16 text-center py-16">
          <h1 className="text-4xl md:text-5xl font-heading font-bold mb-6 text-foreground tracking-tight">
            Writing
          </h1>
          <p className="text-xl text-muted leading-relaxed">
            Insights, tutorials, and stories from my journey.
          </p>
        </div>

        <BlogGrid posts={posts || []} />
      </div>
    </div>
  );
}
