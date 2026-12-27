interface PostSchema {
  id: string;
  title: string;
  slug: string;
  html: string;
  published_at: string;
  updated_at?: string;
  feature_image: string;
  excerpt: string;
  meta_title?: string | null;
  meta_description?: string | null;
  canonical_url?: string | null;
  tags: Array<{
    id: string;
    name: string;
  }>;
  authors: Array<string>;
  reading_time: number;
  featured: true;
}

interface SpotifyData {
  current_time?: number;
  duration: number;
  is_playing: boolean | null;
  title: string;
  artist: string;
  album: string;
  album_art: string;
  url: string;
  preview: string;
}

interface SpotifyTopTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  album_art: string;
  url: string;
}

interface FlowData {
  title: string;
  description: string;
  emoji: string;
  single: boolean;
  time: string;
  order: number;
  image: {
    url: string;
    alternativeText: string;
  };
}

interface TravelLog {
  location: string;
  latestDate: string;
  coords?: {
    lat: number;
    lng: number;
  };
  visits: {
    date: string;
    status: string;
    link?: string;
  }[];
}

interface TravelStory {
  slug: string;
  title: string;
  excerpt: string;
  feature_image?: string;
  reading_time?: number;
}

interface CurrentLocation {
  location: string;
  type: "weekday" | "weekend" | "override";
}

interface Movie {
  title: string;
  year: string;
  youtubeId: string;
  note?: string;
  tag?: string;
}

interface Book {
  title: string;
  author: string;
  cover: string;
  rating: number;
  status?: string;
  note?: string;
}

interface Fact {
  icon: string;
  text: string;
}

interface SubscribeState {
  success: boolean;
  message: string;
}

interface TurnstileVerifyResponse {
  success: boolean;
  action?: string;
  hostname?: string;
  "error-codes"?: string[];
}

interface TurnstileRenderOptions {
  sitekey: string;
  action?: string;
  theme?: "light" | "dark" | "auto";
  callback?: (token: string) => void;
  "expired-callback"?: () => void;
  "error-callback"?: () => void;
}

interface TurnstileApi {
  render: (container: HTMLElement, options: TurnstileRenderOptions) => string;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
}

interface Window {
  turnstile?: TurnstileApi;
}
