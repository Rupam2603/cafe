import { AuraHeader } from '@/components/aura/aura-header';
import { BrewingHero } from '@/components/home/brewing-hero';
import { SignatureBrews } from '@/components/home/signature-brews';
import { VisitSpace } from '@/components/home/visit-space';
import { AuraFooter } from '@/components/aura/aura-footer';

/**
 * Home page — "Aura Cafe — Brewing Moments"
 * Light, warm design system (paper white / creamy latte / roasted espresso / sage)
 * with a 3D bean/steam hero background. Uses the shared light chrome.
 */
export default function HomePage() {
  return (
    <div className="aura-home min-h-screen bg-[#fcf9f4] text-[#1c1c19]">
      <AuraHeader />
      <BrewingHero />
      <SignatureBrews />
      <VisitSpace />
      <AuraFooter />
    </div>
  );
}
