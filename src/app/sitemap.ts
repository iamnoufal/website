import type { MetadataRoute } from "next";
import { getPosts } from "@/utils/ghost";
import { SITE_URL } from "@/utils/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let posts: PostSchema[] = [];
  try {
    posts = (await getPosts()) || [];
  } catch {
    posts = [];
  }

  const latestPostDate =
    posts.length > 0
      ? new Date(posts[0].updated_at || posts[0].published_at)
      : undefined;

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/blog`,
      ...(latestPostDate && { lastModified: latestPostDate }),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/docs`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/life`,
      changeFrequency: "weekly",
      priority: 0.7,
    },
  ];

  const blogPages: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    lastModified: new Date(post.updated_at || post.published_at),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...staticPages, ...blogPages];
}
