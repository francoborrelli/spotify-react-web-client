import { memo, useEffect } from 'react';

// Store
import { searchActions } from '../../../store/slices/search';
import { useAppDispatch, useAppSelector } from '../../../store/store';

// Components
import NoSearchResults from '../NoResults';
import { SearchSongsPageContainer } from './container';
import { Spinner } from '../../../components/spinner/spinner';

// Router
import { useParams } from 'react-router-dom';

// Types
import type { FC, RefObject } from 'react';

interface SearchPageProps {
  container: RefObject<HTMLDivElement | null>;
}

export const SearchSongsPage: FC<SearchPageProps> = memo((props) => {
  const params = useParams<{ search: string }>();
  const dispatch = useAppDispatch();

  const error = useAppSelector((state) => state.search.error);
  const songs = useAppSelector((state) => state.search.songs);
  const loading = useAppSelector((state) => state.search.loading);

  useEffect(() => {
    dispatch(searchActions.setSection('TRACKS'));
  }, [dispatch]);

  useEffect(() => {
    if (!params.search) return;
    const promise = dispatch(searchActions.fetchSongs(params.search));
    return () => {
      promise.abort();
    };
  }, [dispatch, params.search]);

  if (loading) return <Spinner loading section='search' />;

  if (error || !songs.length) {
    return <NoSearchResults searchValue={params.search || ''} error={error} />;
  }

  return <SearchSongsPageContainer {...props} query={params.search!} />;
});

export default SearchSongsPage;
