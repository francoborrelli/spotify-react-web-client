// Libraries
import { createSlice } from '@reduxjs/toolkit';

// Types
import type { Track } from '../../interfaces/track';
import type { Album } from '../../interfaces/albums';
import type { Artist } from '../../interfaces/artist';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { Playlist } from '../../interfaces/playlists';

type Item = Playlist | Album | Track | Artist;

const MAX_HISTORY_ITEMS = 20;

const initialState: {
  items: Item[];
} = {
  items: [],
};

const searchHistoryActionsSlice = createSlice({
  name: 'searchHistory',
  initialState,
  reducers: {
    setItem(state, action: PayloadAction<Item>) {
      state.items = [
        action.payload,
        ...state.items.filter(
          (item) => !(item.id === action.payload.id && item.type === action.payload.type)
        ),
      ].slice(0, MAX_HISTORY_ITEMS);
    },
    clearItems(state) {
      state.items = [];
    },
    removeItem(state, action: PayloadAction<Item>) {
      state.items = state.items.filter(
        (item) => !(item.id === action.payload.id && item.type === action.payload.type)
      );
    },
  },
});

export const searchHistoryActions = {
  ...searchHistoryActionsSlice.actions,
};

export default searchHistoryActionsSlice.reducer;
