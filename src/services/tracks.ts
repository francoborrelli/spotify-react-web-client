// Services
import axios from '../axios';

// Types
import type { Track } from '../interfaces/track';

interface LrcLibRecord {
  plainLyrics?: string | null;
  syncedLyrics?: string | null;
}

const stripTimestamps = (syncedLyrics: string): string =>
  syncedLyrics
    .split('\n')
    .map((line) => line.replace(/^\[\d{2}:\d{2}(?:\.\d{2,3})?\]\s*/, ''))
    .join('\n')
    .trim();

const parseLyricsLines = (record: LrcLibRecord | null | undefined): string[] | null => {
  if (!record) return null;
  const raw =
    record.plainLyrics?.trim() ||
    (record.syncedLyrics ? stripTimestamps(record.syncedLyrics) : '');
  if (!raw) return null;
  return raw.split('\n');
};

/**
 * @description Get Spotify catalog information for a single track identified by its unique Spotify ID.
 */
const fetchTrack = (id: string) => axios.get<Track>(`/tracks/${id}`);

/**
 * @description Fetch song lyrics from LRCLIB (public, CORS-enabled, no API key required).
 */
const fetchLyrics = async (params: {
  trackName: string;
  artistName: string;
  albumName?: string;
  durationSec?: number;
}): Promise<string[] | null> => {
  const { trackName, artistName, albumName, durationSec } = params;
  if (!trackName || !artistName) return null;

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
      const lines = parseLyricsLines(record);
      if (lines) return lines;
    }

    const searchQuery = new URLSearchParams({
      track_name: trackName,
      artist_name: artistName,
    });
    const searchRes = await fetch(`https://lrclib.net/api/search?${searchQuery.toString()}`);
    if (searchRes.ok) {
      const records = (await searchRes.json()) as LrcLibRecord[];
      for (const record of records) {
        const lines = parseLyricsLines(record);
        if (lines) return lines;
      }
    }
  } catch {
    // Lyrics are optional; degrade cleanly when unreachable.
  }

  return null;
};

export const tracksService = {
  fetchTrack,
  fetchLyrics,
};
