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

export const AlbumsSearchSection = memo(() => {
  const params = useParams<{ search: string }>();
  const dispatch = useAppDispatch();

  const albums = useAppSelector((state) => state.search.albums);
  const hasMore = useAppSelector((state) => state.search.albumsHasMore);

  if (!albums || !albums.length) {
    return null;
  }

  return (
    <div>
      <InfiniteScroll
        loader={null}
        hasMore={hasMore}
        scrollThreshold={0.4}
        dataLength={albums.length}
        next={() => {
          if (params.search) dispatch(searchActions.fetchMoreAlbums(params.search));
        }}
      >
        <GridItemList
          multipleRows
          items={albums}
          onItemClick={(item) => dispatch(searchHistoryActions.setItem(item))}
        />
      </InfiniteScroll>
    </div>
  );
});
