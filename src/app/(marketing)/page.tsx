import { HeroSection } from "@/components/landing/hero-section";
import { FeaturesSection } from "@/components/landing/features-section";
import { DemoSection } from "@/components/landing/demo-section";
import { TechStackSection } from "@/components/landing/tech-stack-section";
import { Footer } from "@/components/landing/footer";

export default function LandingPage() {
  return (
    <>
      <HeroSection />
      <FeaturesSection />
      <DemoSection />
      <TechStackSection />
      <Footer />
    </>
  );
}
