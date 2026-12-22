import { memo } from 'react';
import { useRef } from 'react';
import { useMemo } from 'react';
import { useState } from 'react';
import { useEffect } from 'react';
import { useCallback } from 'react';

// Libraries
import dayjs from 'dayjs';
import { Col } from 'antd';
import { Row } from 'antd';
import { Space } from 'antd';
import { TinyColor } from '@ctrl/tinycolor';
import { useTranslation } from 'react-i18next';

// Icons
import { MenuDots } from '../../components/Icons';

// Store
import { useAppSelector } from '../../store/store';
import { isRightLayoutOpen } from '../../store/slices/ui';
import { useGetTrackPageQuery } from '../../store/endpoints/catalog';

// Components
import { Tooltip } from '../../components/Tooltip';
import { GridItemList } from '../../components/Lists/list';
import { Spinner } from '../../components/spinner/spinner';
import { PlayCircle } from '../../components/Lists/PlayCircle';
import { TrackActionsWrapper } from '../../components/Actions/TrackActions';
import { ArtistActionsWrapper } from '../../components/Actions/ArtistActions';
import { AddSongToLibraryButton } from '../../components/Actions/AddSongToLibrary';
import SongView, { SongViewComponents } from '../../components/SongsTable/songView';

// Utils
import { msToTime } from '../../utils';
import { getImageAnalysis2 } from '../../utils/imageAnyliser';
import { getAlbumDescription } from '../../utils/getDescription';

// Constants
import { DEFAULT_PAGE_COLOR } from '../../constants/spotify';
import { ARTISTS_DEFAULT_IMAGE } from '../../constants/spotify';
import { PLAYLIST_DEFAULT_IMAGE } from '../../constants/spotify';

// Router
import { Link } from 'react-router-dom';
import { useParams } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';

// Types
import type { FC } from 'react';
import type { RefObject } from 'react';
import type { TrackWithSave } from '../../interfaces/track';

interface TrackPageProps {
  container: RefObject<HTMLDivElement | null>;
}

const COLLAPSED_LYRICS_LINES = 12;
const INITIAL_POPULAR_TRACKS = 5;

const TrackPage: FC<TrackPageProps> = memo(({ container }) => {
  const navigate = useNavigate();
  const { trackId } = useParams<{ trackId: string }>();

  const rightLayoutOpen = useAppSelector(isRightLayoutOpen);
  const libraryCollapsed = useAppSelector((state) => state.ui.libraryCollapsed);
  const currentTrackUri = useAppSelector(
    (state) => state.spotify.state?.track_window?.current_track?.uri
  );

  const sectionContainerRef = useRef<HTMLDivElement>(null);

  const [headerWidth, setHeaderWidth] = useState(0);
  const [activeHeader, setActiveHeader] = useState(false);
  const [lyricsExpanded, setLyricsExpanded] = useState(false);
  const [showAllPopular, setShowAllPopular] = useState(false);
  const [color, setColor] = useState<string>(DEFAULT_PAGE_COLOR);
  const [savedOverrides, setSavedOverrides] = useState<Record<string, boolean>>({});

  const { t } = useTranslation(['track']);

  const { data, isFetching } = useGetTrackPageQuery(trackId!, { skip: !trackId });

  useEffect(() => {
    setLyricsExpanded(false);
    setShowAllPopular(false);
    setSavedOverrides({});
  }, [trackId]);

  const coverUrl = data?.track?.album?.images?.[0]?.url || PLAYLIST_DEFAULT_IMAGE;

  useEffect(() => {
    if (!data?.track?.album?.images?.[0]?.url) {
      setColor(DEFAULT_PAGE_COLOR);
      return;
    }

    getImageAnalysis2(data.track.album.images[0].url).then((rgb) => {
      let parsed = new TinyColor(rgb);
      while (parsed.isLight()) {
        parsed = parsed.darken(10);
      }
      setColor(parsed.toHexString());
    });
  }, [data?.track?.album?.images]);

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
  }, [rightLayoutOpen, libraryCollapsed, data?.track?.id]);

  const isTrackSaved = useCallback(
    (id: string, defaultSaved: boolean) => {
      return id in savedOverrides ? savedOverrides[id] : defaultSaved;
    },
    [savedOverrides]
  );

  const toggleSavedOverride = useCallback((id: string, currentSaved: boolean) => {
    setSavedOverrides((prev) => ({
      ...prev,
      [id]: !currentSaved,
    }));
  }, []);

  const visibleLyrics = useMemo(() => {
    if (!data?.lyrics?.length) return [];
    if (lyricsExpanded) return data.lyrics;
    return data.lyrics.slice(0, COLLAPSED_LYRICS_LINES);
  }, [data?.lyrics, lyricsExpanded]);

  const visiblePopularTracks = useMemo(() => {
    const list = data?.artistPopularTracks ?? [];
    return showAllPopular ? list : list.slice(0, INITIAL_POPULAR_TRACKS);
  }, [data?.artistPopularTracks, showAllPopular]);

  if (isFetching && !data) {
    return <Spinner loading section='track' />;
  }

  if (!data?.track) {
    return (
      <div className='podcasts-following'>
        <h2 className='podcasts-following__title'>{t('Track not found')}</h2>
        <Link className='podcasts-following__cta' to='/'>
          Home
        </Link>
      </div>
    );
  }

  const { track, artists, lyrics, recommendations, artistPopularTracks, popularReleases, popularAlbums } =
    data;
  const primaryArtist = artists[0] || track.artists[0];
  const primaryArtistAvatar = artists[0]?.images?.[0]?.url || ARTISTS_DEFAULT_IMAGE;
  const isCurrentTrack = currentTrackUri === track.uri;
  const mainTrackSaved = isTrackSaved(track.id, data.saved);
  const releaseYear = track.album?.release_date
    ? dayjs(track.album.release_date).format('YYYY')
    : '';

  const renderRecommendedRow = (song: TrackWithSave, index: number) => {
    const saved = isTrackSaved(song.id, song.saved);
    const onToggle = () => toggleSavedOverride(song.id, saved);

    return (
      <SongView
        activable
        key={song.id}
        song={song}
        view='LIST'
        saved={saved}
        onToggleLike={onToggle}
        context={{ uris: recommendations.slice(index).map((item) => item.uri) }}
        fields={[
          SongViewComponents.ClickeableCover,
          SongViewComponents.Title,
          (props) => <SongViewComponents.AddToLiked {...props} onLikeRefresh={onToggle} />,
          SongViewComponents.Time,
          SongViewComponents.Actions,
        ]}
      />
    );
  };

  const renderPopularRow = (song: TrackWithSave, index: number) => {
    const saved = isTrackSaved(song.id, song.saved);
    const onToggle = () => toggleSavedOverride(song.id, saved);

    return (
      <SongView
        activable
        key={song.id}
        song={song}
        index={index}
        view='LIST'
        saved={saved}
        onToggleLike={onToggle}
        context={{ uris: artistPopularTracks.slice(index).map((item) => item.uri) }}
        fields={[
          SongViewComponents.TitleWithCover,
          (props) => <SongViewComponents.AddToLiked {...props} onLikeRefresh={onToggle} />,
          SongViewComponents.Time,
          SongViewComponents.Actions,
        ]}
      />
    );
  };

  return (
    <div className='Playlist-section track-page' ref={sectionContainerRef}>
      <div
        className='track-page__hero'
        style={{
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
                isCurrent={isCurrentTrack}
                context={{ uris: [track.uri] }}
              />
              <h1 className='nav-header-playlist-title'>{track.name}</h1>
            </Space>
          </div>
        </div>

        <div className='track-page__header-content'>
          <Row gutter={[24, 24]} align='bottom'>
            <Col xs={24} sm={7} lg={5}>
              <div className='track-page__cover-wrap'>
                <img src={coverUrl} alt={track.name} className='playlist-img track-page__cover' />
              </div>
            </Col>

            <Col xs={24} sm={17} lg={19}>
              <div className='track-page__header-text'>
                <p className='track-page__type'>{t('Song')}</p>
                <h1 className='track-page__title'>{track.name}</h1>

                <div className='track-page__meta'>
                  {primaryArtist ? (
                    <Link to={`/artist/${primaryArtist.id}`} className='track-page__meta-artist'>
                      <img
                        alt={primaryArtist.name}
                        src={primaryArtistAvatar}
                        className='track-page__meta-avatar'
                      />
                      <span>{primaryArtist.name}</span>
                    </Link>
                  ) : null}

                  {track.album ? (
                    <>
                      <span className='track-page__meta-dot'>•</span>
                      <Link to={`/album/${track.album.id}`} className='track-page__meta-link'>
                        {track.album.name}
                      </Link>
                    </>
                  ) : null}

                  {releaseYear ? (
                    <>
                      <span className='track-page__meta-dot'>•</span>
                      <span>{releaseYear}</span>
                    </>
                  ) : null}

                  {track.duration_ms ? (
                    <>
                      <span className='track-page__meta-dot'>•</span>
                      <span>{msToTime(track.duration_ms)}</span>
                    </>
                  ) : null}
                </div>
              </div>
            </Col>
          </Row>
        </div>
      </div>

      <div
        className='playlist-list track-page__body'
        style={{
          background: `linear-gradient(${new TinyColor(color).darken(18).toHexString()} 0px, ${DEFAULT_PAGE_COLOR} 280px)`,
        }}
      >
        <div className='track-page__controls'>
          <PlayCircle
            big
            size={30}
            image={coverUrl}
            isCurrent={isCurrentTrack}
            context={{ uris: [track.uri] }}
          />

          <div className='scale track-page__save-btn'>
            <AddSongToLibraryButton
              size={32}
              id={track.id}
              isSaved={mainTrackSaved}
              onToggle={() => toggleSavedOverride(track.id, mainTrackSaved)}
            />
          </div>

          <TrackActionsWrapper
            track={track}
            saved={mainTrackSaved}
            trigger={['click']}
            onSavedToggle={() => toggleSavedOverride(track.id, mainTrackSaved)}
          >
            <div>
              <Tooltip title={`${t('More options for')} ${track.name}`}>
                <div className='scale track-page__more-btn'>
                  <MenuDots />
                </div>
              </Tooltip>
            </div>
          </TrackActionsWrapper>
        </div>

        <section className='track-page__lyrics-section'>
          <div className='track-page__lyrics'>
            <h2 className='track-page__section-title'>{t('Lyrics')}</h2>

            {visibleLyrics.length ? (
              <>
                <div className='track-page__lyrics-lines'>
                  {visibleLyrics.map((line, idx) => (
                    <p key={idx} className={line.trim() ? '' : 'track-page__lyrics-spacer'}>
                      {line || '\u00A0'}
                    </p>
                  ))}
                </div>

                {lyrics && lyrics.length > COLLAPSED_LYRICS_LINES ? (
                  <button
                    type='button'
                    className='track-page__lyrics-toggle'
                    onClick={() => setLyricsExpanded((prev) => !prev)}
                  >
                    {lyricsExpanded ? t('Show less') : t('Show more')}
                  </button>
                ) : null}
              </>
            ) : (
              <p className='track-page__lyrics-empty'>{t('No lyrics available')}</p>
            )}
          </div>

          <div className='track-page__artists'>
            {(artists.length ? artists : track.artists).map((artistItem) => {
              const artistImages =
                'images' in artistItem && Array.isArray(artistItem.images)
                  ? artistItem.images
                  : [];
              const avatarUrl = artistImages[0]?.url || ARTISTS_DEFAULT_IMAGE;

              return (
                <ArtistActionsWrapper
                  key={artistItem.id}
                  artist={artistItem}
                  trigger={['contextMenu']}
                >
                  <div
                    role='button'
                    tabIndex={0}
                    className='track-page__artist-card'
                    onClick={() => navigate(`/artist/${artistItem.id}`)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        navigate(`/artist/${artistItem.id}`);
                      }
                    }}
                  >
                    <img
                      alt={artistItem.name}
                      src={avatarUrl}
                      className='track-page__artist-avatar'
                    />
                    <div className='track-page__artist-info'>
                      <span className='track-page__artist-role'>{t('Artist')}</span>
                      <span className='track-page__artist-name'>{artistItem.name}</span>
                    </div>
                  </div>
                </ArtistActionsWrapper>
              );
            })}
          </div>
        </section>

        {recommendations.length ? (
          <section className='track-page__section'>
            <div className='track-page__section-header'>
              <h2 className='track-page__section-title'>{t('Recommendations')}</h2>
              <p className='track-page__section-subtitle'>{t('Based on this song')}</p>
            </div>
            <div className='track-page__track-list'>
              {recommendations.map((song, index) => renderRecommendedRow(song, index))}
            </div>
          </section>
        ) : null}

        {artistPopularTracks.length && primaryArtist ? (
          <section className='track-page__section'>
            <div className='track-page__section-header'>
              <p className='track-page__section-eyebrow'>{t('Popular Tracks by')}</p>
              <Link to={`/artist/${primaryArtist.id}`} className='track-page__artist-heading-link'>
                <h2 className='track-page__section-title'>{primaryArtist.name}</h2>
              </Link>
            </div>

            <div className='track-page__track-list'>
              {visiblePopularTracks.map((song, index) => renderPopularRow(song, index))}
            </div>

            {artistPopularTracks.length > INITIAL_POPULAR_TRACKS ? (
              <button
                type='button'
                className='showMore track-page__show-more'
                onClick={() => setShowAllPopular((prev) => !prev)}
              >
                <span>{showAllPopular ? t('Show less') : t('Show more')}</span>
              </button>
            ) : null}
          </section>
        ) : null}

        {popularReleases.length && primaryArtist ? (
          <section className='track-page__carousel-section'>
            <GridItemList
              horizontalScroll
              items={popularReleases}
              getDescription={getAlbumDescription}
              moreUrl={`/artist/${primaryArtist.id}/discography`}
              title={`${t('Popular Releases by')} ${primaryArtist.name}`}
            />
          </section>
        ) : null}

        {popularAlbums.length && primaryArtist ? (
          <section className='track-page__carousel-section'>
            <GridItemList
              horizontalScroll
              items={popularAlbums}
              getDescription={getAlbumDescription}
              moreUrl={`/artist/${primaryArtist.id}/discography`}
              title={`${t('Popular Albums by')} ${primaryArtist.name}`}
            />
          </section>
        ) : null}
      </div>
    </div>
  );
});

TrackPage.displayName = 'TrackPage';

export default TrackPage;
