// Libraries
import { Flex } from 'antd';
import { useTranslation } from 'react-i18next';

// Store
import { useAppSelector } from '../../store/store';

// Components
import { AlbumCard } from './GridCards';
import { TrackCard } from './GridCards';
import { ArtistCard } from './GridCards';
import { PlaylistCard } from './GridCards';
import { EpisodeGridCard } from './GridCards';
import { AudiobookGridCard } from './GridCards';
import { ScrollableGridCarousel } from './ScrollableGridCarousel';

// Router
import { Link } from 'react-router-dom';

// Types
import type { FC } from 'react';
import type { ReactNode } from 'react';
import type { Track } from '../../interfaces/track';
import type { Album } from '../../interfaces/albums';
import type { Artist } from '../../interfaces/artist';
import type { Episode } from '../../interfaces/episode';
import type { Playlist } from '../../interfaces/playlists';
import type { Audiobook } from '../../interfaces/audiobook';

type Item = Album | Playlist | Artist | Track | Episode | Audiobook;

export function GridItemComponent(props: {
  item: Item;
  onClick?: () => void;
  getDescription?: (item: Item) => string;
}) {
  const { item, getDescription, onClick } = props;

  if (item.type === 'track') {
    return <TrackCard item={item} onClick={onClick} />;
  }

  if (item.type === 'album') {
    return <AlbumCard item={item} onClick={onClick} getDescription={getDescription} />;
  }

  if (item.type === 'playlist') {
    return <PlaylistCard item={item} onClick={onClick} getDescription={getDescription} />;
  }

  if (item.type === 'artist') {
    return <ArtistCard item={item} onClick={onClick} getDescription={getDescription} />;
  }

  if (item.type === 'episode') {
    return <EpisodeGridCard item={item} onClick={onClick} getDescription={getDescription} />;
  }

  if (item.type === 'audiobook') {
    return <AudiobookGridCard item={item} onClick={onClick} getDescription={getDescription} />;
  }

  return null;
}

export const DeleteButton: FC<{
  onClick: () => void;
}> = (props) => {
  return (
    <div style={{ position: 'absolute', right: 8, top: 8, zIndex: 10 }}>
      <button
        className='item-delete-button'
        aria-label='Remove'
        onClick={(e) => {
          e.stopPropagation();
          props.onClick();
        }}
      >
        <svg data-encore-id='icon' role='img' aria-hidden='true' viewBox='0 0 16 16'>
          <path d='M2.47 2.47a.75.75 0 0 1 1.06 0L8 6.94l4.47-4.47a.75.75 0 1 1 1.06 1.06L9.06 8l4.47 4.47a.75.75 0 1 1-1.06 1.06L8 9.06l-4.47 4.47a.75.75 0 0 1-1.06-1.06L6.94 8 2.47 3.53a.75.75 0 0 1 0-1.06Z'></path>
        </svg>
      </button>
    </div>
  );
};

export function GridItemList<T extends Item = Item>(props: {
  title?: ReactNode;
  headerClassName?: string;
  items: T[];
  moreUrl?: string;
  extra?: ReactNode;
  chips?: ReactNode;
  subtitle?: string;
  multipleRows?: boolean;
  horizontalScroll?: boolean;
  headerActionsAlign?: 'center' | 'bottom';
  onItemClick?: (item: T) => void;
  onItemDelete?: (item: T) => void;
  getDescription?: (item: T) => string;
}) {
  const [t] = useTranslation(['artist']);
  const user = useAppSelector((state) => !!state.auth.user);
  const { onItemDelete, onItemClick, getDescription } = props;
  const { items, chips, title, headerClassName, moreUrl, extra, subtitle, horizontalScroll, headerActionsAlign } =
    props;
  const headerClass = ['playlist-header', headerClassName].filter(Boolean).join(' ');

  const gridItems = (items || [])
    .filter((i) => i)
    .map((item) => (
      <div
        key={item.uri}
        className={horizontalScroll ? 'horizontal-grid-carousel__item' : undefined}
        style={{ position: 'relative' }}
      >
        {onItemDelete ? <DeleteButton onClick={() => onItemDelete(item)} /> : null}
        <GridItemComponent
          item={item}
          getDescription={getDescription ? (entry) => getDescription(entry as T) : undefined}
          onClick={onItemClick ? () => onItemClick(item) : undefined}
        />
      </div>
    ));

  const gridContent = horizontalScroll ? (
    <ScrollableGridCarousel>{gridItems}</ScrollableGridCarousel>
  ) : (
    <div className='playlist-grid'>
      {gridItems}
    </div>
  );

  return (
    <div className={`${!user ? 'guest' : ''}`}>
      <Flex
        className='grid-item-list-header'
        justify='space-between'
        align={headerActionsAlign === 'bottom' ? 'flex-end' : 'center'}
      >
        <div>
          {title ? (
            moreUrl ? (
              <Link to={moreUrl} style={{ textDecoration: 'none' }}>
                <h1 className={headerClass}>{title}</h1>
              </Link>
            ) : (
              <h1 className={headerClass}>{title}</h1>
            )
          ) : null}

          {subtitle ? <h2 className='playlist-subheader'>{subtitle}</h2> : null}
        </div>

        {extra ? (
          extra
        ) : moreUrl ? (
          <Link to={moreUrl}>
            <button className='showMore'>
              <span>{t('Show more')}</span>
            </button>
          </Link>
        ) : null}
      </Flex>

      {chips}
      {gridContent}
    </div>
  );
}
