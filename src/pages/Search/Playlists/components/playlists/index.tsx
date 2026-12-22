import { memo } from 'react';

// Libraries
import { useTranslation } from 'react-i18next';
import InfiniteScroll from 'react-infinite-scroll-component';

// Store
import { searchActions } from '../../../../../store/slices/search';
import { useAppDispatch, useAppSelector } from '../../../../../store/store';
import { searchHistoryActions } from '../../../../../store/slices/searchHistory';

// Components
import { GridItemList } from '../../../../../components/Lists/list';

// Router
import { useParams } from 'react-router-dom';

export const PlaylistsSearchSection = memo(() => {
  const params = useParams<{ search: string }>();
  const dispatch = useAppDispatch();

  const playlists = useAppSelector((state) => state.search.playlists);
  const hasMore = useAppSelector((state) => state.search.playlistsHasMore);

  const [t] = useTranslation(['search']);

  if (!playlists || !playlists.length) {
    return null;
  }

  return (
    <div>
      <InfiniteScroll
        loader={null}
        hasMore={hasMore}
        scrollThreshold={0.4}
        dataLength={playlists.length}
        next={() => {
          if (params.search) dispatch(searchActions.fetchMorePlaylists(params.search));
        }}
      >
        <GridItemList
          multipleRows
          items={playlists}
          onItemClick={(item) => {
            dispatch(searchHistoryActions.setItem(item));
          }}
          getDescription={(item) => {
            if (item.type === 'playlist') {
              return `${t('By')} ${item.owner?.display_name}`;
            }
            return '';
          }}
        />
      </InfiniteScroll>
    </div>
  );
});
