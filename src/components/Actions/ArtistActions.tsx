import { FC, memo, useCallback, useMemo } from 'react';

import { MenuProps, message } from 'antd';
import { FollowIcon, UnfollowIcon } from '../Icons';
import { ActionDropdown, ActionMenuLabel, type ActionShortcut } from './ActionDropdown';

// Utils
import { useTranslation } from 'react-i18next';

// Interface
import type { Artist, SimpleArtist } from '../../interfaces/artist';

// Redux
import { useAppDispatch, useAppSelector } from '../../store/store';
import { userService } from '../../services/users';
import { yourLibraryActions } from '../../store/slices/yourLibrary';
import { uiActions } from '../../store/slices/ui';

interface ArtistActionsWrapperProps {
  artist: Artist | Spotify.Track['artists'][0] | SimpleArtist;
  onRefresh?: () => void;
  trigger?: ('contextMenu' | 'click')[];
  children: React.ReactNode | React.ReactNode[];
}

export const ArtistActionsWrapper: FC<ArtistActionsWrapperProps> = memo((props) => {
  const { children, artist } = props;

  const { t } = useTranslation(['playlist']);

  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => !!state.auth.user);
  const myArtists = useAppSelector((state) => state.yourLibrary.myArtists);

  const handleUserValidation = useCallback(() => {
    if (!user) {
      dispatch(uiActions.openLoginTooltip());
      return false;
    }
    return true;
  }, [dispatch, user]);

  const inLibrary = useMemo(() => {
    // @ts-ignore
    const id = artist.id || artist.uri?.split(':').reverse()[0];
    return myArtists.some((p) => p.id === id);
  }, [myArtists, artist]);

  const { items, shortcuts } = useMemo(() => {
    const items: MenuProps['items'] = [];
    const shortcuts: ActionShortcut[] = [];
    // @ts-ignore
    const id = artist.id || artist.uri?.split(':').reverse()[0];

    const handleToggleFollow = async () => {
      if (!handleUserValidation()) return;
      if (inLibrary) {
        userService.unfollowArtists([id]).then(() => {
          message.success(t('Artist unfollowed'));
          dispatch(yourLibraryActions.fetchMyArtists());
        });
      } else {
        userService.followArtists([id]).then(() => {
          message.success(t('Artist followed'));
          dispatch(yourLibraryActions.fetchMyArtists());
        });
      }
    };

    if (inLibrary) {
      items.push({
        key: 'remove',
        label: <ActionMenuLabel label={t('Unfollow')} shortcut='F' />,
        icon: <UnfollowIcon />,
        onClick: handleToggleFollow,
      });
    } else {
      items.push({
        key: 'add',
        label: <ActionMenuLabel label={t('Follow')} shortcut='F' />,
        icon: <FollowIcon />,
        onClick: handleToggleFollow,
      });
    }
    shortcuts.push({ key: 'f', onTrigger: handleToggleFollow });

    return { items, shortcuts };
  }, [artist, dispatch, handleUserValidation, inLibrary, t]);

  return (
    <ActionDropdown items={items} shortcuts={shortcuts} trigger={props.trigger}>
      {children}
    </ActionDropdown>
  );
});
