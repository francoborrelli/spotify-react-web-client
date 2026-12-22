import { memo } from 'react';

// Libraries
import { useTranslation } from 'react-i18next';

// Router
import { useNavigate } from 'react-router-dom';

// Types
import type { FC } from 'react';

export const NoSearchResults: FC<{ searchValue: string; error?: string | null }> = memo((props) => {
  const navigate = useNavigate();
  const [t] = useTranslation(['search']);

  return (
    <div className='wrapper'>
      <div className='container'>
        <h3>{props.error ? t('Search') : t('No results')}</h3>
        <p>
          {props.error ? props.error : `${t('No results where found for')} "${props.searchValue}".`}
        </p>

        <button onClick={() => navigate('/')}>{t('Home')}</button>
      </div>
    </div>
  );
});

NoSearchResults.displayName = 'NoSearchResults';

export default NoSearchResults;
