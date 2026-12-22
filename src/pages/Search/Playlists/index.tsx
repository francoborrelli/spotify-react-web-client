import { memo, useEffect } from 'react';

// Store
import { searchActions } from '../../../store/slices/search';
import { useAppDispatch, useAppSelector } from '../../../store/store';

// Components
import NoSearchResults from '../NoResults';
import SearchPlaylistPageContainer from './container';
import { Spinner } from '../../../components/spinner/spinner';

// Router
import { useParams } from 'react-router-dom';

// Types
import type { FC, RefObject } from 'react';

interface SearchPageProps {
  container: RefObject<HTMLDivElement | null>;
}

export const SearchPlaylistPage: FC<SearchPageProps> = memo((props) => {
  const params = useParams<{ search: string }>();
  const dispatch = useAppDispatch();

  const error = useAppSelector((state) => state.search.error);
  const loading = useAppSelector((state) => state.search.loading);
  const playlists = useAppSelector((state) => state.search.playlists);

  useEffect(() => {
    dispatch(searchActions.setSection('PLAYLISTS'));
  }, [dispatch]);

  useEffect(() => {
    if (!params.search) return;
    const promise = dispatch(searchActions.fetchPlaylists(params.search));
    return () => {
      promise.abort();
    };
  }, [dispatch, params.search]);

  if (loading) return <Spinner loading section='search' />;

  if (error || !playlists.length) {
    return <NoSearchResults searchValue={params.search || ''} error={error} />;
  }

  return <SearchPlaylistPageContainer {...props} />;
});

export default SearchPlaylistPage;
