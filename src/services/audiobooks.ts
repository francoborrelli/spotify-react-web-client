// Services
import axios from '../axios';

// Types
import type { Pagination } from '../interfaces/api';
import type { Audiobook } from '../interfaces/audiobook';
import type { PaginationQueryParams } from '../interfaces/api';
import type { AudiobookChapter } from '../interfaces/audiobook';
import type { AudiobookFullObject } from '../interfaces/audiobook';

/**
 * @description Get Spotify catalog information for a single audiobook (`GET /audiobooks/{id}`).
 */
const fetchAudiobook = (id: string, market?: string) =>
  axios.get<AudiobookFullObject>(`/audiobooks/${id}`, {
    params: market ? { market } : undefined,
  });

/**
 * @description Get Spotify catalog information for several audiobooks identified by their Spotify IDs (`GET /audiobooks`).
 */
const fetchAudiobooks = (ids: string[], market?: string) =>
  axios.get<{ audiobooks: (Audiobook | null)[] }>('/audiobooks', {
    params: {
      ids: ids.slice(0, 50).join(','),
      ...(market ? { market } : {}),
    },
  });

/**
 * @description Get Spotify catalog information about an audiobook's chapters (`GET /audiobooks/{id}/chapters`).
 */
const fetchAudiobookChapters = (
  id: string,
  params: PaginationQueryParams & { market?: string } = {},
) => axios.get<Pagination<AudiobookChapter>>(`/audiobooks/${id}/chapters`, { params });

/**
 * @description Save one or more audiobooks to the current user's library.
 */
const saveAudiobooks = (ids: string[]) =>
  axios.put('/me/library', { uris: ids.map((id) => `spotify:audiobook:${id}`) });

export const audiobooksService = {
  fetchAudiobook,
  fetchAudiobooks,
  fetchAudiobookChapters,
  saveAudiobooks,
};
