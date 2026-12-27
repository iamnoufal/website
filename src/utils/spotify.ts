"use server";

let cachedAccessToken: string | null = null;
let tokenExpirationTime: number | null = null;

const getAccessToken = async (): Promise<string> => {
  if (cachedAccessToken && tokenExpirationTime && Date.now() < tokenExpirationTime) {
    return cachedAccessToken;
  }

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

  const response = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(
        `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`,
      ).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: process.env.SPOTIFY_REFRESH_TOKEN || "",
    }),
    cache: "no-store",
  });
  const data = await response.json();
  if (response.status !== 200) {
    console.log(
      "##SPOTIFYACCESSTOKEN: Failed to get access token. Status: ",
      response.status,
      data,
    );
  }
  cachedAccessToken = data.access_token as string;
  tokenExpirationTime = Date.now() + 3600 * 1000;
  return cachedAccessToken;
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
  if (response.status !== 200) return await getLastPlayed(accessToken);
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
  const accessToken = await getAccessToken();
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
  return (data.items || []).map(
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
};

export { getCurrentlyPlaying, getLastPlayed, getTopTracks };
