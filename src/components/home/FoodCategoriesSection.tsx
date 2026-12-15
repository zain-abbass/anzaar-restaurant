import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import {
  Container,
  Eyebrow,
  Heading,
  RestaurantImage,
  Section,
  Surface,
  Text,
} from '@/src/components/ui';
import { useSiteContent } from '@/src/context/SiteContentContext';
import { HOMEPAGE_CATEGORIES } from '@/src/data/homepage';

/**
 * Curated featured categories preview synced with live Admin category count & records.
 */
export function FoodCategoriesSection() {
  const { categories } = useSiteContent();
  const categoryById = new Map(categories.map((c) => [c.id, c]));

  return (
    <Section id="categories" tone="canvas" spacing="xl">
      <Container width="wide">
        <div className="space-y-12">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl space-y-3">
              <Eyebrow>CURATED KITCHENS</Eyebrow>
              <Heading as="h2" size="display-lg">
                From Open Flame to{' '}
                <span className="text-[#D4AF37]">Continental Plates</span>
              </Heading>
            </div>
            <Text variant="muted" className="max-w-md">
              Explore signature kitchens drawn from Anzaar Restaurant&apos;s{' '}
              {categories.length}-category menu — prepared fresh for dine-in
              and takeaway.
            </Text>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {HOMEPAGE_CATEGORIES.map((category, index) => {
              const live = categoryById.get(category.menuCategorySlug);
              const displayName = live?.name ?? category.name;
              const displayImage = live?.coverImageSrc || category.imageSrc;
              const displayDescription = live?.subtitle || category.description;

              return (
                <motion.div
                  key={category.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.5,
                    delay: index * 0.06,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <Surface
                    tone="card"
                    padding="none"
                    className="group flex h-full flex-col overflow-hidden border-[#34312A] hover:border-[#D4AF37]/65"
                  >
                    <div className="p-3 pb-0">
                      <RestaurantImage
                        src={displayImage}
                        alt={category.imageAlt}
                        aspectRatio={category.aspectRatio}
                        scrim="none"
                        className="gap-0"
                      />
                    </div>

                    <div className="flex flex-1 flex-col justify-between gap-5 p-6">
                      <div className="space-y-2">
                        <span className="font-sans text-xs font-medium tracking-[0.08em] text-[#D4AF37]">
                          {category.itemRangeLabel}
                        </span>
                        <h3 className="font-serif text-2xl font-medium text-[#FFFFFF] transition-editorial group-hover:text-[#F1CC69]">
                          {displayName}
                        </h3>
                        <Text variant="muted">{displayDescription}</Text>
                      </div>

                      <Link
                        to={`/menu?category=${category.menuCategorySlug}`}
                        className="inline-flex min-h-[40px] items-center justify-between border-t border-[#34312A] pt-4 font-sans text-sm font-medium text-[#FFFFFF] transition-editorial hover:text-[#D4AF37]"
                      >
                        <span>Explore Category</span>
                        <ArrowRight
                          className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  </Surface>
                </motion.div>
              );
            })}
          </div>
        </div>
      </Container>
    </Section>
  );
}
