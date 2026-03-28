import React, { useState, useEffect } from "react";
import { X, Smartphone } from "lucide-react";
import { Button } from "./ui/button";
import { motion, AnimatePresence } from "framer-motion";

export default function InstallBanner() {
  const [isVisible, setIsVisible] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [platform, setPlatform] = useState<"ios" | "android" | "other">("other");

  useEffect(() => {
    // Check if dismissed
    const isDismissed = localStorage.getItem("pwa-banner-dismissed");
    if (isDismissed) return;

    // Check if already in standalone mode
    const isStandalone = window.matchMedia("(display-mode: standalone)").matches || 
                        (window.navigator as any).standalone || 
                        document.referrer.includes("android-app://");
    
    if (isStandalone) return;

    // Detect platform
    const userAgent = window.navigator.userAgent.toLowerCase();
    if (/iphone|ipad|ipod/.test(userAgent)) {
      setPlatform("ios");
      setIsVisible(true);
    } else if (/android/.test(userAgent)) {
      setPlatform("android");
      // Android uses beforeinstallprompt
    }

    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setPlatform("android");
      setIsVisible(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === "accepted") {
      setIsVisible(false);
    }
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setIsVisible(false);
    localStorage.setItem("pwa-banner-dismissed", "true");
  };

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -100, opacity: 0 }}
        className="fixed top-0 left-0 right-0 z-[100] p-4 bg-card border-b border-border shadow-lg"
      >
        <div className="flex items-center justify-between max-w-7xl mx-auto gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-primary/20 p-2 rounded-lg text-primary">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">
                Instale o FitHub na sua tela inicial para acesso rápido
              </p>
              {platform === "ios" && (
                <p className="text-xs text-muted-foreground">
                  Toque em Compartilhar → Adicionar à Tela de Início
                </p>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {platform === "android" && (
              <Button 
                onClick={handleInstall}
                variant="default"
                size="sm"
                className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold"
              >
                Instalar
              </Button>
            )}
            <button 
              onClick={handleDismiss}
              className="p-1 hover:bg-secondary rounded-md text-muted-foreground transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
