import { useCallback, useRef } from 'react';

export const Direction = {
  HORIZONTAL: 'HORIZONTAL',
  VERTICAL: 'VERTICAL',
} as const;

export type Direction = (typeof Direction)[keyof typeof Direction];

const clamp = (n: number) => Math.min(1, Math.max(0, n));

const SliderBar = ({
  value,
  style,
  className,
}: {
  value: number;
  style?: React.CSSProperties;
  className: string;
}) => (
  <div
    className={className}
    style={{
      position: 'absolute',
      borderRadius: 4,
      top: 0,
      bottom: 0,
      left: 0,
      width: `${clamp(value) * 100}%`,
      ...style,
    }}
  />
);

const SliderHandle = ({
  value,
  style,
  className,
}: {
  value: number;
  style?: React.CSSProperties;
  className: string;
}) => (
  <div
    className={className}
    style={{
      position: 'absolute',
      width: 10,
      height: 10,
      borderRadius: '100%',
      transform: 'scale(1)',
      transition: 'transform 0.2s',
      top: 0,
      left: `${clamp(value) * 100}%`,
      marginTop: -3,
      marginLeft: -8,
      ...style,
    }}
  />
);

export const Slider = ({
  isEnabled,
  value,
  onChangeStart,
  onChange,
  onChangeEnd,
}: {
  isEnabled: boolean;
  direction?: Direction;
  value: number;
  onChangeStart?: () => void;
  onChange: (value: number) => void;
  onChangeEnd?: (value: number) => void;
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const getValueFromClientX = useCallback((clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return 0;
    return clamp((clientX - rect.left) / rect.width);
  }, []);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isEnabled) return;
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      draggingRef.current = true;
      onChangeStart?.();
      onChange(getValueFromClientX(e.clientX));
    },
    [getValueFromClientX, isEnabled, onChange, onChangeStart]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!draggingRef.current || !isEnabled) return;
      onChange(getValueFromClientX(e.clientX));
    },
    [getValueFromClientX, isEnabled, onChange]
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      onChangeEnd?.(getValueFromClientX(e.clientX));
    },
    [getValueFromClientX, onChangeEnd]
  );

  return (
    <div className='volume-sider-container'>
      <div
        ref={trackRef}
        role='slider'
        aria-valuemin={0}
        aria-valuemax={1}
        aria-valuenow={clamp(value)}
        aria-disabled={!isEnabled}
        tabIndex={isEnabled ? 0 : -1}
        className='volume-sider'
        style={{ cursor: isEnabled ? 'pointer' : 'default', position: 'relative', touchAction: 'none' }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <SliderBar className='position-sider' value={value} />
        <SliderHandle className='handler-sider' value={value} />
      </div>
    </div>
  );
};
