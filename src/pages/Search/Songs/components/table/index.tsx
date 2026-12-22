import { memo } from 'react';

// Libraries
import { Divider } from 'antd';
import InfiniteScroll from 'react-infinite-scroll-component';

// Store
import { searchActions } from '../../../../../store/slices/search';
import { useAppDispatch, useAppSelector } from '../../../../../store/store';

// Components
import SongView from './Song';
import { SearchSearchTableHeader } from './header';

export const SearchTracksTable = memo((props: { query: string }) => {
  const dispatch = useAppDispatch();

  const tracks = useAppSelector((state) => state.search.songs);
  const hasMore = useAppSelector((state) => state.search.songsHasMore);

  const hasTracks = tracks.length > 0;

  return (
    <div>
      {hasTracks ? (
        <div className='playlist-table'>
          <SearchSearchTableHeader />
        </div>
      ) : (
        <Divider />
      )}

      {hasTracks ? (
        <div style={{ paddingBottom: 30 }}>
          <InfiniteScroll
            loader={null}
            hasMore={hasMore}
            scrollThreshold={0.4}
            dataLength={tracks.length}
            next={() => {
              dispatch(searchActions.fetchMoreSongs(props.query));
            }}
          >
            <div>
              {tracks.map((song, index) => (
                <SongView song={song} key={song.id} index={index} />
              ))}
            </div>
          </InfiniteScroll>
        </div>
      ) : null}
    </div>
  );
});
