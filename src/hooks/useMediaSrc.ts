import { useEffect, useState } from 'react';
import { getMediaBlobUrl, isIdbRef } from '../services/mediaDb';

/**
 * Resolves standard public paths, data URLs, and IndexedDB `idb://` references
 * into renderable image URLs with automatic object URL cleanup.
 */
export function useMediaSrc(src?: string): string {
  const [resolved, setResolved] = useState<string>(() =>
    src && !isIdbRef(src) ? src : ''
  );

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;

    if (!src) {
      setResolved('');
      return;
    }

    if (!isIdbRef(src)) {
      setResolved(src);
      return;
    }

    getMediaBlobUrl(src).then((url) => {
      if (!active) {
        if (url) URL.revokeObjectURL(url);
        return;
      }
      objectUrl = url;
      setResolved(url ?? '');
    });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [src]);

  return resolved;
}
