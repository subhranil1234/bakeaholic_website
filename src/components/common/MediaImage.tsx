import type { ImgHTMLAttributes } from 'react';
import { useMediaSrc } from '../../hooks/useMediaSrc';

interface MediaImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src?: string;
  fallbackLabel?: string;
}

export function MediaImage({
  src,
  alt = '',
  className = '',
  fallbackLabel,
  loading = 'lazy',
  ...rest
}: MediaImageProps) {
  const resolved = useMediaSrc(src);

  if (!resolved) {
    return (
      <div
        className={`flex items-center justify-center bg-[#F8DCE9]/60 text-xs font-medium text-[#8C1556] ${className}`}
        role="img"
        aria-label={alt || fallbackLabel || 'Image preview'}
      >
        {fallbackLabel ?? 'Bakeaholic'}
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={alt}
      loading={loading}
      className={className}
      {...rest}
    />
  );
}
