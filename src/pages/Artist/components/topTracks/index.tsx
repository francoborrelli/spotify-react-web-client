import { memo, useEffect, useMemo, useState } from 'react';

import TopSong from './song';
import { ArtistLikedSongs } from './likedSongs';
import { Col, Row } from 'antd';

// Redux
import { likedSongsActions } from '../../../../store/slices/likedSongs';
import { useAppDispatch, useAppSelector } from '../../../../store/store';

// Utils
import { useTranslation } from 'react-i18next';

// Interfaces
import type { TrackWithSave } from '../../../../interfaces/track';

let hasRequestedLikedSongs = false;

export const ArtistTopTracks = memo(() => {
  const [t] = useTranslation(['artist']);
  const dispatch = useAppDispatch();
  const [showAll, setShowAll] = useState(false);

  const user = useAppSelector((state) => state.auth.user);
  const artist = useAppSelector((state) => state.artist.artist);
  const topSongs = useAppSelector((state) => state.artist.topTracks);
  const likedSongsItems = useAppSelector((state) => state.likedSongs.items);
  const likedSongsTotal = useAppSelector((state) => state.likedSongs.total);

  useEffect(() => {
    if (user && !likedSongsItems.length && likedSongsTotal === 0 && !hasRequestedLikedSongs) {
      hasRequestedLikedSongs = true;
      dispatch(likedSongsActions.fetchLikeSongs());
    }
  }, [dispatch, likedSongsItems.length, likedSongsTotal, user]);

  const items = useMemo(() => {
    if (showAll) {
      return topSongs;
    }
    return topSongs.slice(0, 5);
  }, [showAll, topSongs]);

  const likedTracks = useMemo<TrackWithSave[]>(() => {
    if (!user || !artist) return [];

    const byId = new Map<string, TrackWithSave>();
    const explicitlyUnsaved = new Set<string>();

    topSongs.forEach((track) => {
      if (track.saved) {
        byId.set(track.id, track);
      } else {
        explicitlyUnsaved.add(track.id);
      }
    });

    likedSongsItems.forEach((item) => {
      const track = item.track;
      if (
        track &&
        track.id &&
        !byId.has(track.id) &&
        !explicitlyUnsaved.has(track.id) &&
        track.artists?.some((a) => a.id === artist.id)
      ) {
        byId.set(track.id, { ...track, saved: true });
      }
    });

    return Array.from(byId.values());
  }, [artist, likedSongsItems, topSongs, user]);

  const hasPopular = topSongs.length > 0;
  const hasLiked = likedTracks.length > 0;

  if (!hasPopular && !hasLiked) {
    return null;
  }

  return (
    <div style={{ margin: 10 }}>
      <Row gutter={[32, 24]}>
        {hasPopular ? (
          <Col xs={24} xl={hasLiked ? 15 : 24}>
            <h1 className='playlist-header'>{t('Popular')}</h1>
            <div>
              {items.map((song, index) => (
                <TopSong key={song.uri} song={song} index={index} />
              ))}
            </div>
            {topSongs.length > 5 ? (
              <button className='showMore' onClick={() => setShowAll((s) => !s)}>
                <span>{showAll ? t('Show less') : t('Show more')}</span>
              </button>
            ) : null}
          </Col>
        ) : null}

        {hasLiked ? (
          <Col xs={24} xl={hasPopular ? 9 : 24}>
            <ArtistLikedSongs likedTracks={likedTracks} />
          </Col>
        ) : null}
      </Row>
    </div>
  );
});
