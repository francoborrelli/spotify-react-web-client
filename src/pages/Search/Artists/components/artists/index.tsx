import { memo } from 'react';

// Libraries
import InfiniteScroll from 'react-infinite-scroll-component';

// Store
import { searchActions } from '../../../../../store/slices/search';
import { useAppDispatch, useAppSelector } from '../../../../../store/store';
import { searchHistoryActions } from '../../../../../store/slices/searchHistory';

// Components
import { GridItemList } from '../../../../../components/Lists/list';

// Router
import { useParams } from 'react-router-dom';

export const ArtistsSearchSection = memo(() => {
  const params = useParams<{ search: string }>();
  const dispatch = useAppDispatch();

  const artists = useAppSelector((state) => state.search.artists);
  const hasMore = useAppSelector((state) => state.search.artistsHasMore);

  if (!artists || !artists.length) {
    return null;
  }

  return (
    <div>
      <InfiniteScroll
        loader={null}
        hasMore={hasMore}
        scrollThreshold={0.4}
        dataLength={artists.length}
        next={() => {
          if (params.search) dispatch(searchActions.fetchMoreArtists(params.search));
        }}
      >
        <GridItemList
          multipleRows
          items={artists}
          onItemClick={(item) => {
            dispatch(searchHistoryActions.setItem(item));
          }}
        />
      </InfiniteScroll>
    </div>
  );
});
