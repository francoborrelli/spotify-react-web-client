import { memo } from 'react';
import { useEffect } from 'react';

// Libraries
import { Col } from 'antd';

// Store
import { useAppDispatch } from '../../../../store/store';
import { useAppSelector } from '../../../../store/store';
import { homeActions } from '../../../../store/slices/home';

// Components
import { Audiobooks } from '../../components/audiobooks';

export const HomeAudiobooksSection = memo(() => {
  const dispatch = useAppDispatch();

  const user = useAppSelector((state) => !!state.auth.user);
  const audiobooksLoaded = useAppSelector((state) => state.home.audiobooksLoaded);
  const audiobooksLoading = useAppSelector((state) => state.home.audiobooksLoading);

  useEffect(() => {
    if (user && !audiobooksLoaded && !audiobooksLoading) {
      dispatch(homeActions.fetchAudiobooks());
    }
  }, [user, audiobooksLoaded, audiobooksLoading, dispatch]);

  if (!user) {
    return null;
  }

  return (
    <Col span={24}>
      <Audiobooks />
    </Col>
  );
});
