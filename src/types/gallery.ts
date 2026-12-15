import type { IsoTimestamp } from './common';

export type GalleryCategory = 'interior' | 'culinary' | 'private-events' | 'craft';

export interface GalleryItem {
  readonly id: string;
  readonly title: string;
  readonly caption: string | null;
  readonly category: GalleryCategory;
  readonly imageUrl: string;
  readonly aspectRatio: '16:9' | '4:3' | '3:4' | '1:1';
  readonly displayOrder: number;
  readonly isPublished: boolean;
  readonly createdAt: IsoTimestamp;
}
