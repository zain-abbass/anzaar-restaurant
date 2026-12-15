import { Check, Plus } from 'lucide-react';
import { Button, RestaurantImage, Surface, Text } from '@/src/components/ui';
import type { HomepageFeaturedDish } from '@/src/data/homepage';
import { formatCurrencyPkr } from '@/src/lib/utils';

import type { ImageAspectRatio } from '@/src/components/ui/RestaurantImage';

export interface ProductCardProps {
  readonly dish: HomepageFeaturedDish;
  readonly quantityInTray?: number;
  readonly aspectRatio?: Exclude<ImageAspectRatio, 'auto'>;
  readonly onAddToTray: (
    dish: HomepageFeaturedDish,
    sourceEl?: HTMLElement | null
  ) => void;
}

/**
 * Reusable luxury culinary product card for the Homepage and Menu page.
 */
export function ProductCard({
  dish,
  quantityInTray = 0,
  aspectRatio = '4:5',
  onAddToTray,
}: ProductCardProps) {
  return (
    <Surface
      tone="card"
      padding="none"
      className="group flex h-full flex-col overflow-hidden border-[#34312A] hover:border-[#D4AF37]/65"
    >
      <div className="p-3 pb-0">
        <RestaurantImage
          src={dish.imageSrc}
          alt={dish.imageAlt}
          aspectRatio={aspectRatio}
          scrim="none"
          className="gap-0"
        />
      </div>

      <div className="flex flex-1 flex-col justify-between gap-5 p-6">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="font-sans font-medium tracking-[0.08em] text-[#D4AF37]">
              {dish.categoryLabel}
              {dish.featuredLabel ? ` · ${dish.featuredLabel}` : ''}
            </span>
            <span className="font-sans text-[#A39D93] tabular-figures shrink-0">
              #{dish.menuNumber}
            </span>
          </div>

          <h3 className="font-serif text-2xl font-semibold leading-snug text-[#FFFFFF] transition-editorial group-hover:text-[#F1CC69]">
            {dish.name}
          </h3>

          <Text variant="muted" className="line-clamp-2">
            {dish.description}
          </Text>
        </div>

        <div className="space-y-4 border-t border-[#34312A] pt-4">
          <div className="flex items-baseline justify-between gap-3">
            <span className="font-serif text-2xl font-bold text-[#D4AF37] tabular-figures">
              {formatCurrencyPkr(dish.pricePkr)}
            </span>
            {dish.portionNote && (
              <span className="font-sans text-xs text-[#A39D93] text-right tabular-figures">
                {dish.portionNote}
              </span>
            )}
          </div>

          <Button
            variant={quantityInTray > 0 ? 'secondary' : 'primary'}
            size="sm"
            className="w-full"
            leftIcon={
              quantityInTray > 0 ? (
                <Check className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Plus className="h-4 w-4" aria-hidden="true" />
              )
            }
            onClick={(e) => onAddToTray(dish, e.currentTarget)}
          >
            {quantityInTray > 0
              ? `Added (${quantityInTray}) · Add Another`
              : 'Add to Cart'}
          </Button>
        </div>
      </div>
    </Surface>
  );
}
