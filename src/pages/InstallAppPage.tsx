import AppLayout from "@/components/AppLayout";
import PageTransition from "@/components/PageTransition";
import { motion } from "framer-motion";
import { Smartphone, Apple, MonitorSmartphone } from "lucide-react";

const iosSteps = [
  "Abra o site no navegador Safari",
  "Toque no ícone de compartilhar (quadrado com seta para cima) na barra inferior",
  "Role as opções e toque em \"Adicionar à Tela de Início\"",
  "Dê um nome ao atalho (ex: FitHub) e toque em \"Adicionar\"",
  "O app aparecerá na sua tela inicial como um ícone normal!",
];

const androidSteps = [
  "Abra o site no navegador Google Chrome",
  "Toque nos três pontos (⋮) no canto superior direito",
  "Toque em \"Adicionar à tela inicial\" ou \"Instalar app\"",
  "Confirme tocando em \"Adicionar\" ou \"Instalar\"",
  "O app aparecerá na sua tela inicial como um ícone normal!",
];

export default function InstallAppPage() {
  return (
    <AppLayout>
      <PageTransition>
        <div className="w-full max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex items-center gap-3 mb-2">
              <MonitorSmartphone className="w-7 h-7 text-primary" />
              <h1 className="text-2xl lg:text-3xl font-display font-bold text-foreground">
                Baixar APP
              </h1>
            </div>
            <p className="text-muted-foreground text-sm mt-1">
              Instale o FitHub na tela inicial do seu celular para acesso rápido, como um app nativo.
            </p>
          </motion.div>

          <div className="space-y-6">
            {/* iOS */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-card border border-border rounded-xl p-5"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                  <Apple className="w-5 h-5 text-foreground" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-foreground">iPhone (iOS)</h2>
                  <p className="text-xs text-muted-foreground">Safari é obrigatório</p>
                </div>
              </div>

              <ol className="space-y-3">
                {iosSteps.map((step, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center mt-0.5">
                      {i + 1}
                    </span>
                    <span className="text-sm text-foreground leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </motion.div>

            {/* Android */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-card border border-border rounded-xl p-5"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                  <Smartphone className="w-5 h-5 text-foreground" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-foreground">Android</h2>
                  <p className="text-xs text-muted-foreground">Chrome recomendado</p>
                </div>
              </div>

              <ol className="space-y-3">
                {androidSteps.map((step, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center mt-0.5">
                      {i + 1}
                    </span>
                    <span className="text-sm text-foreground leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </motion.div>

            {/* Tip */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-primary/5 border border-primary/20 rounded-xl p-4 text-center"
            >
              <p className="text-sm text-foreground font-medium">
                💡 Após instalar, o FitHub abrirá em tela cheia, igual a um app da loja!
              </p>
            </motion.div>
          </div>
        </div>
      </PageTransition>
    </AppLayout>
  );
}
