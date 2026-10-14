import { useEffect, useState } from "react";

// Helper to extract UTMs and query params
export function getSavedUtmParams(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const searchParams = new URLSearchParams(window.location.search);
    const params: Record<string, string> = {};
    const utmKeys = [
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_term",
      "utm_content",
      "ref",
      "src"
    ];

    utmKeys.forEach((key) => {
      const val = searchParams.get(key);
      if (val) {
        params[key] = val;
        sessionStorage.setItem(`fithub_${key}`, val);
      } else {
        const stored = sessionStorage.getItem(`fithub_${key}`);
        if (stored) params[key] = stored;
      }
    });

    return params;
  } catch {
    return {};
  }
}

// Build Auth URL with plan and preserved UTMs
export function buildAuthUrl(plan: "free" | "pro"): string {
  const params = new URLSearchParams();
  params.set("mode", "signup");
  params.set("plan", plan);

  const utms = getSavedUtmParams();
  Object.entries(utms).forEach(([key, val]) => {
    params.set(key, val);
  });

  return `/auth?${params.toString()}`;
}

// Analytics and Conversion Event Tracking
export function trackConversionEvent(
  eventName: "PageView" | "CtaClick" | "ViewContent" | "SelectPlan",
  payload?: Record<string, any>
) {
  if (typeof window === "undefined") return;

  // Console debug log for verification
  if (process.env.NODE_ENV !== "production") {
    console.log(`[FitHub Analytics] ${eventName}:`, payload);
  }

  /* 
   * ==========================================
   * META PIXEL (Facebook Ads) Integration
   * ==========================================
   * if (typeof (window as any).fbq === 'function') {
   *   if (eventName === 'PageView') {
   *     (window as any).fbq('track', 'PageView');
   *   } else if (eventName === 'CtaClick' || eventName === 'SelectPlan') {
   *     (window as any).fbq('track', 'InitiateCheckout', {
   *       content_name: payload?.plan === 'pro' ? 'Plano Pro' : 'Plano Grátis',
   *       value: payload?.plan === 'pro' ? 40.00 : 0.00,
   *       currency: 'BRL',
   *       ...payload
   *     });
   *   } else if (eventName === 'ViewContent') {
   *     (window as any).fbq('track', 'ViewContent', {
   *       content_name: 'Seção de Preços',
   *       ...payload
   *     });
   *   }
   * }
   */

  /* 
   * ==========================================
   * GOOGLE ANALYTICS 4 (GA4) Integration
   * ==========================================
   * if (typeof (window as any).gtag === 'function') {
   *   if (eventName === 'PageView') {
   *     (window as any).gtag('event', 'page_view', {
   *       page_title: 'FitHub - App para Personal Trainer',
   *       page_location: window.location.href,
   *     });
   *   } else if (eventName === 'CtaClick' || eventName === 'SelectPlan') {
   *     (window as any).gtag('event', 'select_promotion', {
   *       promotion_name: payload?.plan === 'pro' ? 'Plano Pro R$40' : 'Plano Grátis R$0',
   *       items: [{
   *         item_id: payload?.plan || 'unknown',
   *         item_name: payload?.plan === 'pro' ? 'FitHub Pro' : 'FitHub Free',
   *         price: payload?.plan === 'pro' ? 40.00 : 0.00,
   *       }]
   *     });
   *   } else if (eventName === 'ViewContent') {
   *     (window as any).gtag('event', 'view_item_list', {
   *       item_list_name: 'Planos FitHub',
   *     });
   *   }
   * }
   */
}

// Hook for scroll position (used for sticky mobile CTA and header states)
export function useScrollPosition() {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return scrollY;
}
