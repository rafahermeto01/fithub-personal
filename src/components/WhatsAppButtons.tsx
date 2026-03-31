import { MessageCircle, AlertTriangle, DollarSign } from "lucide-react";

interface Props {
  student: {
    id: string;
    full_name: string | null;
    whatsapp?: string | null;
    last_workout_at: string | null;
  };
  trainerName: string;
  hasPendingPayment?: boolean;
  pendingAmount?: number;
}

function openWhatsApp(phone: string, message: string) {
  // Formatar número: remover tudo que não é dígito, adicionar 55 se não tiver
  let formatted = phone.replace(/\D/g, "");
  if (formatted.length <= 11) formatted = "55" + formatted;
  const url = `https://wa.me/${formatted}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank");
}

export default function WhatsAppButtons({ student, trainerName, hasPendingPayment, pendingAmount }: Props) {
  if (!student.whatsapp) return null;

  const firstName = student.full_name?.split(" ")[0] || "Aluno";
  
  // Verificar se está inativo há 5+ dias
  const fiveDaysAgo = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000);
  const isInactive = !student.last_workout_at || new Date(student.last_workout_at) < fiveDaysAgo;

  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {/* Botão WhatsApp geral */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          openWhatsApp(
            student.whatsapp!,
            `Oi ${firstName}! Aqui é ${trainerName}, seu personal trainer. Tudo bem? 💪`
          );
        }}
        title="Enviar mensagem"
        className="p-1.5 rounded-lg bg-[#25D366]/10 text-[#25D366] hover:bg-[#25D366]/20 transition-colors"
      >
        <MessageCircle className="w-4 h-4" />
      </button>

      {/* Botão lembrete de treino (se inativo 5+ dias) */}
      {isInactive && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            openWhatsApp(
              student.whatsapp!,
              `Oi ${firstName}! Senti sua falta nos treinos 😢 Faz alguns dias que você não aparece. Bora retomar? Seu corpo e sua saúde agradecem! Se precisar de algo, estou aqui. 💪\n\n— ${trainerName}, seu personal`
            );
          }}
          title="Lembrete de treino"
          className="p-1.5 rounded-lg bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20 transition-colors"
        >
          <AlertTriangle className="w-4 h-4" />
        </button>
      )}

      {/* Botão cobrança de pagamento */}
      {hasPendingPayment && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            openWhatsApp(
              student.whatsapp!,
              `Oi ${firstName}! Tudo bem? Passando para lembrar que existe um pagamento pendente${pendingAmount ? ` no valor de R$${pendingAmount.toFixed(2)}` : ""}. Quando puder, dá uma olhadinha por favor! 😊\n\nQualquer dúvida estou à disposição.\n\n— ${trainerName}`
            );
          }}
          title="Cobrar pagamento"
          className="p-1.5 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors"
        >
          <DollarSign className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
