import jwt from "jsonwebtoken";

const getSignedGhostAdminToken = () => {
  const [id, secret] = process.env.GHOST_ADMIN_API_KEY?.split(":") || ["", ""];
  return jwt.sign({}, Buffer.from(secret, "hex"), {
    keyid: id,
    algorithm: "HS256",
    expiresIn: "5m",
    audience: `/admin/`,
  });
};

const ghostContentAPI = async (
  endpoint: string,
  params?: Record<string, string>,
) => {
  const url = `${process.env.GHOST_URI}/ghost/api/v3/content${endpoint}?key=${process.env.GHOST_CONTENT_API_KEY}&${params ? new URLSearchParams(params) : ""}`;
  let lastError: unknown;

  for (let attempt = 0; attempt < 2; attempt++) {
    let res: Response;
    try {
      res = await fetch(url, { next: { revalidate: 3600 } });
    } catch (error) {
      lastError = error;
      if (attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, 150));
        continue;
      }
      break;
    }

    if (res.status === 404) return null;

    if (!res.ok) {
      lastError = new Error(`Ghost Content API responded with ${res.status}`);
      if ((res.status >= 500 || res.status === 429) && attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, 150));
        continue;
      }
      break;
    }

    try {
      const data = await res.json();
      if (data?.errors) return null;
      return data;
    } catch (error) {
      lastError = error;
      if (attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, 150));
      }
    }
  }

  // Propagate outages/non-404 errors instead of returning null so ISR retains
  // stale content and crawlers do not treat temporary errors as 404s.
  throw lastError instanceof Error
    ? lastError
    : new Error("Ghost Content API request failed");
};

const ghostAdminAPI = async (
  endpoint: string,
  method: string,
  params?: Record<string, string>,
  body?: Record<string, unknown>,
) => {
  const res = await fetch(
    `${process.env.GHOST_URI}/ghost/api/admin${endpoint}?key=${process.env.GHOST_ADMIN_API_KEY}&${params ? new URLSearchParams(params) : ""}`,
    {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Ghost ${getSignedGhostAdminToken()}`,
      },
      body: method === "POST" ? JSON.stringify(body) : undefined,
    },
  );
  const data = await res.json();
  if (data.errors) return null;
  return data;
};

const getPrimaryTag = (tags: PostSchema["tags"]) => {
  if (!tags || tags.length === 0) return null;
  const internalTags = ["featured", "roundup", "blog"];
  const primaryTag = tags.find(
    (tag) => !internalTags.includes(tag.name.toLowerCase()),
  );
  return primaryTag ? primaryTag.name : tags[0].name;
};

const getPosts = async (): Promise<PostSchema[]> => {
  const data = await ghostContentAPI("/posts", {
    limit: "all",
    include: "tags,authors",
    filter: "tag:blog",
  });
  if (!data) return [];
  return data.posts as PostSchema[];
};

const getFeaturedPosts = async (): Promise<PostSchema[]> => {
  const data = await ghostContentAPI("/posts", {
    limit: "3",
    include: "tags,authors",
    filter: "featured:true",
  });
  if (!data) return [];
  return data.posts as PostSchema[];
};

function rewriteGhostLinks(html: string): string {
  if (!html) return html;
  return html.replace(
    /href=(["'])https?:\/\/blog\.noufal\.dev(?:\/([^"']*))?\1/gi,
    (match, quote: string, path = "") => {
      if (path.startsWith("ghost/") || path.startsWith("content/")) {
        return match;
      }
      const trimmed = path.replace(/^\/+|\/+$/g, "");
      return trimmed
        ? `href=${quote}/blog/${trimmed}${quote}`
        : `href=${quote}/blog${quote}`;
    },
  );
}

const getPostBySlug = async (slug: string): Promise<PostSchema | null> => {
  const data = await ghostContentAPI(`/posts/slug/${slug}`, {
    include: "tags,authors",
  });
  const post = data?.posts?.[0] as PostSchema | undefined;
  if (!post) return null;
  return {
    ...post,
    html: rewriteGhostLinks(post.html),
  };
};

const subscribeMember = async (email: string, name: string) => {
  const resp = await ghostAdminAPI("/members", "POST", undefined, {
    members: [{ email, name }],
  });
  return resp;
};

export {
  getPostBySlug,
  getPosts,
  getFeaturedPosts,
  subscribeMember,
  getPrimaryTag,
};
