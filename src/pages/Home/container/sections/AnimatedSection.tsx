import { memo, useCallback, useEffect, useRef, useState } from 'react';

// Libraries
import { Col } from 'antd';

// Types
import type { ReactNode, TransitionEvent } from 'react';

interface AnimatedSectionProps {
  isVisible: boolean;
  children: ReactNode;
}

const TRANSITION_FALLBACK_MS = 450;

export const AnimatedSection = memo(({ isVisible, children }: AnimatedSectionProps) => {
  const revealRef = useRef<HTMLDivElement>(null);
  const prevVisibleRef = useRef(isVisible);

  const [isSettled, setIsSettled] = useState(isVisible);
  const [shouldRender, setShouldRender] = useState(isVisible);

  useEffect(() => {
    if (prevVisibleRef.current === isVisible) {
      return;
    }
    prevVisibleRef.current = isVisible;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (isVisible) {
      setShouldRender(true);
      if (prefersReducedMotion) {
        setIsSettled(true);
        return;
      }
      setIsSettled(false);
    } else {
      setIsSettled(false);
      if (prefersReducedMotion) {
        setShouldRender(false);
        return;
      }
    }

    const timer = window.setTimeout(() => {
      setIsSettled(isVisible);
      if (!isVisible) {
        setShouldRender(false);
      }
    }, TRANSITION_FALLBACK_MS);

    return () => window.clearTimeout(timer);
  }, [isVisible]);

  const handleTransitionEnd = useCallback(
    (event: TransitionEvent<HTMLDivElement>) => {
      if (event.target !== revealRef.current || event.propertyName !== 'grid-template-rows') {
        return;
      }
      if (isVisible) {
        setIsSettled(true);
      } else {
        setShouldRender(false);
      }
    },
    [isVisible]
  );

  const renderChildren = isVisible || shouldRender;
  const openClass = isVisible ? ' home-section-reveal--open' : '';
  const settledClass = isVisible && isSettled ? ' home-section-reveal--settled' : '';

  return (
    <Col span={24}>
      <div
        ref={revealRef}
        aria-hidden={!isVisible || undefined}
        onTransitionEnd={handleTransitionEnd}
        className={`home-section-reveal${openClass}${settledClass}`}
      >
        <div className='home-section-reveal__inner'>
          {renderChildren ? <div className='home-section-reveal__content'>{children}</div> : null}
        </div>
      </div>
    </Col>
  );
});
