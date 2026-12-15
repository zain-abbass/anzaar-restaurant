import {
  ExperienceSection,
  FeaturedDishesSection,
  FoodCategoriesSection,
  HeroSection,
  HomepageReservationsSection,
  IntroductionSection,
  LocationSection,
} from '@/src/components/home';

/**
 * Customer-facing Homepage for Anzaar Restaurant, Daska.
 * Strictly renders curated preview sections linking into the 5 dedicated sub-pages.
 */
export function HomePage() {
  return (
    <>
      <HeroSection />
      <IntroductionSection />
      <FoodCategoriesSection />
      <FeaturedDishesSection />
      <HomepageReservationsSection />
      <ExperienceSection />
      <LocationSection />
    </>
  );
}
