import { memo, useEffect } from 'react';

// Store
import { useAppDispatch } from '../../store/store';
import { useAppSelector } from '../../store/store';
import { homeActions } from '../../store/slices/home';

// Components
import HomePageContainer from './container';

// Types
import type { FC, RefObject } from 'react';

interface HomeProps {
  container: RefObject<HTMLDivElement | null>;
}

const INITIAL_LOAD_MAX_WAIT_MS = 1200;

const Home: FC<HomeProps> = memo((props) => {
  const { container } = props;

  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => !!state.auth.user);

  useEffect(() => {
    let cancelled = false;
    const coreRequests: Promise<unknown>[] = [
      dispatch(homeActions.fetchNewReleases()),
      dispatch(homeActions.fecthFeaturedPlaylists()),
    ];

    if (user) {
      coreRequests.push(
        dispatch(homeActions.fetchTopTracks()),
        dispatch(homeActions.fetchMadeForYou()),
        dispatch(homeActions.fetchRecentlyPlayed())
      );
      dispatch(homeActions.fetchPodcastEpisodes());
      dispatch(homeActions.fetchMoreLikeArtists());
      dispatch(homeActions.fetchRanking());
      dispatch(homeActions.fetchTrending());
    } else {
      coreRequests.push(
        dispatch(homeActions.fetchRanking()),
        dispatch(homeActions.fetchTrending())
      );
    }

    let timeoutId: number | undefined;
    const timeout = new Promise<void>((resolve) => {
      timeoutId = window.setTimeout(resolve, INITIAL_LOAD_MAX_WAIT_MS);
    });

    Promise.race([Promise.allSettled(coreRequests), timeout]).then(() => {
      if (!cancelled) {
        dispatch(homeActions.setInitialLoaded(true));
      }
    });

    return () => {
      cancelled = true;
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }
    };
  }, [user, dispatch]);

  return <HomePageContainer container={container} />;
});

export default Home;
