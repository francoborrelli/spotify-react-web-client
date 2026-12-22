import { memo } from 'react';

// Libraries
import { useTranslation } from 'react-i18next';

// Store
import { useAppSelector } from '../../../../../store/store';

// Components
import { GridItemList } from '../../../../../components/Lists/list';

export const EpisodesSearchSection = memo(() => {
  const episodes = useAppSelector((state) => state.search.episodes);

  const [t] = useTranslation(['search']);

  if (!episodes || !episodes.length) {
    return null;
  }

  return (
    <div>
      <div>
        <GridItemList horizontalScroll items={episodes} title={t('Episodes')} />
      </div>
    </div>
  );
});
