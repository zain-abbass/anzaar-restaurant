import { useEffect, useRef, useState } from 'react';
import { Camera, ImageOff } from 'lucide-react';
import { getOptimizedMedia } from '@/src/config/media';
import { cn } from '@/src/lib/utils';

export type ImageAspectRatio = '16:9' | '3:2' | '4:3' | '4:5' | '3:4' | '1:1' | 'auto';
export type ImageObjectFit = 'cover' | 'contain';
export type ImageScrim = 'none' | 'subtle' | 'editorial';

export interface RestaurantImageProps {
  readonly src?: string | null;
  readonly alt: string;
  readonly aspectRatio?: ImageAspectRatio;
  readonly objectFit?: ImageObjectFit;
  readonly priority?: boolean;
  readonly sizes?: string;
  readonly scrim?: ImageScrim;
  readonly caption?: string;
  readonly placeholderTitle?: string;
  readonly placeholderCategory?: string;
  readonly recommendedResolution?: string;
  readonly requiresPermission?: boolean;
  readonly className?: string;
  readonly imageClassName?: string;
}

const ASPECT_CLASSES: Record<ImageAspectRatio, string> = {
  '16:9': 'aspect-video',
  '3:2': 'aspect-[3/2]',
  '4:3': 'aspect-[4/3]',
  '4:5': 'aspect-[4/5]',
  '3:4': 'aspect-[3/4]',
  '1:1': 'aspect-square',
  auto: 'aspect-auto',
};

const OBJECT_FIT_CLASSES: Record<ImageObjectFit, string> = {
  cover: 'object-cover',
  contain: 'object-contain',
};

const SCRIM_CLASSES: Record<ImageScrim, string> = {
  none: '',
  subtle: 'bg-gradient-to-t from-[#080808]/60 via-transparent to-transparent',
  editorial:
    'bg-gradient-to-t from-[#080808]/90 via-[#080808]/35 to-transparent',
};

const DEFAULT_SIZES = '(max-width: 640px) 94vw, (max-width: 1024px) 48vw, 33vw';

export function RestaurantImage({
  src,
  alt,
  aspectRatio = '4:3',
  objectFit = 'cover',
  priority = false,
  sizes = DEFAULT_SIZES,
  scrim = 'none',
  caption,
  placeholderTitle,
  placeholderCategory,
  recommendedResolution,
  requiresPermission = false,
  className,
  imageClassName,
}: RestaurantImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  const resolved = getOptimizedMedia(src);

  useEffect(() => {
    setHasError(false);
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setIsLoaded(true);
    } else {
      setIsLoaded(false);
    }
  }, [src]);

  const showImage = Boolean(resolved && !hasError);

  return (
    <figure className={cn('group flex flex-col gap-2.5', className)}>
      <div
        className={cn(
          'relative w-full overflow-hidden rounded-[6px] border border-[#34312A] bg-[#101010]',
          ASPECT_CLASSES[aspectRatio]
        )}
      >
        {showImage && resolved ? (
          <>
            {resolved.blurDataUrl && !isLoaded && (
              <img
                src={resolved.blurDataUrl}
                alt=""
                aria-hidden="true"
                className={cn(
                  'pointer-events-none absolute inset-0 h-full w-full scale-110 blur-xl transition-opacity duration-300',
                  OBJECT_FIT_CLASSES[objectFit]
                )}
              />
            )}
            <img
              ref={imgRef}
              src={priority ? resolved.highResSrc : resolved.src}
              srcSet={resolved.srcSet}
              sizes={sizes}
              width={resolved.width}
              height={resolved.height}
              alt={alt}
              loading={priority ? 'eager' : 'lazy'}
              decoding="async"
              fetchPriority={priority ? 'high' : 'low'}
              referrerPolicy="no-referrer"
              onLoad={() => setIsLoaded(true)}
              onError={() => setHasError(true)}
              className={cn(
                'relative z-[1] h-full w-full transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100',
                isLoaded ? 'opacity-100' : 'opacity-0',
                OBJECT_FIT_CLASSES[objectFit],
                imageClassName
              )}
            />
            {scrim !== 'none' && (
              <div
                aria-hidden="true"
                className={cn(
                  'pointer-events-none absolute inset-0 z-[2]',
                  SCRIM_CLASSES[scrim]
                )}
              />
            )}
          </>
        ) : (
          <div
            role="img"
            aria-label={alt}
            className="flex h-full min-h-[180px] w-full flex-col items-center justify-center gap-3 bg-[radial-gradient(circle_at_top,rgba(212,175,55,0.09),transparent_65%)] p-6 text-center"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-[4px] border border-[rgba(212,175,55,0.4)] bg-[#181818] text-[#D4AF37]">
              {hasError ? (
                <ImageOff className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Camera className="h-5 w-5" aria-hidden="true" />
              )}
            </div>

            <div className="max-w-xs space-y-1">
              <p className="font-serif text-lg font-medium text-[#FFFFFF]">
                {placeholderTitle ?? alt}
              </p>
              <p className="font-sans text-xs text-[#A39D93]">
                {[
                  placeholderCategory,
                  recommendedResolution,
                  hasError ? 'Asset unavailable' : 'Awaiting original photo',
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
              {requiresPermission && (
                <p className="pt-1 font-sans text-[11px] text-[#D0CCC4]/85">
                  Commercial use requires Anzaar Restaurant permission
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {caption && (
        <figcaption className="font-sans text-xs leading-relaxed text-[#A39D93]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
