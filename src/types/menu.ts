import type { IsoTimestamp } from './common';

export type SpiceLevel = 'mild' | 'medium' | 'traditional' | 'fiery';

export type DietaryTag =
  | 'halal'
  | 'signature'
  | 'vegetarian'
  | 'chef-special'
  | 'gluten-free';

export interface PortionOption {
  readonly id: string;
  readonly label: string;
  readonly pricePkr: number;
}

export interface MenuCategory {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly description: string | null;
  readonly displayOrder: number;
  readonly isActive: boolean;
}

export interface MenuItem {
  readonly id: string;
  readonly categoryId: string;
  readonly slug: string;
  readonly name: string;
  readonly description: string;
  readonly pricePkr: number;
  readonly portions?: readonly PortionOption[];
  readonly spiceLevel: SpiceLevel | null;
  readonly dietaryTags: readonly DietaryTag[];
  readonly imageUrl: string | null;
  readonly isFeatured: boolean;
  readonly isAvailable: boolean;
  readonly displayOrder: number;
  readonly createdAt: IsoTimestamp;
  readonly updatedAt: IsoTimestamp;
}
