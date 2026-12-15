import {
  GALLERY_MEDIA_COLLECTION,
  type CuratedMediaAsset,
  type MediaCategory,
} from '@/src/config/media';
import type { ImageAspectRatio } from '@/src/components/ui/RestaurantImage';

export type GalleryFilterCategory = 'all' | MediaCategory;

export interface GalleryPhotoItem {
  readonly id: string;
  readonly category: MediaCategory;
  readonly categoryLabel: string;
  readonly title: string;
  readonly caption: string;
  readonly imageSrc: string;
  readonly imageAlt: string;
  readonly aspectRatio: Exclude<ImageAspectRatio, 'auto'>;
}

export const GALLERY_CATEGORIES: readonly {
  readonly id: GalleryFilterCategory;
  readonly label: string;
}[] = [
  { id: 'all', label: 'All Photographs' },
  { id: 'interior', label: 'Interior & Architecture' },
  { id: 'seating', label: 'Dining Tables & Seating' },
  { id: 'culinary', label: 'Food & Signature Dishes' },
  { id: 'atmosphere', label: 'Atmosphere & Hospitality' },
  { id: 'celebrations', label: 'Events & Celebrations' },
  { id: 'exterior', label: 'Exterior & Brand' },
] as const;

function toGalleryPhotoItem(asset: CuratedMediaAsset): GalleryPhotoItem {
  return {
    id: asset.id,
    category: asset.category,
    categoryLabel: asset.categoryLabel,
    title: asset.title,
    caption: asset.caption,
    imageSrc: asset.src,
    imageAlt: asset.alt,
    aspectRatio: asset.aspectRatio,
  };
}

export const OFFICIAL_GALLERY_PHOTOS: readonly GalleryPhotoItem[] =
  GALLERY_MEDIA_COLLECTION.map(toGalleryPhotoItem);
