import { memo } from 'react';

// Store
import { useAppSelector } from '../../../../store/store';

// Components
import { AnimatedSection } from './AnimatedSection';
import { TopMixes } from '../../components/topMixes';
import { Rankings } from '../../components/rankings';
import { Trending } from '../../components/trending';
import { TopTracks } from '../../components/topTracks';
import { MadeForYou } from '../../components/madeForYou';
import { NewReleases } from '../../components/newReleases';
import { YourPlaylists } from '../../components/yourPlaylists';
import { RecentlyPlayed } from '../../components/recentlyPlayed';
import { FeaturePlaylists } from '../../components/featurePlaylists';
import { FavouriteArtists } from '../../components/favouriteArtists';
import { MoreLikeArtistSection } from '../../components/moreLikeArtists/MoreLikeArtistSection';

// Types
import type { Dispatch, SetStateAction } from 'react';

interface HomeAllMusicSectionProps {
  setColor: Dispatch<SetStateAction<string>>;
}

const MoreLikeArtistCol = memo(({ index }: { index: number }) => {
  const user = useAppSelector((state) => !!state.auth.user);
  const section = useAppSelector((state) => state.home.moreLikeArtists[index]);
  const isVisible = user && !!section?.items?.length;

  return (
    <AnimatedSection isVisible={isVisible}>
      {section ? <MoreLikeArtistSection section={section} /> : null}
    </AnimatedSection>
  );
});

export const HomeAllMusicSection = memo(({ setColor }: HomeAllMusicSectionProps) => {
  const user = useAppSelector((state) => !!state.auth.user);
  const section = useAppSelector((state) => state.home.section);
  const hasTopTracks = useAppSelector((state) => !!state.home.topTracks?.length);
  const hasMadeForYou = useAppSelector((state) => !!state.home.madeForYou?.length);
  const hasRecentlyPlayed = useAppSelector((state) => !!state.home.recentlyPlayed?.length);
  const hasTopMixes = useAppSelector(
    (state) => !!state.home.madeForYou?.some((p) => p.name?.toLowerCase().includes('mix'))
  );
  const hasFeaturePlaylists = useAppSelector((state) => !!state.home.featurePlaylists?.length);
  const hasYourPlaylists = useAppSelector((state) => {
    const userId = state.auth.user?.id;
    return !!userId && state.yourLibrary.myPlaylists.some((p) => p.owner?.id === userId);
  });
  const hasNewReleases = useAppSelector((state) => !!state.home.newReleases?.length);
  const hasRankings = useAppSelector((state) => !!state.home.rankings?.length);
  const hasTrending = useAppSelector((state) => !!state.home.trending?.length);
  const hasFavouriteArtists = useAppSelector((state) => !!state.yourLibrary.myArtists?.length);

  return (
    <>
      <AnimatedSection isVisible={user && hasTopTracks}>
        <TopTracks setColor={setColor} />
      </AnimatedSection>

      <AnimatedSection isVisible={user && hasMadeForYou}>
        <MadeForYou />
      </AnimatedSection>

      <AnimatedSection isVisible={user && section === 'ALL' && hasRecentlyPlayed}>
        <RecentlyPlayed />
      </AnimatedSection>

      <AnimatedSection isVisible={user && hasTopMixes}>
        <TopMixes />
      </AnimatedSection>

      <MoreLikeArtistCol index={0} />

      <MoreLikeArtistCol index={1} />

      <AnimatedSection isVisible={hasFeaturePlaylists}>
        <FeaturePlaylists />
      </AnimatedSection>

      <MoreLikeArtistCol index={2} />

      <AnimatedSection isVisible={user && hasYourPlaylists}>
        <YourPlaylists />
      </AnimatedSection>

      <AnimatedSection isVisible={hasNewReleases}>
        <NewReleases />
      </AnimatedSection>

      <AnimatedSection isVisible={(!user || section === 'MUSIC') && hasRankings}>
        <Rankings />
      </AnimatedSection>

      <MoreLikeArtistCol index={3} />

      <AnimatedSection isVisible={!user && hasTrending}>
        <Trending />
      </AnimatedSection>

      <AnimatedSection isVisible={user && section === 'ALL' && hasFavouriteArtists}>
        <FavouriteArtists />
      </AnimatedSection>
    </>
  );
});
