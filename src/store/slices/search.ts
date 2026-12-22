// Libraries
import { createSlice } from '@reduxjs/toolkit';
import { createAsyncThunk } from '@reduxjs/toolkit';

// Services
import { userService } from '../../services/users';
import { querySearch } from '../../services/search';

// Types
import type { RootState } from '../store';
import type { Album } from '../../interfaces/albums';
import type { Artist } from '../../interfaces/artist';
import type { Episode } from '../../interfaces/episode';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { Playlist } from '../../interfaces/playlists';
import type { Track, TrackWithSave } from '../../interfaces/track';

type Item = Playlist | Album | Track | Artist;

export type SearchSection = 'ALL' | 'ARTISTS' | 'TRACKS' | 'ALBUMS' | 'PLAYLISTS' | 'EPISODES';

interface PageResult<T> {
  items: T[];
  total: number;
  hasMore: boolean;
}

const initialState: {
  top: Item | null;
  songs: TrackWithSave[];
  artists: Artist[];
  albums: Album[];
  playlists: Playlist[];
  episodes: Episode[];
  loading: boolean;
  loadingMore: boolean;
  error: string | null;
  section: SearchSection;
  songsTotal: number;
  songsHasMore: boolean;
  artistsHasMore: boolean;
  albumsHasMore: boolean;
  playlistsHasMore: boolean;
  episodesHasMore: boolean;
  currentRequestId: string | null;
} = {
  playlists: [],
  episodes: [],
  songs: [],
  artists: [],
  albums: [],
  top: null,
  loading: true,
  loadingMore: false,
  error: null,
  section: 'ALL',
  songsTotal: 0,
  songsHasMore: false,
  artistsHasMore: false,
  albumsHasMore: false,
  playlistsHasMore: false,
  episodesHasMore: false,
  currentRequestId: null,
};

const enrichTracksWithSaved = async (
  tracks: Track[],
  isLoggedIn: boolean
): Promise<TrackWithSave[]> => {
  if (!tracks.length || !isLoggedIn) {
    return tracks.map((track) => ({ ...track, saved: false }));
  }

  const saves = await userService
    .checkSavedTracks(tracks.map((t) => t.id))
    .then((res) => res.data)
    .catch(() => [] as boolean[]);

  return tracks.map((track, index) => ({
    ...track,
    saved: Boolean(saves[index]),
  }));
};

const fetchArtists = createAsyncThunk<PageResult<Artist>, string>(
  'search/fetchArtists',
  async (query, { signal }) => {
    const response = await querySearch({ q: query, type: 'artist', limit: 10 }, signal);
    const page = response.data.artists;
    const items = (page?.items ?? []).filter(Boolean);
    return {
      items,
      total: page?.total ?? items.length,
      hasMore: Boolean(page?.next),
    };
  }
);

const fetchMoreArtists = createAsyncThunk<
  PageResult<Artist>,
  string,
  { state: RootState }
>(
  'search/fetchMoreArtists',
  async (query, { getState, signal }) => {
    const { artists } = getState().search;
    const response = await querySearch(
      { q: query, type: 'artist', limit: 10, offset: artists.length },
      signal
    );
    const page = response.data.artists;
    const items = (page?.items ?? []).filter(Boolean);
    return {
      items,
      total: page?.total ?? artists.length + items.length,
      hasMore: Boolean(page?.next),
    };
  },
  {
    condition: (_, { getState }) => {
      const { loadingMore, artistsHasMore } = getState().search;
      return !loadingMore && artistsHasMore;
    },
  }
);

const fetchAlbums = createAsyncThunk<PageResult<Album>, string>(
  'search/fetchAlbums',
  async (query, { signal }) => {
    const response = await querySearch({ q: query, type: 'album', limit: 10 }, signal);
    const page = response.data.albums;
    const items = (page?.items ?? []).filter(Boolean);
    return {
      items,
      total: page?.total ?? items.length,
      hasMore: Boolean(page?.next),
    };
  }
);

const fetchMoreAlbums = createAsyncThunk<
  PageResult<Album>,
  string,
  { state: RootState }
>(
  'search/fetchMoreAlbums',
  async (query, { getState, signal }) => {
    const { albums } = getState().search;
    const response = await querySearch(
      { q: query, type: 'album', limit: 10, offset: albums.length },
      signal
    );
    const page = response.data.albums;
    const items = (page?.items ?? []).filter(Boolean);
    return {
      items,
      total: page?.total ?? albums.length + items.length,
      hasMore: Boolean(page?.next),
    };
  },
  {
    condition: (_, { getState }) => {
      const { loadingMore, albumsHasMore } = getState().search;
      return !loadingMore && albumsHasMore;
    },
  }
);

const fetchPlaylists = createAsyncThunk<PageResult<Playlist>, string>(
  'search/fetchPlaylists',
  async (query, { signal }) => {
    const response = await querySearch({ q: query, type: 'playlist', limit: 10 }, signal);
    const page = response.data.playlists;
    const items = (page?.items ?? []).filter(Boolean);
    return {
      items,
      total: page?.total ?? items.length,
      hasMore: Boolean(page?.next),
    };
  }
);

const fetchMorePlaylists = createAsyncThunk<
  PageResult<Playlist>,
  string,
  { state: RootState }
>(
  'search/fetchMorePlaylists',
  async (query, { getState, signal }) => {
    const { playlists } = getState().search;
    const response = await querySearch(
      { q: query, type: 'playlist', limit: 10, offset: playlists.length },
      signal
    );
    const page = response.data.playlists;
    const items = (page?.items ?? []).filter(Boolean);
    return {
      items,
      total: page?.total ?? playlists.length + items.length,
      hasMore: Boolean(page?.next),
    };
  },
  {
    condition: (_, { getState }) => {
      const { loadingMore, playlistsHasMore } = getState().search;
      return !loadingMore && playlistsHasMore;
    },
  }
);

const fetchSongs = createAsyncThunk<PageResult<TrackWithSave>, string, { state: RootState }>(
  'search/fetchSongs',
  async (query, { getState, signal }) => {
    const isLoggedIn = Boolean(getState().auth.user);
    const response = await querySearch({ q: query, type: 'track', limit: 10 }, signal);
    const page = response.data.tracks;
    const tracks = (page?.items ?? []).filter(Boolean);
    const items = await enrichTracksWithSaved(tracks, isLoggedIn);

    return {
      items,
      total: page?.total ?? items.length,
      hasMore: Boolean(page?.next),
    };
  }
);

const fetchMoreSongs = createAsyncThunk<PageResult<TrackWithSave>, string, { state: RootState }>(
  'search/fetchMoreSongs',
  async (query, { getState, signal }) => {
    const state = getState();
    const { songs } = state.search;
    const isLoggedIn = Boolean(state.auth.user);

    const response = await querySearch(
      { q: query, limit: 10, type: 'track', offset: songs.length },
      signal
    );
    const page = response.data.tracks;
    const tracks = (page?.items ?? []).filter(Boolean);
    const items = await enrichTracksWithSaved(tracks, isLoggedIn);

    return {
      items,
      total: page?.total ?? songs.length + items.length,
      hasMore: Boolean(page?.next),
    };
  },
  {
    condition: (_, { getState }) => {
      const { loadingMore, songsHasMore } = getState().search;
      return !loadingMore && songsHasMore;
    },
  }
);

const fetchEpisodes = createAsyncThunk<PageResult<Episode>, string>(
  'search/fetchEpisodes',
  async (query, { signal }) => {
    const response = await querySearch({ q: query, type: 'episode', limit: 10 }, signal);
    const page = response.data.episodes;
    const items = (page?.items ?? []).filter(Boolean);
    return {
      items,
      total: page?.total ?? items.length,
      hasMore: Boolean(page?.next),
    };
  }
);

const fetchMoreEpisodes = createAsyncThunk<
  PageResult<Episode>,
  string,
  { state: RootState }
>(
  'search/fetchMoreEpisodes',
  async (query, { getState, signal }) => {
    const { episodes } = getState().search;
    const response = await querySearch(
      { q: query, type: 'episode', limit: 10, offset: episodes.length },
      signal
    );
    const page = response.data.episodes;
    const items = (page?.items ?? []).filter(Boolean);
    return {
      items,
      total: page?.total ?? episodes.length + items.length,
      hasMore: Boolean(page?.next),
    };
  },
  {
    condition: (_, { getState }) => {
      const { loadingMore, episodesHasMore } = getState().search;
      return !loadingMore && episodesHasMore;
    },
  }
);

export const fetchSearch = createAsyncThunk<
  {
    top: Item | null;
    songs: PageResult<TrackWithSave>;
    artists: PageResult<Artist>;
    albums: PageResult<Album>;
    playlists: PageResult<Playlist>;
    episodes: PageResult<Episode>;
  },
  string,
  { state: RootState }
>('search/fetchSearch', async (query, { getState, signal }) => {
  const isLoggedIn = Boolean(getState().auth.user);
  const response = await querySearch(
    { q: query, type: 'album,track,artist,playlist,episode', limit: 10 },
    signal
  );

  const artistsPage = response.data.artists;
  const albumsPage = response.data.albums;
  const tracksPage = response.data.tracks;
  const playlistsPage = response.data.playlists;
  const episodesPage = response.data.episodes;

  const artists = (artistsPage?.items ?? []).filter(Boolean);
  const albums = (albumsPage?.items ?? []).filter(Boolean);
  const rawTracks = (tracksPage?.items ?? []).filter(Boolean);
  const playlists = (playlistsPage?.items ?? []).filter(Boolean);
  const episodes = (episodesPage?.items ?? []).filter(Boolean);

  const topItems: Item[] = [artists[0], albums[0], rawTracks[0], playlists[0]].filter(Boolean);
  const lowerQuery = query.trim().toLowerCase();

  const topItem =
    topItems.find((item) => item.name?.toLowerCase() === lowerQuery) ||
    topItems.find((item) => item.name?.toLowerCase().includes(lowerQuery)) ||
    topItems[0] ||
    null;

  const homeTracks = rawTracks.slice(0, 5);
  const tracksWithSaves = await enrichTracksWithSaved(homeTracks, isLoggedIn);

  return {
    top: topItem,
    songs: {
      items: tracksWithSaves,
      total: tracksPage?.total ?? tracksWithSaves.length,
      hasMore: Boolean(tracksPage?.next),
    },
    artists: {
      items: artists,
      total: artistsPage?.total ?? artists.length,
      hasMore: Boolean(artistsPage?.next),
    },
    albums: {
      items: albums,
      total: albumsPage?.total ?? albums.length,
      hasMore: Boolean(albumsPage?.next),
    },
    playlists: {
      items: playlists,
      total: playlistsPage?.total ?? playlists.length,
      hasMore: Boolean(playlistsPage?.next),
    },
    episodes: {
      items: episodes,
      total: episodesPage?.total ?? episodes.length,
      hasMore: Boolean(episodesPage?.next),
    },
  };
});

const dedupeById = <T extends { id: string }>(existing: T[], incoming: T[]): T[] => {
  const seen = new Set(existing.map((item) => item.id));
  return [...existing, ...incoming.filter((item) => !seen.has(item.id))];
};

const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {
    setSection(state, action: PayloadAction<SearchSection>) {
      state.section = action.payload;
    },
    setSavedStateForTrack(
      state,
      action: PayloadAction<{
        id: string;
        saved: boolean;
      }>
    ) {
      const track = state.songs.find((t) => t.id === action.payload.id);
      if (track) {
        track.saved = action.payload.saved;
      }
    },
  },
  extraReducers: (builder) => {
    const onPending = (state: typeof initialState, requestId: string) => {
      state.loading = true;
      state.error = null;
      state.currentRequestId = requestId;
    };

    const onRejected = (
      state: typeof initialState,
      requestId: string,
      error: { name?: string; message?: string }
    ) => {
      if (state.currentRequestId !== requestId) return;
      state.loading = false;
      if (error.name !== 'AbortError' && error.name !== 'CanceledError') {
        state.error = error.message || 'Could not search';
      }
    };

    builder.addCase(fetchSearch.pending, (state, action) => {
      onPending(state, action.meta.requestId);
    });
    builder.addCase(fetchSearch.fulfilled, (state, action) => {
      if (state.currentRequestId !== action.meta.requestId) return;
      state.top = action.payload.top;
      state.songs = action.payload.songs.items;
      state.songsTotal = action.payload.songs.total;
      state.songsHasMore = action.payload.songs.hasMore;
      state.artists = action.payload.artists.items;
      state.artistsHasMore = action.payload.artists.hasMore;
      state.albums = action.payload.albums.items;
      state.albumsHasMore = action.payload.albums.hasMore;
      state.playlists = action.payload.playlists.items;
      state.playlistsHasMore = action.payload.playlists.hasMore;
      state.episodes = action.payload.episodes.items;
      state.episodesHasMore = action.payload.episodes.hasMore;
      state.loading = false;
    });
    builder.addCase(fetchSearch.rejected, (state, action) => {
      onRejected(state, action.meta.requestId, action.error);
    });

    builder.addCase(fetchArtists.pending, (state, action) => {
      onPending(state, action.meta.requestId);
    });
    builder.addCase(fetchArtists.fulfilled, (state, action) => {
      if (state.currentRequestId !== action.meta.requestId) return;
      state.artists = action.payload.items;
      state.artistsHasMore = action.payload.hasMore;
      state.loading = false;
    });
    builder.addCase(fetchArtists.rejected, (state, action) => {
      onRejected(state, action.meta.requestId, action.error);
    });

    builder.addCase(fetchMoreArtists.pending, (state) => {
      state.loadingMore = true;
    });
    builder.addCase(fetchMoreArtists.fulfilled, (state, action) => {
      state.artists = dedupeById(state.artists, action.payload.items);
      state.artistsHasMore = action.payload.hasMore;
      state.loadingMore = false;
    });
    builder.addCase(fetchMoreArtists.rejected, (state) => {
      state.loadingMore = false;
    });

    builder.addCase(fetchAlbums.pending, (state, action) => {
      onPending(state, action.meta.requestId);
    });
    builder.addCase(fetchAlbums.fulfilled, (state, action) => {
      if (state.currentRequestId !== action.meta.requestId) return;
      state.albums = action.payload.items;
      state.albumsHasMore = action.payload.hasMore;
      state.loading = false;
    });
    builder.addCase(fetchAlbums.rejected, (state, action) => {
      onRejected(state, action.meta.requestId, action.error);
    });

    builder.addCase(fetchMoreAlbums.pending, (state) => {
      state.loadingMore = true;
    });
    builder.addCase(fetchMoreAlbums.fulfilled, (state, action) => {
      state.albums = dedupeById(state.albums, action.payload.items);
      state.albumsHasMore = action.payload.hasMore;
      state.loadingMore = false;
    });
    builder.addCase(fetchMoreAlbums.rejected, (state) => {
      state.loadingMore = false;
    });

    builder.addCase(fetchPlaylists.pending, (state, action) => {
      onPending(state, action.meta.requestId);
    });
    builder.addCase(fetchPlaylists.fulfilled, (state, action) => {
      if (state.currentRequestId !== action.meta.requestId) return;
      state.playlists = action.payload.items;
      state.playlistsHasMore = action.payload.hasMore;
      state.loading = false;
    });
    builder.addCase(fetchPlaylists.rejected, (state, action) => {
      onRejected(state, action.meta.requestId, action.error);
    });

    builder.addCase(fetchMorePlaylists.pending, (state) => {
      state.loadingMore = true;
    });
    builder.addCase(fetchMorePlaylists.fulfilled, (state, action) => {
      state.playlists = dedupeById(state.playlists, action.payload.items);
      state.playlistsHasMore = action.payload.hasMore;
      state.loadingMore = false;
    });
    builder.addCase(fetchMorePlaylists.rejected, (state) => {
      state.loadingMore = false;
    });

    builder.addCase(fetchSongs.pending, (state, action) => {
      onPending(state, action.meta.requestId);
    });
    builder.addCase(fetchSongs.fulfilled, (state, action) => {
      if (state.currentRequestId !== action.meta.requestId) return;
      state.songs = action.payload.items;
      state.songsTotal = action.payload.total;
      state.songsHasMore = action.payload.hasMore;
      state.loading = false;
    });
    builder.addCase(fetchSongs.rejected, (state, action) => {
      onRejected(state, action.meta.requestId, action.error);
    });

    builder.addCase(fetchMoreSongs.pending, (state) => {
      state.loadingMore = true;
    });
    builder.addCase(fetchMoreSongs.fulfilled, (state, action) => {
      state.songs = dedupeById(state.songs, action.payload.items);
      state.songsTotal = action.payload.total;
      state.songsHasMore = action.payload.hasMore;
      state.loadingMore = false;
    });
    builder.addCase(fetchMoreSongs.rejected, (state) => {
      state.loadingMore = false;
    });

    builder.addCase(fetchEpisodes.pending, (state, action) => {
      onPending(state, action.meta.requestId);
    });
    builder.addCase(fetchEpisodes.fulfilled, (state, action) => {
      if (state.currentRequestId !== action.meta.requestId) return;
      state.episodes = action.payload.items;
      state.episodesHasMore = action.payload.hasMore;
      state.loading = false;
    });
    builder.addCase(fetchEpisodes.rejected, (state, action) => {
      onRejected(state, action.meta.requestId, action.error);
    });

    builder.addCase(fetchMoreEpisodes.pending, (state) => {
      state.loadingMore = true;
    });
    builder.addCase(fetchMoreEpisodes.fulfilled, (state, action) => {
      state.episodes = dedupeById(state.episodes, action.payload.items);
      state.episodesHasMore = action.payload.hasMore;
      state.loadingMore = false;
    });
    builder.addCase(fetchMoreEpisodes.rejected, (state) => {
      state.loadingMore = false;
    });
  },
});

export const searchActions = {
  fetchSearch,
  fetchArtists,
  fetchMoreArtists,
  fetchAlbums,
  fetchMoreAlbums,
  fetchPlaylists,
  fetchMorePlaylists,
  fetchEpisodes,
  fetchMoreEpisodes,
  fetchMoreSongs,
  fetchSongs,
  ...searchSlice.actions,
};

export default searchSlice.reducer;
