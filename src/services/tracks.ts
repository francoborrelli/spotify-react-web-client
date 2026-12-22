// Services
import axios from '../axios';

// Types
import type { Track } from '../interfaces/track';

export interface LyricLine {
  text: string;
  timeMs: number | null;
}

export interface TrackLyricsResult {
  synced: boolean;
  lines: LyricLine[];
}

interface LrcLibRecord {
  plainLyrics?: string | null;
  syncedLyrics?: string | null;
}

const lyricsCache = new Map<string, TrackLyricsResult | null>();

const LRC_TIME_REGEX = /\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]/g;

const parseSyncedLyrics = (syncedLyrics: string): LyricLine[] => {
  const result: LyricLine[] = [];

  for (const rawLine of syncedLyrics.split('\n')) {
    const matches = Array.from(rawLine.matchAll(LRC_TIME_REGEX));
    if (!matches.length) continue;

    const text = rawLine.replace(LRC_TIME_REGEX, '').trim();
    if (!text) continue;

    for (const match of matches) {
      const minutes = Number(match[1]);
      const seconds = Number(match[2]);
      const fractionRaw = match[3] || '0';
      const milliseconds = Number(fractionRaw.padEnd(3, '0').slice(0, 3));
      const timeMs = minutes * 60 * 1000 + seconds * 1000 + milliseconds;
      result.push({ timeMs, text });
    }
  }

  return result.sort((a, b) => (a.timeMs ?? 0) - (b.timeMs ?? 0));
};

const parsePlainLyrics = (plainLyrics: string): LyricLine[] =>
  plainLyrics
    .trim()
    .split('\n')
    .map((line) => ({ timeMs: null, text: line }));

const parseRecord = (record: LrcLibRecord | null | undefined): TrackLyricsResult | null => {
  if (!record) return null;

  if (record.syncedLyrics?.trim()) {
    const lines = parseSyncedLyrics(record.syncedLyrics);
    if (lines.length) {
      return { synced: true, lines };
    }
  }

  if (record.plainLyrics?.trim()) {
    const lines = parsePlainLyrics(record.plainLyrics);
    if (lines.length) {
      return { synced: false, lines };
    }
  }

  return null;
};

/**
 * @description Get Spotify catalog information for a single track identified by its unique Spotify ID.
 */
const fetchTrack = (id: string) => axios.get<Track>(`/tracks/${id}`);

/**
 * @description Fetch synced (LRC) or plain song lyrics from LRCLIB (public, CORS-enabled, no API key required).
 */
const fetchSyncedLyrics = async (params: {
  trackName: string;
  artistName: string;
  albumName?: string;
  durationSec?: number;
}): Promise<TrackLyricsResult | null> => {
  const { trackName, artistName, albumName, durationSec } = params;
  if (!trackName || !artistName) return null;

  const cacheKey = `${artistName.toLowerCase()}::${trackName.toLowerCase()}::${(albumName || '').toLowerCase()}`;
  if (lyricsCache.has(cacheKey)) {
    return lyricsCache.get(cacheKey) ?? null;
  }

  try {
    const query = new URLSearchParams({
      track_name: trackName,
      artist_name: artistName,
    });
    if (albumName) query.set('album_name', albumName);
    if (durationSec) query.set('duration', String(Math.round(durationSec)));

    const exactRes = await fetch(`https://lrclib.net/api/get?${query.toString()}`);
    if (exactRes.ok) {
      const record = (await exactRes.json()) as LrcLibRecord;
      const parsed = parseRecord(record);
      if (parsed) {
        lyricsCache.set(cacheKey, parsed);
        return parsed;
      }
    }

    const searchQuery = new URLSearchParams({
      track_name: trackName,
      artist_name: artistName,
    });
    const searchRes = await fetch(`https://lrclib.net/api/search?${searchQuery.toString()}`);
    if (searchRes.ok) {
      const records = (await searchRes.json()) as LrcLibRecord[];
      let plainFallback: TrackLyricsResult | null = null;
      for (const record of records) {
        const parsed = parseRecord(record);
        if (parsed?.synced) {
          lyricsCache.set(cacheKey, parsed);
          return parsed;
        }
        if (parsed && !plainFallback) {
          plainFallback = parsed;
        }
      }
      if (plainFallback) {
        lyricsCache.set(cacheKey, plainFallback);
        return plainFallback;
      }
    }
  } catch {
    // Lyrics are optional; degrade cleanly when unreachable.
  }

  lyricsCache.set(cacheKey, null);
  return null;
};

/**
 * @description Fetch plain lyrics lines (used in Track detail page).
 */
const fetchLyrics = async (params: {
  trackName: string;
  artistName: string;
  albumName?: string;
  durationSec?: number;
}): Promise<string[] | null> => {
  const result = await fetchSyncedLyrics(params);
  if (!result?.lines.length) return null;
  return result.lines.map((line) => line.text);
};

export const tracksService = {
  fetchTrack,
  fetchLyrics,
  fetchSyncedLyrics,
};
