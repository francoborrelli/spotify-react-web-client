import { memo } from 'react';

// Libraries
import { Space } from 'antd';
import { useTranslation } from 'react-i18next';

// Store
import { useAppDispatch } from '../../../../store/store';
import { useAppSelector } from '../../../../store/store';
import { homeActions } from '../../../../store/slices/home';

// Components
import Chip from '../../../../components/Chip';
import { PodcastSegmentedNav } from './PodcastSegmentedNav';
import { PageHeader } from '../../../../components/Layout/components/Header';

// Types
import type { FC } from 'react';
import type { RefObject } from 'react';

interface HomeHeaderProps {
  color: string;
  container: RefObject<HTMLDivElement | null>;
  sectionContainer: RefObject<HTMLDivElement | null>;
}

const MAIN_SECTIONS: { key: 'ALL' | 'MUSIC'; label: 'ALL' | 'MUSIC' }[] = [
  { key: 'ALL', label: 'ALL' },
  { key: 'MUSIC', label: 'MUSIC' },
];

const EXTRA_SECTIONS: { key: 'PODCAST' | 'AUDIOBOOKS'; label: 'PODCASTS' | 'AUDIOBOOKS' }[] = [
  { key: 'PODCAST', label: 'PODCASTS' },
  { key: 'AUDIOBOOKS', label: 'AUDIOBOOKS' },
];

const ChipsSection = memo(() => {
  const dispatch = useAppDispatch();
  const [t] = useTranslation(['home']);
  const section = useAppSelector((state) => state.home.section);

  if (section === 'PODCAST') {
    return (
      <Space className='home-header-filters' wrap size={[10, 8]}>
        {MAIN_SECTIONS.map((item) => (
          <Chip
            key={item.key}
            text={t(item.label)}
            active={false}
            onClick={() => dispatch(homeActions.setSection(item.key))}
          />
        ))}
        <PodcastSegmentedNav />
        <Chip
          text={t('AUDIOBOOKS')}
          active={false}
          onClick={() => dispatch(homeActions.setSection('AUDIOBOOKS'))}
        />
      </Space>
    );
  }

  return (
    <Space className='home-header-filters' wrap size={[10, 8]}>
      {[...MAIN_SECTIONS, ...EXTRA_SECTIONS].map((item) => (
        <Chip
          key={item.key}
          text={t(item.label)}
          active={section === item.key}
          onClick={() => dispatch(homeActions.setSection(item.key))}
        />
      ))}
    </Space>
  );
});

export const HomeHeader: FC<HomeHeaderProps> = (props) => {
  const user = useAppSelector((state) => state.auth.user);

  const { container, sectionContainer, color } = props;

  if (!user) {
    return null;
  }

  return (
    <PageHeader
      color={color}
      activeHeider={20}
      container={container}
      sectionContainer={sectionContainer}
    >
      <ChipsSection />
    </PageHeader>
  );
};
