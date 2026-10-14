import { Instagram, Mail } from "lucide-react";
import logo from "@/assets/logo.png";

export function LandingFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#0A0A0A] border-t border-white/10 py-12 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-white/5">
          
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-3">
            <img
              src={logo}
              alt="FitHub"
              className="w-8 h-8 rounded-lg object-cover border border-white/10"
              width={32}
              height={32}
            />
            <span className="text-lg font-bold font-display tracking-tight text-white">
              FitHub
            </span>
            <span className="text-xs text-zinc-500">
              O app definitivo para Personal Trainers
            </span>
          </div>

          {/* Nav & Policy Links */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs sm:text-sm text-zinc-400">
            <a
              href="#termos"
              onClick={(e) => {
                e.preventDefault();
                alert("Termos de Uso: O FitHub garante total segurança e privacidade aos seus dados e de seus alunos.");
              }}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Termos de Uso
            </a>
            <a
              href="#privacidade"
              onClick={(e) => {
                e.preventDefault();
                alert("Política de Privacidade: Seus dados cadastrais e fichas estão protegidos em conformidade com a LGPD.");
              }}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Privacidade
            </a>
            <a
              href="mailto:contato@fithub.app"
              className="hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Contato</span>
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#AAFF00] transition-colors flex items-center gap-1.5 cursor-pointer"
              aria-label="Instagram do FitHub"
            >
              <Instagram className="w-4 h-4" />
              <span>Instagram</span>
            </a>
          </div>

        </div>

        {/* Copyright notice */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-600 gap-4">
          <p>© {currentYear} FitHub. Todos os direitos reservados.</p>
          <p>Desenvolvido para Personal Trainers que valorizam excelência.</p>
        </div>
      </div>
    </footer>
  );
}
