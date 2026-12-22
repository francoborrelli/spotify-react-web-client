import { memo } from 'react';

// Libraries
import { useTranslation } from 'react-i18next';

// Store
import { useAppSelector } from '../../../../store/store';

// Components
import { Spinner } from '../../../../components/spinner/spinner';
import { GridItemList } from '../../../../components/Lists/list';

// Router
import { Link } from 'react-router-dom';

// Types
import type { FC } from 'react';

export const Audiobooks: FC = memo(() => {
  const { t } = useTranslation(['home']);

  const audiobooks = useAppSelector((state) => state.home.audiobooks);
  const audiobooksLoaded = useAppSelector((state) => state.home.audiobooksLoaded);
  const audiobooksLoading = useAppSelector((state) => state.home.audiobooksLoading);

  if (audiobooksLoading && !audiobooks.length) {
    return <Spinner loading section='home' />;
  }

  if (audiobooksLoaded && !audiobooks.length) {
    return (
      <div className='podcasts-following'>
        <h2 className='podcasts-following__title'>{t('Audiobooks empty title')}</h2>
        <p className='podcasts-following__description'>{t('Audiobooks empty description')}</p>
        <Link className='podcasts-following__cta' to='/search'>
          {t('Explore audiobooks')}
        </Link>
      </div>
    );
  }

  if (!audiobooks.length) {
    return null;
  }

  return (
    <div className='home audiobooks-home'>
      <GridItemList title={t('Audiobooks for you')} items={audiobooks} />
    </div>
  );
});
