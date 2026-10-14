import { useEffect } from "react";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { MarqueeBanner } from "@/components/landing/MarqueeBanner";
import { PainVsSolutionSection } from "@/components/landing/PainVsSolutionSection";
import { BentoGridSection } from "@/components/landing/BentoGridSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { StudentAppSection } from "@/components/landing/StudentAppSection";
import { PricingSection } from "@/components/landing/PricingSection";
import { TestimonialsSection } from "@/components/landing/TestimonialsSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { FinalCtaSection } from "@/components/landing/FinalCtaSection";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { FloatingMobileCta } from "@/components/landing/FloatingMobileCta";
import { trackConversionEvent, getSavedUtmParams } from "@/components/landing/utils";

export default function LandingPage() {
  useEffect(() => {
    // 1. Dynamic SEO & Meta Tags
    document.title = "FitHub | App para Personal Trainer";

    const updateOrCreateMeta = (name: string, content: string, isProperty = false) => {
      const selector = isProperty ? `meta[property="${name}"]` : `meta[name="${name}"]`;
      let meta = document.querySelector(selector) as HTMLMetaElement | null;
      if (!meta) {
        meta = document.createElement("meta");
        if (isProperty) {
          meta.setAttribute("property", name);
        } else {
          meta.setAttribute("name", name);
        }
        document.head.appendChild(meta);
      }
      meta.content = content;
    };

    updateOrCreateMeta(
      "description",
      "Gerencie alunos, monte fichas com vídeo, acompanhe frequência e acabe com o PDF. Crie sua conta grátis no FitHub ou aproveite o plano Pro promocional."
    );
    updateOrCreateMeta("og:title", "FitHub | App para Personal Trainer", true);
    updateOrCreateMeta(
      "og:description",
      "Seus alunos, treinos e resultados em um só app. Comece no plano Grátis sem cartão de crédito.",
      true
    );
    updateOrCreateMeta("og:type", "website", true);
    updateOrCreateMeta("og:url", window.location.href, true);

    // 2. Capture and persist UTMs
    getSavedUtmParams();

    // 3. Track PageView conversion event
    trackConversionEvent("PageView");

    // 4. Track ViewContent when pricing section scrolls into view
    const pricingElem = document.getElementById("precos");
    if (pricingElem && "IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              trackConversionEvent("ViewContent", { section: "pricing" });
              observer.disconnect();
            }
          });
        },
        { threshold: 0.25 }
      );
      observer.observe(pricingElem);
      return () => observer.disconnect();
    }
  }, []);

  return (
    <div className="fithub-landing min-h-screen bg-[#0F0F0F] text-white selection:bg-[#AAFF00] selection:text-black overflow-x-hidden relative font-sans">
      
      {/* Background noise/grain texture */}
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.02] z-50 mix-blend-screen"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* 1. Navbar */}
      <LandingNavbar />

      {/* Main Content Sections */}
      <main className="relative z-10">
        {/* 2. Hero */}
        <HeroSection />

        {/* 3. Marquee Banner */}
        <MarqueeBanner />

        {/* 4. Dor vs Solução */}
        <PainVsSolutionSection />

        {/* 5. Funcionalidades (Bento Grid) */}
        <BentoGridSection />

        {/* 6. Como Funciona */}
        <HowItWorksSection />

        {/* 7. App do Aluno */}
        <StudentAppSection />

        {/* 8. Preços */}
        <PricingSection />

        {/* 9. Depoimentos */}
        <TestimonialsSection />

        {/* 10. FAQ */}
        <FaqSection />

        {/* 11. CTA Final */}
        <FinalCtaSection />
      </main>

      {/* 12. Footer */}
      <LandingFooter />

      {/* Sticky Mobile Floating CTA */}
      <FloatingMobileCta />

      {/* Scoped CSS overrides for Landing Page */}
      <style>{`
        .fithub-landing {
          --color-bg: #0F0F0F;
          --color-card: #1A1A1A;
          --color-accent: #AAFF00;
          font-family: var(--font-body, 'Inter', sans-serif);
        }
        .fithub-landing h1, 
        .fithub-landing h2, 
        .fithub-landing h3, 
        .fithub-landing h4 {
          font-family: var(--font-display, 'Space Grotesk', sans-serif);
        }
        .fithub-landing button,
        .fithub-landing a,
        .fithub-landing [role="button"] {
          cursor: pointer;
        }
        .fithub-landing a:focus-visible,
        .fithub-landing button:focus-visible {
          outline: 2px solid #AAFF00;
          outline-offset: 2px;
        }
        @media (prefers-reduced-motion: reduce) {
          .fithub-landing * {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>
    </div>
  );
}
