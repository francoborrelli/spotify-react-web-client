// Components
import { useCallback, useEffect, useRef, useState } from 'react';
import { Col, Row } from 'antd';
import VolumeControls from './Volume';
import { Tooltip } from '../../../Tooltip';
import { FullScreenPlayer } from '../../../FullScreen';

// Icons
import {
  DetailsIcon,
  DeviceIcon,
  ExpandIcon,
  ListIcon,
  MicrophoneIcon,
  PhoneIcon,
} from '../../../Icons';

// I18n
import { useTranslation } from 'react-i18next';

// Redux
import { uiActions } from '../../../../store/slices/ui';
import { useAppDispatch, useAppSelector } from '../../../../store/store';

// Router
import { useLocation, useNavigate } from 'react-router-dom';

const LyricsButton = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation(['playingBar']);

  const hasCurrentTrack = useAppSelector(
    (state) => !!state.spotify.state?.track_window?.current_track?.id
  );

  const active = location.pathname === '/lyrics';

  const handleClick = () => {
    if (!hasCurrentTrack && !active) return;
    if (active) {
      navigate(-1);
    } else {
      navigate('/lyrics');
    }
  };

  return (
    <Tooltip title={t('Lyrics')}>
      <button
        type='button'
        disabled={!hasCurrentTrack && !active}
        className={active ? 'active-icon-button' : ''}
        style={{
          marginLeft: 5,
          marginRight: 5,
          cursor: hasCurrentTrack || active ? 'pointer' : 'not-allowed',
          opacity: hasCurrentTrack || active ? 1 : 0.4,
        }}
        onClick={handleClick}
      >
        <MicrophoneIcon active={active} />
      </button>
    </Tooltip>
  );
};

const DetailsButton = () => {
  const dispatch = useAppDispatch();
  const { t } = useTranslation(['playingBar']);

  const active = useAppSelector((state) => !state.ui.detailsCollapsed);

  return (
    <>
      <Tooltip title={t('Now playing view')}>
        <button
          className={active ? 'active-icon-button tablet-hidden' : 'tablet-hidden'}
          onClick={() => dispatch(uiActions.toggleDetails())}
          style={{
            marginLeft: 5,
            marginRight: 10,
            cursor: 'pointer',
          }}
        >
          <DetailsIcon active={active} />
        </button>
      </Tooltip>
    </>
  );
};

const QueueButton = () => {
  const dispatch = useAppDispatch();
  const { t } = useTranslation(['playingBar']);
  const queueCollapsed = useAppSelector((state) => state.ui.queueCollapsed);
  return (
    <Tooltip title={t('Queue')}>
      <button
        onClick={() => dispatch(uiActions.toggleQueue())}
        className={!queueCollapsed ? 'active-icon-button' : ''}
        style={{
          marginLeft: 10,
          marginRight: 5,
          cursor: queueCollapsed ? 'pointer' : 'not-allowed',
        }}
      >
        <ListIcon active={!queueCollapsed} />
      </button>
    </Tooltip>
  );
};

const ExpandButton = () => {
  const { t } = useTranslation(['playingBar']);
  const containerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  const isQueueOpen = useAppSelector((state) => !state.ui.queueCollapsed);

  useEffect(() => {
    const onChange = () => {
      setActive(document.fullscreenElement === containerRef.current);
    };
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const enter = useCallback(() => {
    containerRef.current?.requestFullscreen?.().catch(() => {});
  }, []);

  const exit = useCallback(async () => {
    if (document.fullscreenElement) {
      await document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  return (
    <>
      <div
        ref={containerRef}
        className={active ? 'fullscreen fullscreen-enabled' : 'fullscreen'}
      >
        <FullScreenPlayer onExit={exit} />
      </div>

      <Tooltip title={t('Full Screen')}>
        <button
          className='tablet-hidden'
          onClick={enter}
          style={{
            marginRight: 5,
            cursor: isQueueOpen ? 'pointer' : 'not-allowed',
          }}
        >
          <ExpandIcon />
        </button>
      </Tooltip>
    </>
  );
};

const DeviceButton = () => {
  const dispatch = useAppDispatch();
  const { t } = useTranslation(['playingBar']);
  const isDeviceOpen = useAppSelector((state) => !state.ui.devicesCollapsed);

  const currentDevice = useAppSelector((state) => state.spotify.activeDeviceType);

  return (
    <Tooltip title={t('Connect to a device')}>
      <button
        onClick={() => dispatch(uiActions.toggleDevices())}
        className={isDeviceOpen ? 'active-icon-button' : ''}
        style={{ marginTop: 4, cursor: isDeviceOpen ? 'pointer' : 'not-allowed' }}
      >
        {currentDevice === 'Smartphone' ? (
          <PhoneIcon active={isDeviceOpen} />
        ) : (
          <DeviceIcon active={isDeviceOpen} />
        )}
      </button>
    </Tooltip>
  );
};

const ExtraControlButtons = () => {
  return (
    <div>
      <Row gutter={18} align='middle'>
        <DetailsButton />

        <LyricsButton />

        <QueueButton />

        <Col className='hiddable-icon'>
          <DeviceButton />
        </Col>

        <Col>
          <VolumeControls />
        </Col>

        <Col>
          <ExpandButton />
        </Col>
      </Row>
    </div>
  );
};

export default ExtraControlButtons;
