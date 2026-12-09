import { HeroSection } from '@/components/site/hero-section';
import { CapabilitiesSection } from '@/components/site/capabilities-section';
import { WorkflowSection } from '@/components/site/workflow-section';
import { IntelligenceSection } from '@/components/site/intelligence-section';
import { DownloadSection } from '@/components/site/download-section';
import { FAQ } from '@/components/site/faq';
import { FAQStructuredData } from '@/components/seo/structured-data';

export default function Home() {
  return (
    <>
      <main id="main-content">
        <HeroSection />
        <CapabilitiesSection />
        <WorkflowSection />
        <IntelligenceSection />
        <FAQ />
        <DownloadSection />
      </main>
      <FAQStructuredData />
    </>
  );
}
