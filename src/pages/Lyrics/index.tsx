import { memo } from 'react';
import { useRef } from 'react';
import { useMemo } from 'react';
import { useState } from 'react';
import { useEffect } from 'react';
import { useCallback } from 'react';

// Libraries
import { TinyColor } from '@ctrl/tinycolor';
import { useTranslation } from 'react-i18next';

// Store
import { useAppDispatch } from '../../store/store';
import { useAppSelector } from '../../store/store';
import { spotifyActions } from '../../store/slices/spotify';

// Services
import { tracksService } from '../../services/tracks';
import { playerService } from '../../services/player';

// Components
import { Tooltip } from '../../components/Tooltip';
import { Spinner } from '../../components/spinner/spinner';
import { TrackActionsWrapper } from '../../components/Actions/TrackActions';

// Utils
import { getImageAnalysis2 } from '../../utils/imageAnyliser';

// Constants
import { DEFAULT_PAGE_COLOR } from '../../constants/spotify';

// Router
import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';

// Types
import type { FC } from 'react';
import type { RefObject } from 'react';
import type { TrackLyricsResult } from '../../services/tracks';

interface LyricsPageProps {
  container: RefObject<HTMLDivElement | null>;
}

type ViewMode = 'lyrics' | 'cover';

const USER_SCROLL_COOLDOWN_MS = 3500;

const CoverIcon = () => (
  <svg viewBox='0 0 16 16' width={15} height={15} aria-hidden='true' fill='currentColor'>
    <path d='M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8Z' />
    <path d='M8 6.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3ZM5 8a3 3 0 1 1 6 0 3 3 0 0 1-6 0Z' />
  </svg>
);

const LyricsMicIcon = () => (
  <svg viewBox='0 0 16 16' width={15} height={15} aria-hidden='true' fill='currentColor'>
    <path d='M13.426 2.574a2.831 2.831 0 0 0-4.797 1.55l3.247 3.247a2.831 2.831 0 0 0 1.55-4.797zM10.5 8.118l-2.619-2.62A63303.13 63303.13 0 0 0 4.74 9.075L2.065 12.12a1.287 1.287 0 0 0 1.816 1.816l3.06-2.688 3.56-3.129zM7.12 4.094a4.331 4.331 0 1 1 4.786 4.786l-3.974 3.493-3.06 2.689a2.787 2.787 0 0 1-3.933-3.933l2.676-3.045 3.505-3.99z' />
  </svg>
);

const DotsIcon = () => (
  <svg viewBox='0 0 16 16' width={15} height={15} aria-hidden='true' fill='currentColor'>
    <path d='M3 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm6.5 0a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zM16 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0z' />
  </svg>
);

const FullscreenEnterIcon = () => (
  <svg viewBox='0 0 16 16' width={15} height={15} aria-hidden='true' fill='currentColor'>
    <path d='M1.75 1A.75.75 0 0 0 1 1.75v3.5a.75.75 0 0 0 1.5 0V2.5h2.75a.75.75 0 0 0 0-1.5h-3.5Zm9 0a.75.75 0 0 0 0 1.5h2.75v2.75a.75.75 0 0 0 1.5 0v-3.5A.75.75 0 0 0 14.25 1h-3.5ZM1 10.75a.75.75 0 0 1 1.5 0v2.75h2.75a.75.75 0 0 1 0 1.5h-3.5a.75.75 0 0 1-.75-.75v-3.5Zm14 0a.75.75 0 0 0-1.5 0v2.75h-2.75a.75.75 0 0 0 0 1.5h3.5a.75.75 0 0 0 .75-.75v-3.5Z' />
  </svg>
);

const FullscreenExitIcon = () => (
  <svg viewBox='0 0 16 16' width={15} height={15} aria-hidden='true' fill='currentColor'>
    <path d='M5.25 1a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-.75.75h-3.5a.75.75 0 0 1 0-1.5H4.5V1.75A.75.75 0 0 1 5.25 1Zm5.5 0a.75.75 0 0 0-.75.75v3.5c0 .414.336.75.75.75h3.5a.75.75 0 0 0 0-1.5H11.5V1.75a.75.75 0 0 0-.75-.75ZM1.75 10a.75.75 0 0 0 0 1.5H4.5v2.75a.75.75 0 0 0 1.5 0v-3.5a.75.75 0 0 0-.75-.75h-3.5Zm9 0a.75.75 0 0 0-.75.75v3.5a.75.75 0 0 0 1.5 0V11.5h2.75a.75.75 0 0 0 0-1.5h-3.5Z' />
  </svg>
);

const CollapseCloseIcon = () => (
  <svg viewBox='0 0 16 16' width={15} height={15} aria-hidden='true' fill='currentColor'>
    <path d='M6.53 9.47a.75.75 0 0 1 0 1.06l-2.72 2.72h1.94a.75.75 0 0 1 0 1.5H2a.75.75 0 0 1-.75-.75v-3.75a.75.75 0 0 1 1.5 0v1.94l2.72-2.72a.75.75 0 0 1 1.06 0Zm8.22-8.22a.75.75 0 0 0-.75-.75h-3.75a.75.75 0 0 0 0 1.5h1.94L9.47 4.72a.75.75 0 1 0 1.06 1.06l2.72-2.72V5a.75.75 0 0 0 1.5 0V1.25Z' />
  </svg>
);

const LyricsPage: FC<LyricsPageProps> = memo(({ container }) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const isLiked = useAppSelector((state) => state.spotify.liked);
  const paused = useAppSelector((state) => state.spotify.state?.paused ?? true);
  const position = useAppSelector((state) => state.spotify.state?.position ?? 0);
  const duration = useAppSelector((state) => state.spotify.state?.duration ?? 0);
  const currentTrack = useAppSelector(
    (state) => state.spotify.state?.track_window?.current_track,
    (prev, next) => prev?.id === next?.id && prev?.uri === next?.uri
  );

  const pageRef = useRef<HTMLDivElement>(null);
  const lineRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const lastUserScrollRef = useRef<number>(0);
  const isProgrammaticScrollRef = useRef<boolean>(false);
  const anchorRef = useRef<{ pos: number; at: number }>({ pos: position, at: performance.now() });
  const pendingSeekRef = useRef<{ targetMs: number; setAt: number } | null>(null);

  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('lyrics');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [livePositionMs, setLivePositionMs] = useState(position);
  const [bgColor, setBgColor] = useState<string>(DEFAULT_PAGE_COLOR);
  const [lyricsData, setLyricsData] = useState<TrackLyricsResult | null>(null);

  const { t } = useTranslation(['track']);

  const trackId = currentTrack?.id;
  const trackName = currentTrack?.name || '';
  const artistName = currentTrack?.artists?.[0]?.name || '';
  const albumName = currentTrack?.album?.name || '';
  const coverUrl = currentTrack?.album?.images?.[0]?.url || '';

  // Track browser fullscreen state.
  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  // Reset pending seek when switching tracks.
  useEffect(() => {
    pendingSeekRef.current = null;
    anchorRef.current = { pos: position, at: performance.now() };
    setLivePositionMs(position);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackId]);

  // Sync interpolation anchor with SDK updates, ignoring stale ticks while a seek is in flight.
  useEffect(() => {
    const now = performance.now();
    const pending = pendingSeekRef.current;

    if (pending) {
      const elapsedSinceSeek = now - pending.setAt;
      const expectedMs = pending.targetMs + (paused ? 0 : elapsedSinceSeek);
      const isSettled = Math.abs(position - expectedMs) < 2500;

      if (isSettled || elapsedSinceSeek > 2500) {
        pendingSeekRef.current = null;
      } else {
        return;
      }
    }

    anchorRef.current = { pos: position, at: now };
    setLivePositionMs(position);
  }, [position, paused]);

  // Interpolate smoothly between SDK 1s updates using the current anchor (works seamlessly after seek).
  useEffect(() => {
    if (paused || !trackId) return;

    const interval = window.setInterval(() => {
      const elapsed = performance.now() - anchorRef.current.at;
      const next = anchorRef.current.pos + elapsed;
      setLivePositionMs(duration ? Math.min(next, duration) : next);
    }, 100);

    return () => window.clearInterval(interval);
  }, [paused, duration, trackId]);

  // Extract rich darkened background color from the current track's album cover.
  useEffect(() => {
    if (!coverUrl) {
      setBgColor(DEFAULT_PAGE_COLOR);
      return;
    }

    let cancelled = false;
    getImageAnalysis2(coverUrl).then((rgb) => {
      if (cancelled) return;
      let parsed = new TinyColor(rgb);
      while (parsed.isLight() || parsed.getLuminance() > 0.16) {
        parsed = parsed.darken(8);
      }
      if (parsed.getLuminance() < 0.03) {
        parsed = parsed.lighten(10);
      }
      setBgColor(parsed.toHexString());
    });

    return () => {
      cancelled = true;
    };
  }, [coverUrl]);

  // Fetch synced/plain lyrics whenever the playing track changes.
  useEffect(() => {
    if (!trackName || !artistName) {
      setLyricsData(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setLyricsData(null);
    lineRefs.current = [];

    tracksService
      .fetchSyncedLyrics({
        trackName,
        artistName,
        albumName,
        durationSec: duration ? duration / 1000 : undefined,
      })
      .then((res) => {
        if (!cancelled) {
          setLyricsData(res);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLyricsData(null);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [trackId, trackName, artistName, albumName, duration]);

  // Track manual user scrolls so auto-scroll doesn't fight them.
  useEffect(() => {
    const scrollEl = isFullscreen ? pageRef.current : container.current;
    if (!scrollEl) return;

    const handleUserScroll = () => {
      if (!isProgrammaticScrollRef.current) {
        lastUserScrollRef.current = Date.now();
      }
    };

    scrollEl.addEventListener('wheel', handleUserScroll, { passive: true });
    scrollEl.addEventListener('touchmove', handleUserScroll, { passive: true });

    return () => {
      scrollEl.removeEventListener('wheel', handleUserScroll);
      scrollEl.removeEventListener('touchmove', handleUserScroll);
    };
  }, [container, isFullscreen]);

  const activeIndex = useMemo(() => {
    if (!lyricsData?.synced || !lyricsData.lines.length) return -1;

    const targetMs = livePositionMs + 150;
    let current = -1;

    for (let i = 0; i < lyricsData.lines.length; i++) {
      const time = lyricsData.lines[i].timeMs;
      if (time !== null && time <= targetMs) {
        current = i;
      } else if (time !== null && time > targetMs) {
        break;
      }
    }

    return current;
  }, [lyricsData, livePositionMs]);

  // Reset scroll to top when switching to cover view so the artwork is never cut off.
  useEffect(() => {
    if (viewMode !== 'cover') return;
    const scrollEl = isFullscreen ? pageRef.current : container.current;
    if (scrollEl) {
      scrollEl.scrollTop = 0;
    }
  }, [viewMode, container, isFullscreen]);

  // Smoothly keep the active lyric line centered inside the scroll container only
  // (never using scrollIntoView, which also scrolls outer ancestors and shifts the top navbar).
  useEffect(() => {
    if (viewMode !== 'lyrics' || activeIndex < 0) return;
    if (Date.now() - lastUserScrollRef.current < USER_SCROLL_COOLDOWN_MS) return;

    const scrollEl = isFullscreen ? pageRef.current : container.current;
    const activeEl = lineRefs.current[activeIndex];
    if (!scrollEl || !activeEl) return;

    const scrollRect = scrollEl.getBoundingClientRect();
    const elRect = activeEl.getBoundingClientRect();
    const targetTop =
      scrollEl.scrollTop +
      (elRect.top - scrollRect.top) -
      scrollEl.clientHeight / 2 +
      elRect.height / 2;

    isProgrammaticScrollRef.current = true;
    scrollEl.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });

    const timeout = window.setTimeout(() => {
      isProgrammaticScrollRef.current = false;
    }, 600);

    return () => window.clearTimeout(timeout);
  }, [activeIndex, viewMode, container, isFullscreen]);

  const handleSeekToLine = useCallback((timeMs: number | null) => {
    if (timeMs === null) return;
    const now = performance.now();
    lastUserScrollRef.current = 0;
    pendingSeekRef.current = { targetMs: timeMs, setAt: now };
    anchorRef.current = { pos: timeMs, at: now };
    setLivePositionMs(timeMs);
    playerService.seekToPosition(timeMs);
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      pageRef.current?.requestFullscreen?.().catch(() => {});
    }
  }, []);

  const handleClose = useCallback(() => {
    if (document.fullscreenElement) {
      document
        .exitFullscreen()
        .catch(() => {})
        .finally(() => navigate(-1));
    } else {
      navigate(-1);
    }
  }, [navigate]);

  const handleToggleLiked = useCallback(() => {
    dispatch(spotifyActions.setLiked({ liked: !isLiked }));
  }, [dispatch, isLiked]);

  if (!currentTrack) {
    return (
      <div
        ref={pageRef}
        className='lyrics-page lyrics-page--empty'
        style={{ backgroundColor: bgColor }}
      >
        <p className='lyrics-page__empty-text'>{t('No track playing')}</p>
      </div>
    );
  }

  return (
    <div
      ref={pageRef}
      className={`lyrics-page${isFullscreen ? ' lyrics-page--fullscreen' : ''}${
        viewMode === 'cover' ? ' lyrics-page--cover' : ''
      }`}
      style={{
        backgroundColor: bgColor,
      }}
    >
      <div className='lyrics-page__header'>
        {trackId ? (
          <Link to={`/track/${trackId}`} className='lyrics-page__track-title'>
            {trackName}
          </Link>
        ) : (
          <span className='lyrics-page__track-title'>{trackName}</span>
        )}

        <div className='lyrics-page__toolbar'>
          <Tooltip title={t('Cover art')}>
            <button
              type='button'
              aria-label={t('Cover art')}
              onClick={() => setViewMode('cover')}
              className={`lyrics-page__tool-btn${
                viewMode === 'cover' ? ' lyrics-page__tool-btn--active' : ''
              }`}
            >
              <CoverIcon />
            </button>
          </Tooltip>

          <Tooltip title={t('Lyrics')}>
            <button
              type='button'
              aria-label={t('Lyrics')}
              onClick={() => setViewMode('lyrics')}
              className={`lyrics-page__tool-btn${
                viewMode === 'lyrics' ? ' lyrics-page__tool-btn--active' : ''
              }`}
            >
              <LyricsMicIcon />
            </button>
          </Tooltip>

          <span className='lyrics-page__divider' aria-hidden='true' />

          <TrackActionsWrapper
            saved={isLiked}
            track={currentTrack}
            trigger={['click']}
            onSavedToggle={handleToggleLiked}
          >
            <div>
              <Tooltip title={`${t('More options for')} ${trackName}`}>
                <button
                  type='button'
                  aria-label={`${t('More options for')} ${trackName}`}
                  className='lyrics-page__tool-btn'
                >
                  <DotsIcon />
                </button>
              </Tooltip>
            </div>
          </TrackActionsWrapper>

          <Tooltip title={isFullscreen ? t('Exit full screen') : t('Full screen')}>
            <button
              type='button'
              onClick={handleToggleFullscreen}
              className='lyrics-page__tool-btn'
              aria-label={isFullscreen ? t('Exit full screen') : t('Full screen')}
            >
              {isFullscreen ? <FullscreenExitIcon /> : <FullscreenEnterIcon />}
            </button>
          </Tooltip>

          <Tooltip title={t('Close')}>
            <button
              type='button'
              onClick={handleClose}
              aria-label={t('Close')}
              className='lyrics-page__tool-btn'
            >
              <CollapseCloseIcon />
            </button>
          </Tooltip>
        </div>
      </div>

      {viewMode === 'cover' ? (
        <div className='lyrics-page__cover-view'>
          {coverUrl ? (
            <img src={coverUrl} alt={trackName} className='lyrics-page__cover-img' />
          ) : null}

          <div className='lyrics-page__cover-meta'>
            {trackId ? (
              <Link to={`/track/${trackId}`} className='lyrics-page__cover-title'>
                {trackName}
              </Link>
            ) : (
              <h1 className='lyrics-page__cover-title'>{trackName}</h1>
            )}

            <p className='lyrics-page__cover-artists'>
              {currentTrack.artists.map((artist, i) => {
                const artistId = artist.uri?.split(':').reverse()[0];
                return (
                  <span key={artist.uri || artist.name}>
                    {artistId ? (
                      <Link to={`/artist/${artistId}`} className='lyrics-page__cover-artist-link'>
                        {artist.name}
                      </Link>
                    ) : (
                      artist.name
                    )}
                    {i < currentTrack.artists.length - 1 ? ', ' : ''}
                  </span>
                );
              })}
            </p>
          </div>
        </div>
      ) : loading ? (
        <div className='lyrics-page__state'>
          <Spinner loading section='lyrics' />
        </div>
      ) : !lyricsData?.lines.length ? (
        <div className='lyrics-page__state'>
          <p className='lyrics-page__empty-text'>{t('No lyrics available')}</p>
        </div>
      ) : (
        <div className='lyrics-page__content'>
          {lyricsData.lines.map((line, index) => {
            const isSynced = lyricsData.synced && line.timeMs !== null;
            const isActive = isSynced && index === activeIndex;
            const isPast = isSynced && activeIndex >= 0 && index < activeIndex;
            const isEmpty = !line.text.trim();

            if (isEmpty) {
              return <div key={index} className='lyrics-page__spacer' />;
            }

            if (isSynced) {
              return (
                <button
                  key={`${line.timeMs}-${index}`}
                  type='button'
                  ref={(el) => {
                    lineRefs.current[index] = el;
                  }}
                  onClick={() => handleSeekToLine(line.timeMs)}
                  className={`lyrics-page__line lyrics-page__line--synced${
                    isActive
                      ? ' lyrics-page__line--active'
                      : isPast
                        ? ' lyrics-page__line--past'
                        : ' lyrics-page__line--upcoming'
                  }`}
                >
                  {line.text}
                </button>
              );
            }

            return (
              <p key={index} className='lyrics-page__line lyrics-page__line--plain'>
                {line.text}
              </p>
            );
          })}
        </div>
      )}
    </div>
  );
});

LyricsPage.displayName = 'LyricsPage';

export default LyricsPage;
