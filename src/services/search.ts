// Services
import axios from '../axios';

// Types
import type { Track } from '../interfaces/track';
import type { Album } from '../interfaces/albums';
import type { Artist } from '../interfaces/artist';
import type { Pagination } from '../interfaces/api';
import type { Episode } from '../interfaces/episode';
import type { Playlist } from '../interfaces/playlists';
import type { Audiobook } from '../interfaces/audiobook';

// Feb 2026 reduced `/search`'s max `limit` from 50 to 10. Clamp here so every caller is safe
// without having to audit each call site; pagination via `offset` still fetches more.
const SEARCH_MAX_LIMIT = 10;
const clampLimit = (limit?: number) => Math.min(limit ?? SEARCH_MAX_LIMIT, SEARCH_MAX_LIMIT);

/**
 * @description Get Spotify catalog information about albums, artists, playlists, tracks, shows, episodes or audiobooks that match a keyword string. Audiobooks are only available within the US, UK, Canada, Ireland, New Zealand and Australia markets.
 */
export const querySearch = (
  params: {
    /**
     * @description Search query keywords and optional field filters and operators.
     */
    q: string;
    /**
     * @description A comma-separated list of item types to search across.
     */
    type: string;
    /**
     * @description An ISO 3166-1 alpha-2 country code or the string from_token. Provide this parameter if you want to apply Track Relinking.
     */
    market?: string;
    /**
     * @description The maximum number of items to return per type. Default: 5. Minimum: 1. Maximum: 10.
     */
    limit?: number;
    /**
     * @description The index of the first item to return. Default: 0 (the first object). Use with limit to get the next set of items.
     */
    offset?: number;
  },
  signal?: AbortSignal
) =>
  axios.get<{
    albums?: Pagination<Album>;
    tracks?: Pagination<Track>;
    artists?: Pagination<Artist>;
    playlists?: Pagination<Playlist>;
    episodes?: Pagination<Episode>;
    audiobooks?: Pagination<Audiobook>;
  }>(`/search`, { params: { ...params, limit: clampLimit(params.limit) }, signal });

/**
 * @description Search podcast episodes by keyword (`GET /search?type=episode`).
 */
export const searchEpisodes = (
  params: {
    q: string;
    limit?: number;
    offset?: number;
    market?: string;
  },
  signal?: AbortSignal
) =>
  axios.get<{ episodes?: Pagination<Episode> }>('/search', {
    params: { ...params, type: 'episode', limit: clampLimit(params.limit) },
    signal,
  });

/**
 * @description Search audiobooks by keyword (`GET /search?type=audiobook`).
 */
export const searchAudiobooks = (
  params: {
    q: string;
    limit?: number;
    offset?: number;
    market?: string;
  },
  signal?: AbortSignal
) =>
  axios.get<{ audiobooks?: Pagination<Audiobook> }>('/search', {
    params: { ...params, type: 'audiobook', limit: clampLimit(params.limit) },
    signal,
  });
