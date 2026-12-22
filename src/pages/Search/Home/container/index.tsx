// Libraries
import { Col, Row } from 'antd';

// Components
import { SearchedSongs } from '../components/songs';
import { TopResult } from '../components/topResult';
import { AlbumsSearchSection } from '../components/albums';
import { ArtistsSearchSection } from '../components/artists';
import { EpisodesSearchSection } from '../components/episodes';
import { PlaylistsSearchSection } from '../components/playlists';

// Types
import type { FC, RefObject } from 'react';

interface SearchPageProps {
  container: RefObject<HTMLDivElement | null>;
}

export const SearchPageContainer: FC<SearchPageProps> = () => {
  return (
    <Row gutter={[16, 16]} style={{ paddingBottom: 20 }}>
      <Col span={24} lg={9}>
        <TopResult />
      </Col>

      <Col span={24} lg={15}>
        <SearchedSongs />
      </Col>

      <Col span={24}>
        <ArtistsSearchSection />
      </Col>

      <Col span={24}>
        <AlbumsSearchSection />
      </Col>

      <Col span={24}>
        <PlaylistsSearchSection />
      </Col>

      <Col span={24}>
        <EpisodesSearchSection />
      </Col>
    </Row>
  );
};

export default SearchPageContainer;
