"use server";

let cachedAccessToken: string | null = null;
let tokenExpirationTime: number | null = null;
let pendingTokenPromise: Promise<string> | null = null;

let cachedTopTracks: SpotifyTopTrack[] | null = null;
let topTracksExpirationTime: number | null = null;
const TOP_TRACKS_CACHE_MS = 3600 * 1000;

const getAccessToken = async (): Promise<string> => {
  if (cachedAccessToken && tokenExpirationTime && Date.now() < tokenExpirationTime) {
    return cachedAccessToken;
  }

  if (pendingTokenPromise) return pendingTokenPromise;

  console.log(
    "##SPOTIFYACCESSTOKEN: ",
    cachedAccessToken
      ? tokenExpirationTime
        ? Date.now() > tokenExpirationTime
          ? "Token expiry time exceeded"
          : "Token not expired"
        : "Token expiration time not found"
      : "Token not found",
  );
  console.log("##SPOTIFYACCESSTOKEN: Spotify access token expired, getting new access token.");

  pendingTokenPromise = (async () => {
    try {
      const response = await fetch("https://accounts.spotify.com/api/token", {
        method: "POST",
        headers: {
          Authorization: `Basic ${Buffer.from(
            `${process.env.SPOTIFY_CLIENT_ID_1}:${process.env.SPOTIFY_CLIENT_SECRET_1}`,
          ).toString("base64")}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          grant_type: "refresh_token",
          refresh_token: process.env.SPOTIFY_REFRESH_TOKEN_! || "",
        }),
        cache: "no-store",
      });
      if (!response.ok) {
        console.log(
          "##SPOTIFYACCESSTOKEN: Failed to get access token. Status:",
          response.status,
          await response.text(),
        );
        return "";
      }
      const data = await response.json();
      if (!data.access_token) {
        console.log("##SPOTIFYACCESSTOKEN: Missing access_token in response:", data);
        return "";
      }
      cachedAccessToken = data.access_token as string;
      tokenExpirationTime = Date.now() + 3600 * 1000;
      return cachedAccessToken;
    } finally {
      pendingTokenPromise = null;
    }
  })();

  return pendingTokenPromise;
};

const getLastPlayed = async (token: string): Promise<SpotifyData> => {
  const response = await fetch("https://api.spotify.com/v1/me/player/recently-played", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });
  if (response.status !== 200) {
    console.log("##SPOTIFYNODATA: ", response.status, await response.text());
    return { is_playing: null } as SpotifyData;
  }
  const data = await response.json();
  const track = data.items[0].track;
  return {
    duration: track.duration_ms,
    is_playing: false,
    title: track.name,
    artist: track.artists.map((artist: { name: string }) => artist.name).join(", "),
    album: track.album.name,
    album_art: track.album.images[0].url,
    url: track.external_urls.spotify,
    preview: track.preview_url,
  };
};

const getCurrentlyPlaying = async (): Promise<SpotifyData> => {
  const accessToken = await getAccessToken();
  if (!accessToken) return { is_playing: null } as SpotifyData;

  const response = await fetch("https://api.spotify.com/v1/me/player/currently-playing", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    cache: "no-store",
  });
  if (response.status === 401) {
    cachedAccessToken = null;
    tokenExpirationTime = null;
    return await getCurrentlyPlaying();
  }
  if (response.status !== 200) {
    if (response.status !== 204) {
      console.log("##SPOTIFYCURRENTLYPLAYING: ", response.status, await response.text());
    }
    return await getLastPlayed(accessToken);
  }
  const data = await response.json();
  return {
    current_time: data?.progress_ms,
    duration: data?.item?.duration_ms,
    is_playing: data?.is_playing,
    title: data?.item?.name,
    artist: data?.item?.artists.map((artist: { name: string }) => artist.name).join(", "),
    album: data?.item?.album.name,
    album_art: data?.item?.album.images[0].url,
    url: data?.item?.external_urls.spotify,
    preview: data?.item?.preview_url,
  };
};

const getTopTracks = async (
  timeRange: "short_term" | "medium_term" | "long_term" = "medium_term",
  limit = 5,
): Promise<SpotifyTopTrack[]> => {
  if (cachedTopTracks && topTracksExpirationTime && Date.now() < topTracksExpirationTime) {
    return cachedTopTracks;
  }

  const accessToken = await getAccessToken();
  if (!accessToken) return [];

  const response = await fetch(
    `https://api.spotify.com/v1/me/top/tracks?time_range=${timeRange}&limit=${limit}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      cache: "no-store",
    },
  );
  if (response.status === 401) {
    cachedAccessToken = null;
    tokenExpirationTime = null;
    return await getTopTracks(timeRange, limit);
  }
  if (response.status !== 200) {
    console.log("##SPOTIFYTOPTRACKS: ", response.status, await response.text());
    return [];
  }
  const data = await response.json();
  const tracks: SpotifyTopTrack[] = (data.items || []).map(
    (track: {
      id: string;
      name: string;
      artists: { name: string }[];
      album: { name: string; images: { url: string }[] };
      external_urls: { spotify: string };
    }) => ({
      id: track.id,
      title: track.name,
      artist: track.artists.map((artist) => artist.name).join(", "),
      album: track.album.name,
      album_art: track.album.images?.[0]?.url || "",
      url: track.external_urls.spotify,
    }),
  );

  if (tracks.length > 0) {
    cachedTopTracks = tracks;
    topTracksExpirationTime = Date.now() + TOP_TRACKS_CACHE_MS;
  }

  return tracks;
};

export { getCurrentlyPlaying, getLastPlayed, getTopTracks };
