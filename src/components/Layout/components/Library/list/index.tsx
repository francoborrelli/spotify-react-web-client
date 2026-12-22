// Components
import { Col } from 'antd';
import { LibraryTitle } from '../Title';
import { ListItemComponent } from './ListCards';
import { CompactItemComponent } from './CompactCards';
import { LibraryFilters, SearchArea } from '../Filters';

// Redux
import { useAppDispatch, useAppSelector } from '../../../../../store/store';
import { getLibraryItems } from '../../../../../store/slices/yourLibrary';
import { GridItemComponent } from '../../../../Lists/list';
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { isActiveOnOtherDevice } from '../../../../../store/slices/spotify';
import useIsMobile from '../../../../../utils/isMobile';
import { getLibraryCollapsed, uiActions } from '../../../../../store/slices/ui';
import { LanguageButton } from '../Language';
import { LibraryLoginInfo } from './loginInfo';

const COLLAPSED_STYLE = {
  overflowY: 'scroll',
  height: '100%',
} as const;

const YourLibrary = () => {
  const collapsed = useAppSelector(getLibraryCollapsed);
  const user = useAppSelector((state) => !!state.auth.user);
  const activeOnOtherDevice = useAppSelector(isActiveOnOtherDevice);
  const listRef = useRef<HTMLDivElement>(null);
  const startSentinelRef = useRef<HTMLDivElement>(null);
  const endSentinelRef = useRef<HTMLDivElement>(null);
  const [needsScrollFadeFallback] = useState(
    () => typeof CSS !== 'undefined' && !CSS.supports('animation-timeline', 'scroll()')
  );

  useEffect(() => {
    if (!needsScrollFadeFallback) return;
    const scroller = listRef.current;
    const startSentinel = startSentinelRef.current;
    const endSentinel = endSentinelRef.current;
    if (!scroller || !startSentinel || !endSentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          scroller.classList.toggle(
            target === startSentinel ? 'more-start' : 'more-end',
            !isIntersecting
          );
        }
      },
      { root: scroller, rootMargin: '1px' }
    );

    observer.observe(startSentinel);
    observer.observe(endSentinel);

    return () => {
      observer.disconnect();
      scroller.classList.remove('more-start', 'more-end');
    };
  }, [needsScrollFadeFallback]);

  const heightValue = useMemo(() => {
    let value = 275;
    if (!user) value = 270;
    if (collapsed) value = 270;
    if (activeOnOtherDevice) value += 50;
    return value;
  }, [user, collapsed, activeOnOtherDevice]);

  return (
    <div className={`Navigation-section library ${!collapsed ? 'open' : ''}`}>
      <LibraryTitle />

      {!collapsed && user ? <LibraryFilters /> : null}

      <div className='library-list-container'>
        <Col style={collapsed ? {} : COLLAPSED_STYLE}>
          <div
            ref={listRef}
            className='library-list'
            style={{
              overflowY: 'scroll',
              overflowX: 'hidden',
              height: `calc(100vh - ${heightValue}px)`,
            }}
          >
            {needsScrollFadeFallback ? (
              <div ref={startSentinelRef} aria-hidden='true' className='library-list__sentinel' />
            ) : null}
            {!user ? <AnonymousContent /> : <LoggedContent />}
            {needsScrollFadeFallback ? (
              <div ref={endSentinelRef} aria-hidden='true' className='library-list__sentinel' />
            ) : null}
          </div>

          {!user ? (
            <div style={{ marginLeft: 10 }}>
              <LanguageButton />
            </div>
          ) : null}
        </Col>
      </div>
    </div>
  );
};

const AnonymousContent = () => {
  return <LibraryLoginInfo />;
};

const LoggedContent = memo(() => {
  const isMobile = useIsMobile();
  const dispatch = useAppDispatch();
  const items = useAppSelector(getLibraryItems);
  const collapsed = useAppSelector(getLibraryCollapsed);
  const view = useAppSelector((state) => state.yourLibrary.view);
  const search = useAppSelector((state) => state.yourLibrary.search);
  const [t] = useTranslation(['navbar']);

  const hasNoSearchResults = Boolean(search.trim()) && items.length === 0;

  return (
    <>
      {!collapsed ? <SearchArea /> : null}

      {hasNoSearchResults ? (
        <div className='library-search-empty'>
          <h3>
            {t("Couldn't find")} “{search.trim()}”
          </h3>
          <p>{t('Try searching again using a different spelling or keyword.')}</p>
        </div>
      ) : (
        <div
          className={`${collapsed ? 'collapsed' : ''} ${
            !collapsed && view === 'GRID' ? 'grid-view' : ''
          }`}
        >
          {items.map((item) => {
            if (collapsed) return <ListItemComponent key={item.id} item={item} />;

            return (
              <div
                key={item.id}
                onClick={isMobile ? () => dispatch(uiActions.collapseLibrary()) : undefined}
              >
                {view === 'LIST' ? <ListItemComponent key={item.id} item={item} /> : ''}
                {view === 'COMPACT' ? <CompactItemComponent key={item.id} item={item} /> : ''}
                {view === 'GRID' ? <GridItemComponent key={item.id} item={item} /> : ''}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
});

export default YourLibrary;
