import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import logo from "@/assets/logo.png";
import { buildAuthUrl, trackConversionEvent } from "./utils";
import { ArrowRight, Menu, X } from "lucide-react";

export function LandingNavbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleCtaClick = () => {
    trackConversionEvent("CtaClick", { location: "navbar", plan: "free" });
  };

  const navLinks = [
    { label: "Funcionalidades", href: "#funcionalidades" },
    { label: "Como Funciona", href: "#como-funciona" },
    { label: "App do Aluno", href: "#app-aluno" },
    { label: "Preços", href: "#precos" },
    { label: "FAQ", href: "#faq" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-[#0F0F0F]/90 backdrop-blur-md border-b border-white/10 shadow-lg shadow-black/40 py-3"
          : "bg-transparent py-4 md:py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Brand Logo */}
        <a
          href="#top"
          className="flex items-center gap-2.5 group cursor-pointer focus-visible:ring-2 focus-visible:ring-[#AAFF00] focus-visible:outline-none rounded-lg p-1"
        >
          <img
            src={logo}
            alt="FitHub"
            className="w-9 h-9 rounded-lg object-cover border border-white/10 shadow-sm"
            width={36}
            height={36}
          />
          <div className="flex items-center">
            <span className="text-xl font-bold font-display tracking-tight text-white group-hover:text-[#AAFF00] transition-colors">
              FitHub
            </span>
            <span className="ml-1 text-[10px] font-bold tracking-wider uppercase px-1.5 py-0.5 rounded bg-[#AAFF00]/10 text-[#AAFF00] border border-[#AAFF00]/20">
              Personal
            </span>
          </div>
        </a>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-zinc-300 hover:text-[#AAFF00] transition-colors duration-200 cursor-pointer focus-visible:ring-2 focus-visible:ring-[#AAFF00] focus-visible:outline-none rounded px-1 py-0.5"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* CTA Button */}
        <div className="flex items-center gap-3">
          <Link
            to={buildAuthUrl("free")}
            onClick={handleCtaClick}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 sm:px-5 sm:py-2.5 text-xs sm:text-sm font-bold text-black bg-[#AAFF00] hover:bg-[#b8ff1a] rounded-lg transition-all duration-200 hover:shadow-[0_0_20px_rgba(170,255,0,0.35)] active:scale-95 cursor-pointer focus-visible:ring-2 focus-visible:ring-[#AAFF00] focus-visible:outline-none"
          >
            <span>Começar grátis</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          {/* Mobile menu toggle (secondary access) */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-zinc-400 hover:text-white md:hidden cursor-pointer focus-visible:ring-2 focus-visible:ring-[#AAFF00] focus-visible:outline-none rounded-lg"
            aria-label="Abrir menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#141414] border-b border-white/10 px-4 py-5 space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-base font-medium text-zinc-200 hover:text-[#AAFF00] transition-colors cursor-pointer"
            >
              {link.label}
            </a>
          ))}
          <div className="pt-2">
            <Link
              to={buildAuthUrl("free")}
              onClick={() => {
                setMobileMenuOpen(false);
                handleCtaClick();
              }}
              className="w-full flex items-center justify-center gap-2 py-3 text-sm font-bold text-black bg-[#AAFF00] rounded-lg cursor-pointer"
            >
              Criar conta de personal
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
