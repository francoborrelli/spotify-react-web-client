import { memo, useEffect } from 'react';

// Libraries
import InfiniteScroll from 'react-infinite-scroll-component';

// Store
import { searchActions } from '../../../store/slices/search';
import { useAppDispatch, useAppSelector } from '../../../store/store';

// Components
import NoSearchResults from '../NoResults';
import { GridItemList } from '../../../components/Lists/list';
import { Spinner } from '../../../components/spinner/spinner';

// Router
import { useParams } from 'react-router-dom';

// Types
import type { FC, RefObject } from 'react';

interface SearchPageProps {
  container: RefObject<HTMLDivElement | null>;
}

export const SearchEpisodesPage: FC<SearchPageProps> = memo(() => {
  const params = useParams<{ search: string }>();
  const dispatch = useAppDispatch();

  const error = useAppSelector((state) => state.search.error);
  const loading = useAppSelector((state) => state.search.loading);
  const episodes = useAppSelector((state) => state.search.episodes);
  const hasMore = useAppSelector((state) => state.search.episodesHasMore);

  useEffect(() => {
    dispatch(searchActions.setSection('EPISODES'));
  }, [dispatch]);

  useEffect(() => {
    if (!params.search) return;
    const promise = dispatch(searchActions.fetchEpisodes(params.search));
    return () => {
      promise.abort();
    };
  }, [dispatch, params.search]);

  if (loading) return <Spinner loading section='search' />;

  if (error || !episodes.length) {
    return <NoSearchResults searchValue={params.search || ''} error={error} />;
  }

  return (
    <div>
      <InfiniteScroll
        loader={null}
        hasMore={hasMore}
        scrollThreshold={0.4}
        dataLength={episodes.length}
        next={() => {
          if (params.search) dispatch(searchActions.fetchMoreEpisodes(params.search));
        }}
      >
        <GridItemList multipleRows items={episodes} />
      </InfiniteScroll>
    </div>
  );
});

export default SearchEpisodesPage;
