import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import {
  Container,
  Eyebrow,
  Heading,
  Reveal,
  Section,
  Text,
} from '@/src/components/ui';
import { ProductCard } from '@/src/components/menu/ProductCard';
import { useOrderTray } from '@/src/context/OrderTrayContext';
import { useSiteContent } from '@/src/context/SiteContentContext';

/**
 * Curated 4-dish homepage highlight preview synced live with Supabase Admin edits.
 */
export function FeaturedDishesSection() {
  const { quantitiesById, addToTray } = useOrderTray();
  const { featuredDishes, menuItems, settings } = useSiteContent();

  return (
    <Section id="featured-dishes" tone="secondary" spacing="xl" bordered>
      <Container width="wide">
        <div className="space-y-10">
          <Reveal>
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl space-y-3">
                <Eyebrow>SIGNATURE SELECTIONS</Eyebrow>
                <Heading as="h2" size="display-lg">
                  Featured From Our Kitchen
                </Heading>
                <Text variant="muted">{settings.pricingPolicyNote}</Text>
              </div>

              <Link
                to="/menu"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[4px] border border-[#D4AF37]/45 bg-transparent px-6 py-2.5 font-sans text-sm font-semibold tracking-[0.02em] text-[#FFFFFF] transition-editorial hover:-translate-y-0.5 hover:border-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] whitespace-nowrap shrink-0 self-start lg:self-auto"
              >
                <span>View Full Menu ({menuItems.length} Dishes)</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {featuredDishes.map((dish, index) => (
              <Reveal key={dish.id} delay={index * 0.06}>
                <ProductCard
                  dish={dish}
                  quantityInTray={quantitiesById[dish.id] ?? 0}
                  onAddToTray={addToTray}
                />
              </Reveal>
            ))}
          </div>
        </div>
      </Container>
    </Section>
  );
}
