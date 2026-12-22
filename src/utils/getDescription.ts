// Types
import type { Track } from '../interfaces/track';
import type { Album } from '../interfaces/albums';
import type { Artist } from '../interfaces/artist';
import type { Episode } from '../interfaces/episode';
import type { Playlist } from '../interfaces/playlists';
import type { Audiobook } from '../interfaces/audiobook';

type DescribableItem = Playlist | Album | Artist | Track | Episode | Audiobook;

export const removeHtmlTags = (html: string) => {
  const div = document.createElement('div');
  div.innerHTML = html;
  return div.textContent || div.innerText || '';
};

export const getItemDescription = (item: DescribableItem) => {
  if (item.type === 'playlist') {
    return getPlaylistDescription(item);
  }
  if (item.type === 'album') {
    return getAlbumDescription(item);
  }
  if (item.type === 'artist') {
    return item.genres?.slice(0, 2).join(', ') ?? '';
  }
  if (item.type === 'audiobook') {
    return (
      item.authors
        ?.slice(0, 3)
        .map((author) => author.name)
        .filter(Boolean)
        .join(', ') ||
      item.publisher ||
      ''
    );
  }
  return '';
};

export const getPlaylistDescription = (item: DescribableItem) => {
  if (item.type === 'playlist') {
    return removeHtmlTags(item.description || '');
  }
  return '';
};

export const getAlbumDescription = (item: DescribableItem) => {
  if (item.type === 'album') {
    const year = item.release_date.split('-')[0];
    const type = item.album_type === 'album' ? 'Album' : 'Single';
    return `${year} • ${type}`;
  }
  return '';
};
