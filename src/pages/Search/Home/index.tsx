import { memo, useEffect } from 'react';

// Store
import { searchActions } from '../../../store/slices/search';
import { useAppDispatch, useAppSelector } from '../../../store/store';

// Components
import NoSearchResults from '../NoResults';
import SearchPageContainer from './container';
import { Spinner } from '../../../components/spinner/spinner';

// Router
import { useParams } from 'react-router-dom';

// Types
import type { FC, RefObject } from 'react';

interface SearchPageProps {
  container: RefObject<HTMLDivElement | null>;
}

export const SearchPage: FC<SearchPageProps> = memo((props) => {
  const params = useParams<{ search: string }>();
  const dispatch = useAppDispatch();

  const error = useAppSelector((state) => state.search.error);
  const topResult = useAppSelector((state) => state.search.top);
  const loading = useAppSelector((state) => state.search.loading);
  const hasEpisodes = useAppSelector((state) => state.search.episodes.length > 0);

  useEffect(() => {
    dispatch(searchActions.setSection('ALL'));
  }, [dispatch]);

  useEffect(() => {
    if (!params.search) return;
    const promise = dispatch(searchActions.fetchSearch(params.search));
    return () => {
      promise.abort();
    };
  }, [dispatch, params.search]);

  if (loading) return <Spinner loading section='search' />;

  if (error || (!topResult && !hasEpisodes)) {
    return <NoSearchResults searchValue={params.search || ''} error={error} />;
  }

  return <SearchPageContainer {...props} />;
});

export default SearchPage;
