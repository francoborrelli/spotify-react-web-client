import { memo, useRef, useState } from 'react';

// Libraries
import { Row } from 'antd';

// Store
import { useAppSelector } from '../../../store/store';

// Components
import { HomeHeader } from './header';
import { Spinner } from '../../../components/spinner/spinner';
import { HomePodcastSection } from './sections/PodcastSection';
import { HomeAllMusicSection } from './sections/AllMusicSection';
import { HomeAudiobooksSection } from './sections/AudiobooksSection';

// Utils
import useIsMobile from '../../../utils/isMobile';

// Types
import type { FC, RefObject } from 'react';

interface HomePageContainerProps {
  container: RefObject<HTMLDivElement | null>;
}

const PODCAST_PAGE_COLOR = '#2f2c2a';
const AUDIOBOOKS_PAGE_COLOR = '#1f3330';

const HomePageContainer: FC<HomePageContainerProps> = memo((props) => {
  const { container } = props;
  const [color, setColor] = useState('rgb(66, 32, 35)');

  const isMobile = useIsMobile();
  const sectionContainerRef = useRef<HTMLDivElement>(null);
  const user = useAppSelector((state) => !!state.auth.user);
  const section = useAppSelector((state) => state.home.section);
  const initialLoaded = useAppSelector((state) => state.home.initialLoaded);
  const audiobooks = useAppSelector((state) => state.home.audiobooks);
  const audiobooksLoading = useAppSelector((state) => state.home.audiobooksLoading);

  const pageColor =
    section === 'PODCAST'
      ? PODCAST_PAGE_COLOR
      : section === 'AUDIOBOOKS'
        ? AUDIOBOOKS_PAGE_COLOR
        : color;

  const isWaitingForInitialLoad =
    section !== 'PODCAST' && section !== 'AUDIOBOOKS' && !initialLoaded;
  const isAudiobooksLoading =
    section === 'AUDIOBOOKS' && audiobooksLoading && !audiobooks.length;

  return (
    <div ref={sectionContainerRef}>
      <HomeHeader color={pageColor} container={container} sectionContainer={sectionContainerRef} />
      <div
        className={`Home-seccion${section === 'PODCAST' ? ' Home-seccion--podcasts' : ''}${user ? ' Home-seccion--authenticated' : ''}`}
        style={{
          // Keep first-section spacing even when TopTracks (or other lead blocks) don't render
          paddingTop: section === 'PODCAST' ? (isMobile ? 64 : 0) : 74,
          backgroundColor: pageColor,
        }}
      >
        {isWaitingForInitialLoad ? (
          <Spinner loading section='home' />
        ) : (
          <Row
            className={isAudiobooksLoading ? undefined : 'home-feed-ready'}
            gutter={user ? [16, 0] : undefined}
          >
            {section === 'PODCAST' ? (
              <HomePodcastSection />
            ) : section === 'AUDIOBOOKS' ? (
              <HomeAudiobooksSection />
            ) : (
              <HomeAllMusicSection setColor={setColor} />
            )}
          </Row>
        )}
      </div>
    </div>
  );
});

export default HomePageContainer;
