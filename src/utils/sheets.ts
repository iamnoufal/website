// All types are declared globally in utils/types.d.ts

// ---------------------------------------------------------------------------
// Shared CSV helper
// ---------------------------------------------------------------------------

function parseCsvRow(row: string): string[] {
  const fields: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < row.length; i++) {
    const char = row[i];
    if (char === '"') {
      if (inQuotes && row[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      fields.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  fields.push(current.trim());
  return fields;
}

function parseSafeDate(value: string): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function parseCoords(value: string): { lat: number; lng: number } | undefined {
  if (!value) return undefined;
  const parts = value.split(",").map((part) => Number.parseFloat(part.trim()));
  if (
    parts.length === 2 &&
    !Number.isNaN(parts[0]) &&
    !Number.isNaN(parts[1])
  ) {
    return { lat: parts[0], lng: parts[1] };
  }
  return undefined;
}

async function fetchSheetCsv(gid: string): Promise<string[][]> {
  const baseUrl = process.env.GOOGLE_SHEET_CSV_URL;
  if (!baseUrl) {
    console.warn("GOOGLE_SHEET_CSV_URL not set");
    return [];
  }

  // Append gid to the published CSV URL
  // Base format: https://docs.google.com/spreadsheets/d/e/.../pub?output=csv
  const url = `${baseUrl}&gid=${gid}`;

  try {
    const response = await fetch(url, { next: { revalidate: 3600 } });
    if (!response.ok) {
      console.error(`Failed to fetch sheet gid=${gid}:`, response.status);
      return [];
    }
    const csv = await response.text();
    const lines = csv.trim().split(/\r?\n/);
    if (lines.length < 2) return [];
    // Return data rows (skip header), each parsed into columns
    return lines.slice(1).map(parseCsvRow);
  } catch (error) {
    console.error(`Error fetching sheet gid=${gid}:`, error);
    return [];
  }
}

// ---------------------------------------------------------------------------
// Travel Logs
// ---------------------------------------------------------------------------

interface RawTravelEntry {
  location: string;
  year: string;
  fromDate: string;
  toDate: string;
  status: string;
  link: string;
  isCurrent: boolean;
  coords?: { lat: number; lng: number };
}

function getDefaultCurrentLocation(): CurrentLocation {
  const weekday = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    timeZone: "Asia/Kolkata",
  }).format(new Date());
  const isWeekend = weekday === "Sat" || weekday === "Sun";
  return {
    location: isWeekend ? "Karur" : "Madurai",
    type: isWeekend ? "weekend" : "weekday",
  };
}

export async function getTravelLogs(): Promise<{
  logs: TravelLog[];
  currentLocation: CurrentLocation;
}> {
  const gid = process.env.SHEET_GID_TRAVEL;
  if (!gid) return { logs: [], currentLocation: getDefaultCurrentLocation() };

  const rows = await fetchSheetCsv(gid);
  if (!rows.length)
    return { logs: [], currentLocation: getDefaultCurrentLocation() };

  const entries: RawTravelEntry[] = rows
    .map((cols) => {
      const fromDate = cols[2] || "";
      const toDate = cols[3] || "";
      const parsedFrom = parseSafeDate(fromDate);
      const parsedTo = parseSafeDate(toDate);
      const now = Date.now();
      const flag = (cols[6] || "").toUpperCase();

      return {
        location: cols[0] || "",
        year: cols[1] || "",
        fromDate,
        toDate,
        status: cols[4] || "",
        link: cols[5] || "",
        isCurrent:
          flag === "TRUE" ||
          flag === "YES" ||
          Boolean(
            parsedFrom &&
              parsedTo &&
              parsedFrom.getTime() < now &&
              parsedTo.getTime() > now,
          ),
        coords: parseCoords(cols[7] || ""),
      };
    })
    .filter((e) => e.location);

  // Current location override
  const overrideEntry = entries.find((e) => e.isCurrent);
  const currentLocation: CurrentLocation = overrideEntry
    ? { location: overrideEntry.location, type: "override" }
    : getDefaultCurrentLocation();

  // Group by location
  const grouped = new Map<string, RawTravelEntry[]>();
  for (const entry of entries) {
    const key = entry.location.toLowerCase();
    const list = grouped.get(key);
    if (list) {
      list.push(entry);
    } else {
      grouped.set(key, [entry]);
    }
  }

  const logs: TravelLog[] = [];
  for (const [, groupEntries] of grouped) {
    const sortedEntries = [...groupEntries].sort(
      (a, b) => getEntryTimestamp(b) - getEntryTimestamp(a),
    );

    const first = sortedEntries[0];
    const explicitCoords = sortedEntries.find((e) => e.coords)?.coords;
    const visits: TravelLog["visits"] = sortedEntries.map((e) => ({
      date: formatTravelDate(e),
      status: e.status,
      link: e.link || undefined,
    }));

    logs.push({
      location: first.location,
      latestDate: formatTravelDate(first),
      coords: explicitCoords,
      visits,
    });
  }

  logs.sort((a, b) => {
    const aLatest = getLatestTimestamp(
      grouped.get(a.location.toLowerCase()) ?? [],
    );
    const bLatest = getLatestTimestamp(
      grouped.get(b.location.toLowerCase()) ?? [],
    );
    return bLatest - aLatest;
  });

  return { logs, currentLocation };
}

function formatTravelDate(entry: RawTravelEntry): string {
  const from = parseSafeDate(entry.fromDate);
  if (from) {
    const fromStr = from.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });

    const to = parseSafeDate(entry.toDate);
    if (to) {
      const toStr = to.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      const year = to.getFullYear();

      if (from.getTime() === to.getTime()) return `${fromStr}, ${year}`;
      if (
        from.getMonth() === to.getMonth() &&
        from.getFullYear() === to.getFullYear()
      )
        return `${fromStr} – ${to.getDate()}, ${year}`;
      return `${fromStr} – ${toStr}, ${year}`;
    }
    return `${fromStr}, ${from.getFullYear()}`;
  }
  return entry.fromDate || entry.year || "";
}

function getEntryTimestamp(entry: RawTravelEntry): number {
  const to = parseSafeDate(entry.toDate);
  if (to) return to.getTime();
  const from = parseSafeDate(entry.fromDate);
  if (from) return from.getTime();
  if (entry.year) {
    const yearDate = parseSafeDate(`${entry.year}-01-01`);
    if (yearDate) return yearDate.getTime();
  }
  return 0;
}

function getLatestTimestamp(entries: RawTravelEntry[]): number {
  let latest = 0;
  for (const entry of entries) {
    latest = Math.max(latest, getEntryTimestamp(entry));
  }
  return latest;
}

// ---------------------------------------------------------------------------
// Recently Watched
// ---------------------------------------------------------------------------

export async function getRecentMovies(): Promise<Movie[]> {
  const gid = process.env.SHEET_GID_MOVIES;
  if (!gid) return [];

  const rows = await fetchSheetCsv(gid);
  return rows
    .map((cols) => {
      let youtubeId = cols[2] || "";
      const match = youtubeId.match(
        /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/,
      );
      if (match?.[1]) {
        youtubeId = match[1];
      }
      return {
        title: cols[0] || "",
        year: cols[1] || "",
        youtubeId,
        note: cols[3] || undefined,
        tag: cols[4] || undefined,
      };
    })
    .filter((m) => m.title && m.youtubeId);
}

// ---------------------------------------------------------------------------
// Library
// ---------------------------------------------------------------------------

export async function getLibrary(): Promise<Book[]> {
  const gid = process.env.SHEET_GID_LIBRARY;
  if (!gid) return [];

  const rows = await fetchSheetCsv(gid);
  return rows
    .map((cols) => {
      const rating = Number.parseInt(cols[3] || "0", 10) || 0;
      return {
        title: cols[0] || "",
        author: cols[1] || "",
        cover: cols[2] || "",
        rating,
        status: cols[4] || (rating <= 0 ? "Currently reading" : undefined),
        note: cols[5] || undefined,
      };
    })
    .filter((b) => b.title);
}

// ---------------------------------------------------------------------------
// Random Facts
// ---------------------------------------------------------------------------

export async function getRandomFacts(): Promise<Fact[]> {
  const gid = process.env.SHEET_GID_FACTS;
  if (!gid) return [];

  const rows = await fetchSheetCsv(gid);
  return rows
    .map((cols) => ({
      icon: cols[0] || "✨",
      text: cols[1] || "",
    }))
    .filter((f) => f.text);
}
