import ContentSection from "@/components/content-4";
import FAQsTwo from "@/components/faqs-2";
import Features from "@/components/features-4";
import FooterSection from "@/components/footer";
import HeroSection from "@/components/hero-section";
import IntegrationsSection from "@/components/integrations-8";
import Navigation from "./components/ui/Navigation";
import JsonLd from "@/components/marketing/JsonLd";
import { organizationLd, softwareApplicationLd, websiteLd } from "@/lib/site/structured-data";

export default function Home() {
  return (
    <main>
      <Navigation />
      <HeroSection />
      <ContentSection />
      <Features />
      <IntegrationsSection />
      <FAQsTwo />
      <FooterSection />
      <JsonLd data={organizationLd()} />
      <JsonLd data={websiteLd()} />
      <JsonLd data={softwareApplicationLd()} />
    </main>
  );
}
