import { memo, useCallback, useState } from 'react';
import { Modal } from 'antd';
import { useTranslation } from 'react-i18next';

// Components
import SongView, { SongViewComponents } from '../../../../components/SongsTable/songView';

// Redux
import { artistActions } from '../../../../store/slices/artist';
import { likedSongsActions } from '../../../../store/slices/likedSongs';
import { useAppDispatch, useAppSelector } from '../../../../store/store';

// Interfaces
import type { TrackWithSave } from '../../../../interfaces/track';

interface ArtistLikedSongsProps {
  likedTracks: TrackWithSave[];
}

const HeartBadgeIcon = () => (
  <svg viewBox='0 0 16 16' width='12' height='12' aria-hidden='true' fill='#fff'>
    <path d='M15.724 4.22A4.313 4.313 0 0 0 12.192.814a4.269 4.269 0 0 0-3.622 1.13.837.837 0 0 1-1.14 0 4.272 4.272 0 0 0-6.21 5.855l5.916 7.05a1.128 1.128 0 0 0 1.727 0l5.916-7.05a4.228 4.228 0 0 0 .945-3.577z' />
  </svg>
);

export const ArtistLikedSongs = memo(({ likedTracks }: ArtistLikedSongsProps) => {
  const [t] = useTranslation(['artist']);
  const dispatch = useAppDispatch();
  const artist = useAppSelector((state) => state.artist.artist);
  const [open, setOpen] = useState(false);

  const handleUnlike = useCallback(
    (trackId: string) => {
      dispatch(artistActions.setTopSongLikeState({ id: trackId, saved: false }));
      dispatch(likedSongsActions.removeSong({ id: trackId }));
    },
    [dispatch]
  );

  if (!artist || !likedTracks.length) {
    return null;
  }

  const artistImage = artist.images?.[0]?.url;
  const countLabel =
    likedTracks.length === 1
      ? `1 ${t('song')}`
      : `${likedTracks.length} ${t('songs')}`;

  return (
    <div className='artist-liked-section'>
      <h1 className='playlist-header'>{t('You Liked')}</h1>

      <button
        type='button'
        className='artist-liked-card'
        onClick={() => setOpen(true)}
      >
        <div className='artist-liked-avatar'>
          {artistImage ? (
            <img src={artistImage} alt={artist.name} />
          ) : (
            <div className='artist-liked-avatar-fallback'>{artist.name?.[0]}</div>
          )}
          <span className='artist-liked-badge'>
            <HeartBadgeIcon />
          </span>
        </div>

        <div className='artist-liked-meta'>
          <span className='artist-liked-count'>{countLabel}</span>
          <span className='artist-liked-by'>
            {t('By')} {artist.name}
          </span>
        </div>
      </button>

      <Modal
        open={open}
        footer={null}
        width={680}
        onCancel={() => setOpen(false)}
        className='artist-liked-modal'
        title={`${t('You Liked')} · ${artist.name}`}
      >
        <div className='artist-liked-modal-list'>
          {likedTracks.map((song, index) => (
            <SongView
              key={song.id}
              activable
              song={song}
              index={index}
              view='LIST'
              artist={artist}
              saved={song.saved}
              onToggleLike={() => handleUnlike(song.id)}
              context={{
                uris: likedTracks.slice(index).map((track) => track.uri),
              }}
              fields={[
                SongViewComponents.TitleWithCover,
                (fieldProps) => (
                  <SongViewComponents.AddToLiked
                    {...fieldProps}
                    onLikeRefresh={() => handleUnlike(song.id)}
                  />
                ),
                SongViewComponents.Time,
                SongViewComponents.Actions,
              ]}
            />
          ))}
        </div>
      </Modal>
    </div>
  );
});
