import PageWrapper from '../components/layout/PageWrapper';
import HeroSection from '../sections/home/HeroSection';
import AISection from '../sections/home/AISection';
import FeaturesSection from '../sections/home/FeaturesSection';
import PortfolioPreviewSection from '../sections/home/PortfolioPreviewSection';
import CTASection from '../sections/home/CTASection';

export default function HomePage() {
  return (
    <PageWrapper>
      <HeroSection />
      <AISection />
      <FeaturesSection />
      <PortfolioPreviewSection />
      <CTASection />
    </PageWrapper>
  );
}
