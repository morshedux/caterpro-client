import Hero from "@/components/home/Hero";
import { Categories, FeaturedPackages, HowItWorks, PartnerCTA, StatsStrip, Testimonials, WhyChoose } from "@/components/home/Sections";

export default function HomePage() {
  return (
    <>
      <Hero />
      <StatsStrip />
      <FeaturedPackages />
      <HowItWorks />
      <Categories />
      <WhyChoose />
      <Testimonials />
      <PartnerCTA />
    </>
  );
}
