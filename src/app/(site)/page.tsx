import { Hero } from "@/components/home/hero";
import { FeaturedListings, HowItWorks, PopularCategories, SellCta, Testimonials, WhyChoose } from "@/components/home/sections";

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedListings />
      <HowItWorks />
      <PopularCategories />
      <WhyChoose />
      <Testimonials />
      <SellCta />
    </>
  );
}
