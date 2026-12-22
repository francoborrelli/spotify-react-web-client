import { memo } from 'react';
import { useRef } from 'react';
import { useMemo } from 'react';
import { useState } from 'react';
import { useEffect } from 'react';
import { useCallback } from 'react';

// Libraries
import { Col } from 'antd';
import { Row } from 'antd';
import { Space } from 'antd';
import { message } from 'antd';
import { Dropdown } from 'antd';
import { TinyColor } from '@ctrl/tinycolor';
import { useTranslation } from 'react-i18next';

// Icons
import { Play } from '../../components/Icons';
import { Pause } from '../../components/Icons';
import { MenuDots } from '../../components/Icons';
import { AddToLibrary } from '../../components/Icons';

// Store
import { uiActions } from '../../store/slices/ui';
import { useAppDispatch } from '../../store/store';
import { useAppSelector } from '../../store/store';
import { homeActions } from '../../store/slices/home';
import { isRightLayoutOpen } from '../../store/slices/ui';

// Services
import { playerService } from '../../services/player';
import { audiobooksService } from '../../services/audiobooks';

// Components
import { GridItemList } from '../../components/Lists/list';
import { PlayCircle } from '../../components/Lists/PlayCircle';
import { Spinner } from '../../components/spinner/spinner';

// Utils
import { formatEpisodeDuration } from '../../utils';
import { getImageAnalysis2 } from '../../utils/imageAnyliser';

// Constants
import { DEFAULT_PAGE_COLOR } from '../../constants/spotify';
import { PLAYLIST_DEFAULT_IMAGE } from '../../constants/spotify';
import { AUDIOBOOK_FALLBACK_MARKET } from '../../constants/spotify';

// Router
import { Link } from 'react-router-dom';
import { useParams } from 'react-router-dom';

// Types
import type { FC } from 'react';
import type { MenuProps } from 'antd';
import type { RefObject } from 'react';
import type { AudiobookChapter } from '../../interfaces/audiobook';
import type { AudiobookFullObject } from '../../interfaces/audiobook';

interface AudiobookPageProps {
  container: RefObject<HTMLDivElement | null>;
}

const CHAPTERS_PAGE_SIZE = 50;
const INITIAL_VISIBLE_CHAPTERS = 5;
const CHAPTERS_STEP = 5;

const formatTotalDuration = (totalMs: number) => {
  const totalMinutes = Math.round(totalMs / 60000);
  if (totalMinutes <= 0) return '';

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) return `${minutes} min`;
  if (minutes === 0) return `${hours} h`;
  return `${hours} h ${minutes} min`;
};

const formatReleaseDate = (releaseDate: string | undefined, locale: string) => {
  if (!releaseDate) return '';
  if (/^\d{4}$/.test(releaseDate)) return releaseDate;

  const parsed = new Date(`${releaseDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return releaseDate;

  return new Intl.DateTimeFormat(locale === 'es' ? 'es-ES' : 'en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parsed);
};

const fetchWithMarketFallback = async <T,>(
  request: (market?: string) => Promise<{ data: T }>,
  isEmpty?: (data: T) => boolean,
): Promise<T> => {
  try {
    const res = await request();
    if (!isEmpty || !isEmpty(res.data)) {
      return res.data;
    }
  } catch {
    // Fall through to fallback market.
  }

  const fallbackRes = await request(AUDIOBOOK_FALLBACK_MARKET);
  return fallbackRes.data;
};

const AudiobookPage: FC<AudiobookPageProps> = memo(({ container }) => {
  const dispatch = useAppDispatch();
  const { t } = useTranslation(['home']);
  const { audiobookId } = useParams<{ audiobookId: string }>();

  const sectionContainerRef = useRef<HTMLDivElement>(null);
  const descriptionRef = useRef<HTMLParagraphElement>(null);

  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [totalChapters, setTotalChapters] = useState(0);
  const [visibleChaptersCount, setVisibleChaptersCount] = useState(INITIAL_VISIBLE_CHAPTERS);
  const [headerWidth, setHeaderWidth] = useState(0);
  const [activeHeader, setActiveHeader] = useState(false);
  const [descriptionExpanded, setDescriptionExpanded] = useState(false);
  const [isDescriptionClamped, setIsDescriptionClamped] = useState(false);
  const [color, setColor] = useState<string>(DEFAULT_PAGE_COLOR);
  const [chapters, setChapters] = useState<AudiobookChapter[]>([]);
  const [audiobook, setAudiobook] = useState<AudiobookFullObject | null>(null);
  const [activeMarket, setActiveMarket] = useState<string | undefined>(undefined);

  const user = useAppSelector((state) => !!state.auth.user);
  const language = useAppSelector((state) => state.language.language);
  const homeAudiobooks = useAppSelector((state) => state.home.audiobooks);
  const audiobooksLoaded = useAppSelector((state) => state.home.audiobooksLoaded);
  const audiobooksLoading = useAppSelector((state) => state.home.audiobooksLoading);
  const rightLayoutOpen = useAppSelector(isRightLayoutOpen);
  const paused = useAppSelector((state) => state.spotify.state?.paused);
  const libraryCollapsed = useAppSelector((state) => state.ui.libraryCollapsed);
  const contextUri = useAppSelector((state) => state.spotify.state?.context?.uri);
  const currentTrackUri = useAppSelector(
    (state) => state.spotify.state?.track_window?.current_track?.uri,
  );

  useEffect(() => {
    if (!audiobookId) return;

    let cancelled = false;
    setLoading(true);
    setAudiobook(null);
    setChapters([]);
    setTotalChapters(0);
    setVisibleChaptersCount(INITIAL_VISIBLE_CHAPTERS);
    setActiveMarket(undefined);
    setDescriptionExpanded(false);
    setIsDescriptionClamped(false);

    const loadAudiobook = async () => {
      try {
        let usedMarket: string | undefined;

        const bookData = await fetchWithMarketFallback<AudiobookFullObject>(async (market) => {
          const res = await audiobooksService.fetchAudiobook(audiobookId, market);
          usedMarket = market;
          return res;
        });

        const chaptersData = await fetchWithMarketFallback(
          (market) =>
            audiobooksService.fetchAudiobookChapters(audiobookId, {
              limit: CHAPTERS_PAGE_SIZE,
              offset: 0,
              market: market ?? usedMarket,
            }),
          (data) => !data?.items?.length,
        ).catch(() => bookData.chapters);

        if (cancelled) return;

        const items = (chaptersData?.items || []).filter(
          (chapter): chapter is AudiobookChapter => Boolean(chapter?.id && chapter?.name),
        );

        setAudiobook(bookData);
        setChapters(items);
        setTotalChapters(chaptersData?.total ?? bookData.total_chapters ?? items.length);
        setActiveMarket(usedMarket);
      } catch {
        if (!cancelled) {
          setAudiobook(null);
          setChapters([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadAudiobook();

    return () => {
      cancelled = true;
    };
  }, [audiobookId]);

  useEffect(() => {
    if (user && !audiobooksLoaded && !audiobooksLoading) {
      dispatch(homeActions.fetchAudiobooks());
    }
  }, [user, audiobooksLoaded, audiobooksLoading, dispatch]);

  useEffect(() => {
    const imageUrl = audiobook?.images?.[0]?.url;
    if (!imageUrl) {
      setColor(DEFAULT_PAGE_COLOR);
      return;
    }

    getImageAnalysis2(imageUrl).then((rgb) => {
      let parsed = new TinyColor(rgb);
      while (parsed.isLight()) {
        parsed = parsed.darken(10);
      }
      setColor(parsed.toHexString());
    });
  }, [audiobook]);

  useEffect(() => {
    const ref = container.current;
    const handleScroll = () => {
      if (ref) {
        setActiveHeader(ref.scrollTop > 260);
      }
    };
    ref?.addEventListener('scroll', handleScroll);
    return () => {
      ref?.removeEventListener('scroll', handleScroll);
    };
  }, [container]);

  useEffect(() => {
    const ref = sectionContainerRef.current;
    if (!ref) return;

    const observer = new ResizeObserver((entries) => {
      setHeaderWidth(entries[0].contentRect.width);
    });
    observer.observe(ref);
    return () => observer.unobserve(ref);
  }, [rightLayoutOpen, libraryCollapsed, audiobook]);

  useEffect(() => {
    const el = descriptionRef.current;
    if (!el || descriptionExpanded) return;

    const checkClamp = () => {
      setIsDescriptionClamped(el.scrollHeight > el.clientHeight + 1);
    };

    checkClamp();
    const observer = new ResizeObserver(checkClamp);
    observer.observe(el);
    return () => observer.disconnect();
  }, [audiobook?.description, descriptionExpanded]);

  const handleLoadMoreChapters = useCallback(async () => {
    const nextVisible = visibleChaptersCount + CHAPTERS_STEP;

    if (nextVisible <= chapters.length) {
      setVisibleChaptersCount(nextVisible);
      return;
    }

    if (!audiobookId || loadingMore) return;

    if (chapters.length < totalChapters) {
      setLoadingMore(true);
      try {
        const res = await audiobooksService.fetchAudiobookChapters(audiobookId, {
          limit: CHAPTERS_PAGE_SIZE,
          offset: chapters.length,
          market: activeMarket,
        });
        const nextItems = (res.data.items || []).filter(
          (chapter): chapter is AudiobookChapter => Boolean(chapter?.id && chapter?.name),
        );
        setChapters((prev) => [...prev, ...nextItems]);
        setVisibleChaptersCount(nextVisible);
      } catch {
        setVisibleChaptersCount(chapters.length);
      } finally {
        setLoadingMore(false);
      }
    } else {
      setVisibleChaptersCount(chapters.length);
    }
  }, [audiobookId, loadingMore, visibleChaptersCount, chapters.length, totalChapters, activeMarket]);

  const handlePlayChapter = useCallback(
    (chapter: AudiobookChapter, index: number) => {
      const imageUrl = audiobook?.images?.[0]?.url || PLAYLIST_DEFAULT_IMAGE;
      if (!user) {
        dispatch(uiActions.openLoginModal(imageUrl));
        return;
      }

      const isCurrentChapter = currentTrackUri === chapter.uri;
      if (isCurrentChapter && !paused) {
        playerService.pausePlayback().catch(() => {});
        return;
      }

      const request = isCurrentChapter
        ? playerService.startPlayback()
        : playerService.startPlayback(
            audiobook?.uri
              ? { context_uri: audiobook.uri, offset: { position: index } }
              : { uris: [chapter.uri] },
          );
      request.catch(() => {});
    },
    [audiobook, user, currentTrackUri, paused, dispatch],
  );

  const handleSaveAudiobook = useCallback(() => {
    if (!audiobook) return;
    if (!user) {
      dispatch(uiActions.openLoginModal(audiobook.images?.[0]?.url || PLAYLIST_DEFAULT_IMAGE));
      return;
    }

    audiobooksService
      .saveAudiobooks([audiobook.id])
      .then(() => message.success(t('Audiobook saved')))
      .catch(() => message.error(t('Could not save audiobook')));
  }, [audiobook, user, dispatch, t]);

  const authorsLabel = useMemo(
    () =>
      audiobook?.authors
        ?.map((author) => author.name)
        .filter(Boolean)
        .join(', ') || '',
    [audiobook],
  );

  const narratorsLabel = useMemo(
    () =>
      audiobook?.narrators
        ?.map((narrator) => narrator.name)
        .filter(Boolean)
        .join(', ') || '',
    [audiobook],
  );

  const releaseDateLabel = useMemo(
    () => formatReleaseDate(chapters[0]?.release_date, language),
    [chapters, language],
  );

  const totalDurationLabel = useMemo(() => {
    const totalMs = chapters.reduce((acc, chapter) => acc + (chapter.duration_ms || 0), 0);
    return formatTotalDuration(totalMs);
  }, [chapters]);

  const subtitleMeta = useMemo(
    () => [releaseDateLabel, totalDurationLabel].filter(Boolean).join(' • '),
    [releaseDateLabel, totalDurationLabel],
  );

  const menuItems: MenuProps['items'] = useMemo(
    () =>
      audiobook?.external_urls?.spotify
        ? [
            {
              key: 'open',
              label: (
                <a href={audiobook.external_urls.spotify} target='_blank' rel='noopener noreferrer'>
                  {t('Open in Spotify')}
                </a>
              ),
            },
          ]
        : [],
    [audiobook?.external_urls?.spotify, t],
  );

  const isCurrentBook = Boolean(audiobook?.uri && contextUri === audiobook.uri);

  const visibleChapters = useMemo(
    () => chapters.slice(0, visibleChaptersCount),
    [chapters, visibleChaptersCount],
  );

  const hasMoreChapters = visibleChaptersCount < Math.max(chapters.length, totalChapters);

  const moreAudiobooks = useMemo(
    () => homeAudiobooks.filter((book) => book.id !== audiobook?.id),
    [homeAudiobooks, audiobook?.id],
  );

  if (loading) {
    return <Spinner loading section='audiobook' />;
  }

  if (!audiobook) {
    return (
      <div className='podcasts-following'>
        <h2 className='podcasts-following__title'>{t('Audiobook not found')}</h2>
        <Link className='podcasts-following__cta' to='/'>
          {t('ALL')}
        </Link>
      </div>
    );
  }

  const coverUrl = audiobook.images?.[0]?.url || PLAYLIST_DEFAULT_IMAGE;

  return (
    <div className='Playlist-section audiobook-page' ref={sectionContainerRef}>
      <div
        style={{
          overflow: 'auto',
          position: 'relative',
          background: `linear-gradient(180deg, transparent 0px, ${color} 100%), url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMzAwIj48ZmlsdGVyIGlkPSJhIiB4PSIwIiB5PSIwIj48ZmVUdXJidWxlbmNlIGJhc2VGcmVxdWVuY3k9Ii43NSIgc3RpdGNoVGlsZXM9InN0aXRjaCIgdHlwZT0iZnJhY3RhbE5vaXNlIi8+PGZlQ29sb3JNYXRyaXggdHlwZT0ic2F0dXJhdGUiIHZhbHVlcz0iMCIvPjwvZmlsdGVyPjxwYXRoIGQ9Ik0wIDBoMzAwdjMwMEgweiIgZmlsdGVyPSJ1cmwoI2EpIiBvcGFjaXR5PSIuMDUiLz48L3N2Zz4=")`,
        }}
      >
        <div
          className={`nav-header ${activeHeader ? 'active' : ''}`}
          style={{
            minHeight: 36,
            width: headerWidth,
            backgroundColor: !activeHeader
              ? 'transparent'
              : new TinyColor(color).darken(10).toRgbString(),
          }}
        >
          <div className='nav-header-content' style={{ opacity: !activeHeader ? 0 : 1 }}>
            <Space>
              <PlayCircle
                size={20}
                image={coverUrl}
                isCurrent={isCurrentBook}
                context={{ context_uri: audiobook.uri }}
              />
              <h1 className='nav-header-playlist-title'>{audiobook.name}</h1>
            </Space>
          </div>
        </div>

        <div className='audiobook-page__header-content'>
          <Row gutter={[24, 24]} align='bottom'>
            <Col xs={24} sm={7} lg={5}>
              <div className='audiobook-page__cover-wrap'>
                <img src={coverUrl} alt={audiobook.name} className='audiobook-page__cover' />
              </div>
            </Col>
            <Col xs={24} sm={17} lg={19}>
              <div className='audiobook-page__header-text'>
                <p className='audiobook-page__type'>{t('Audiobook')}</p>
                <h1 className='audiobook-page__title'>{audiobook.name}</h1>
                {authorsLabel ? (
                  <p className='audiobook-page__authors'>{authorsLabel}</p>
                ) : null}
              </div>
            </Col>
          </Row>
        </div>
      </div>

      <div
        className='playlist-list audiobook-page__body'
        style={{
          background: `linear-gradient(${new TinyColor(color).darken(18).toHexString()} 0px, ${DEFAULT_PAGE_COLOR} 260px)`,
        }}
      >
        {subtitleMeta ? <p className='audiobook-page__subtitle-meta'>{subtitleMeta}</p> : null}

        <div className='audiobook-page__controls'>
          <PlayCircle
            big
            size={30}
            image={coverUrl}
            isCurrent={isCurrentBook}
            context={{ context_uri: audiobook.uri }}
          />
          <button
            type='button'
            className='audiobook-page__icon-btn'
            aria-label={t('Save to Your Library')}
            onClick={handleSaveAudiobook}
          >
            <AddToLibrary height={28} width={28} />
          </button>
          {menuItems.length ? (
            <Dropdown menu={{ items: menuItems }} trigger={['click']}>
              <button
                type='button'
                className='audiobook-page__icon-btn'
                aria-label='More options'
              >
                <MenuDots />
              </button>
            </Dropdown>
          ) : null}
        </div>

        {narratorsLabel || audiobook.description ? (
          <section className='audiobook-page__about'>
            {narratorsLabel ? (
              <p className='audiobook-page__narrator'>
                {t('Narrated by')} {narratorsLabel}
              </p>
            ) : null}
            {audiobook.description ? (
              <>
                <p
                  ref={descriptionRef}
                  className={`audiobook-page__description${
                    descriptionExpanded ? '' : ' audiobook-page__description--clamped'
                  }`}
                >
                  {audiobook.description}
                </p>
                {isDescriptionClamped || descriptionExpanded ? (
                  <button
                    type='button'
                    className='audiobook-page__toggle-desc'
                    onClick={() => setDescriptionExpanded((prev) => !prev)}
                  >
                    {descriptionExpanded ? t('Show less') : `... ${t('Show more')}`}
                  </button>
                ) : null}
              </>
            ) : null}
          </section>
        ) : null}

        <section className='audiobook-page__chapters'>
          <div className='audiobook-page__chapters-list'>
            {visibleChapters.map((chapter, index) => {
              const isCurrent = currentTrackUri === chapter.uri;
              const isPlaying = isCurrent && !paused;

              return (
                <div
                  key={chapter.id}
                  role='button'
                  tabIndex={0}
                  className={`audiobook-chapter${isCurrent ? ' audiobook-chapter--active' : ''}`}
                  onClick={() => handlePlayChapter(chapter, index)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handlePlayChapter(chapter, index);
                    }
                  }}
                >
                  <div className='audiobook-chapter__info'>
                    <h3 className='audiobook-chapter__title'>{chapter.name}</h3>
                    {chapter.duration_ms ? (
                      <p className='audiobook-chapter__duration'>
                        {formatEpisodeDuration(chapter.duration_ms)}
                      </p>
                    ) : null}
                  </div>

                  <button
                    type='button'
                    className='audiobook-chapter__play-btn'
                    aria-label={isPlaying ? 'Pause' : 'Play'}
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePlayChapter(chapter, index);
                    }}
                  >
                    {isPlaying ? <Pause /> : <Play />}
                  </button>
                </div>
              );
            })}
          </div>

          {hasMoreChapters ? (
            <div className='audiobook-page__load-more'>
              <button
                type='button'
                disabled={loadingMore}
                className='audiobook-page__load-more-btn'
                onClick={handleLoadMoreChapters}
              >
                <span>{t('Load more chapters')}</span>
                <svg viewBox='0 0 16 16' width={14} height={14} aria-hidden='true'>
                  <path
                    fill='currentColor'
                    d='M4.97.47a.75.75 0 0 0 0 1.06L11.44 8l-6.47 6.47a.75.75 0 1 0 1.06 1.06L13.56 8 6.03.47a.75.75 0 0 0-1.06 0z'
                  />
                </svg>
              </button>
            </div>
          ) : null}
        </section>

        {moreAudiobooks.length ? (
          <section className='audiobook-page__more'>
            <GridItemList
              horizontalScroll
              title={t('More audiobooks like this')}
              items={moreAudiobooks}
            />
          </section>
        ) : null}
      </div>
    </div>
  );
});

AudiobookPage.displayName = 'AudiobookPage';

export default AudiobookPage;
