import { useLayoutEffect, useState } from 'react';
import { debounce } from './collections';

const useIsMobile = (): boolean => {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useLayoutEffect(() => {
    const updateSize = debounce((): void => {
      setIsMobile(window.innerWidth < 768);
    }, 250);
    window.addEventListener('resize', updateSize);
    return (): void => {
      updateSize.cancel();
      window.removeEventListener('resize', updateSize);
    };
  }, []);

  return isMobile;
};

export default useIsMobile;
