import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
}

const TRANSLATIONS: Record<string, string> = {
  // ============================================================
  // ALONGAMENTOS (STRETCHES)
  // ============================================================
  "abdominals stretch variation four": "Alongamento de Abdômen – Variação 4",
  "abdominals stretch variation one": "Alongamento de Abdômen – Variação 1",
  "abdominals stretch variation three": "Alongamento de Abdômen – Variação 3",
  "abdominals stretch variation two": "Alongamento de Abdômen – Variação 2",
  "biceps stretch variation five": "Alongamento de Bíceps – Variação 5",
  "biceps stretch variation four": "Alongamento de Bíceps – Variação 4",
  "biceps stretch variation one": "Alongamento de Bíceps – Variação 1",
  "biceps stretch variation three": "Alongamento de Bíceps – Variação 3",
  "biceps stretch variation two": "Alongamento de Bíceps – Variação 2",
  "calves stretch variation one": "Alongamento de Panturrilha – Variação 1",
  "calves stretch variation three": "Alongamento de Panturrilha – Variação 3",
  "calves stretch variation two": "Alongamento de Panturrilha – Variação 2",
  "forearms stretch variation four": "Alongamento de Antebraço – Variação 4",
  "forearms stretch variation one": "Alongamento de Antebraço – Variação 1",
  "forearms stretch variation three": "Alongamento de Antebraço – Variação 3",
  "forearms stretch variation two": "Alongamento de Antebraço – Variação 2",
  "glutes stretch variation one": "Alongamento de Glúteos – Variação 1",
  "glutes stretch variation three": "Alongamento de Glúteos – Variação 3",
  "glutes stretch variation two": "Alongamento de Glúteos – Variação 2",
  "hamstrings stretch variation four": "Alongamento de Posterior de Coxa – Variação 4",
  "hamstrings stretch variation one": "Alongamento de Posterior de Coxa – Variação 1",
  "hamstrings stretch variation three": "Alongamento de Posterior de Coxa – Variação 3",
  "hamstrings stretch variation two": "Alongamento de Posterior de Coxa – Variação 2",
  "lats stretch variation one": "Alongamento de Dorsal – Variação 1",
  "lats stretch variation three": "Alongamento de Dorsal – Variação 3",
  "lats stretch variation two": "Alongamento de Dorsal – Variação 2",
  "lower back stretch variation four": "Alongamento de Lombar – Variação 4",
  "lower back stretch variation one": "Alongamento de Lombar – Variação 1",
  "lower back stretch variation three": "Alongamento de Lombar – Variação 3",
  "lower back stretch variation two": "Alongamento de Lombar – Variação 2",
  "quads stretch variation four": "Alongamento de Quadríceps – Variação 4",
  "quads stretch variation one": "Alongamento de Quadríceps – Variação 1",
  "quads stretch variation three": "Alongamento de Quadríceps – Variação 3",
  "quads stretch variation two": "Alongamento de Quadríceps – Variação 2",
  "shoulders stretch variation four": "Alongamento de Ombros – Variação 4",
  "shoulders stretch variation one": "Alongamento de Ombros – Variação 1",
  "shoulders stretch variation three": "Alongamento de Ombros – Variação 3",
  "shoulders stretch variation two": "Alongamento de Ombros – Variação 2",
  "traps mid back stretch variation one": "Alongamento de Trapézio e Meio das Costas – Variação 1",
  "traps mid back stretch variation two": "Alongamento de Trapézio e Meio das Costas – Variação 2",
  "traps stretch variation one": "Alongamento de Trapézio – Variação 1",
  "traps stretch variation three": "Alongamento de Trapézio – Variação 3",
  "traps stretch variation two": "Alongamento de Trapézio – Variação 2",

  // ============================================================
  // BAND (ELÁSTICO)
  // ============================================================
  "band chest fly": "Crucifixo com Elástico",
  "band curl": "Rosca Direta com Elástico",
  "band high curl": "Rosca Alta com Elástico",
  "band internally rotated chest fly": "Crucifixo com Rotação Interna com Elástico",
  "band kneeling single arm pulldown": "Puxada Unilateral Ajoelhado com Elástico",
  "band overhead tricep extension": "Tríceps Francês com Elástico",
  "band pull apart": "Pull Apart com Elástico",
  "band pullover": "Pullover com Elástico",
  "band pullthrough": "Pull Through com Elástico",
  "band pushdown": "Tríceps Pushdown com Elástico",
  "band rapunzel pushdown": "Tríceps Rapunzel com Elástico",
  "band row": "Remada com Elástico",
  "band single arm pec fly": "Crucifixo Unilateral com Elástico",
  "band single arm pushdown": "Tríceps Pushdown Unilateral com Elástico",
  "band single arm skullcrusher": "Tríceps Testa Unilateral com Elástico",
  "band skullcrusher": "Tríceps Testa com Elástico",
  "band wood chopper": "Woodchopper com Elástico",

  // ============================================================
  // BARBELL (BARRA)
  // ============================================================
  "barbell calf jump": "Salto de Panturrilha com Barra",
  "barbell high incline bench press": "Supino Inclinado Alto com Barra",
  "barbell hooklying bench press": "Supino Deitado com Pernas Flexionadas com Barra",
  "barbell landmine row": "Remada no Landmine com Barra",
  "barbell landmine side bend": "Flexão Lateral no Landmine com Barra",
  "barbell larsen bench press": "Supino Larsen com Barra (Pernas Elevadas)",
  "barbell laying triceps extensions": "Tríceps Testa Deitado com Barra",
  "barbell long landmine row": "Remada Longa no Landmine com Barra",
  "barbell overhead tricep extension": "Tríceps Francês com Barra",
  "barbell pronated row": "Remada Pronada com Barra",
  "barbell roll outs": "Roda Abdominal com Barra",
  "barbell skullcrusher": "Tríceps Testa com Barra",
  "barbell spoto press": "Supino Spoto com Barra (Pausa Antes do Peito)",
  "barbell supinated row": "Remada Supinada com Barra",
  "barbell z press": "Z Press com Barra (Sentado no Chão)",

  // ============================================================
  // BOSU BALL
  // ============================================================
  "bosu ball curl": "Rosca Direta no Bosu",
  "bosu ball pullover": "Pullover no Bosu",
  "bosu ball row": "Remada no Bosu",
  "bosu ball toe tap": "Toque de Pé no Bosu",
  "bosu ball up and over": "Subida e Descida no Bosu",
  "bosu ball wood chopper": "Woodchopper no Bosu",

  // ============================================================
  // CABLE (CABO)
  // ============================================================
  "cable archer row": "Remada Arqueiro no Cabo",
  "cable bar calve raise": "Panturrilha com Barra no Cabo",
  "cable bar curl": "Rosca Direta com Barra no Cabo",
  "cable bar pushdown": "Tríceps com Barra Reta no Cabo",
  "cable bar reverse grip curl": "Rosca Inversa com Barra no Cabo",
  "cable bench chest fly": "Crucifixo no Cabo Deitado no Banco",
  "cable bench press": "Supino no Cabo",
  "cable bench straight leg kickback": "Coice com Perna Estendida no Banco no Cabo",
  "cable bent over bar pullover": "Pullover Curvado com Barra no Cabo",
  "cable calve raise": "Panturrilha no Cabo",
  "cable cross pushdown": "Tríceps Cruzado no Cabo",
  "cable decline bench chest fly": "Crucifixo Declinado no Cabo",
  "cable decline bench press": "Supino Declinado no Cabo",
  "cable decline single arm bench press": "Supino Declinado Unilateral no Cabo",
  "cable half kneeling high to low wood chopper": "Woodchopper de Cima para Baixo Semi-Ajoelhado no Cabo",
  "cable half kneeling low to high wood chopper": "Woodchopper de Baixo para Cima Semi-Ajoelhado no Cabo",
  "cable half kneeling wood chopper": "Woodchopper Semi-Ajoelhado no Cabo",
  "cable hamstring curl": "Flexão de Posterior no Cabo",
  "cable incline bench press": "Supino Inclinado no Cabo",
  "cable incline bench straight leg kickback": "Coice Inclinado com Perna Estendida no Cabo",
  "cable incline chest fly": "Crucifixo Inclinado no Cabo",
  "cable lat prayer": "Oração para Dorsal no Cabo",
  "cable oblique pushdown": "Pushdown Oblíquo no Cabo",
  "cable pec fly": "Crucifixo no Cabo",
  "cable pull in": "Pull In no Cabo (Abdominal)",
  "cable rope lat prayer": "Oração para Dorsal com Corda no Cabo",
  "cable rope overhead tricep extension": "Tríceps Francês com Corda no Cabo",
  "cable rope pullover": "Pullover com Corda no Cabo",
  "cable rope skullcrusher": "Tríceps Testa com Corda no Cabo",
  "cable side bend": "Flexão Lateral no Cabo",
  "cable single arm bench chest fly": "Crucifixo Unilateral no Banco no Cabo",
  "cable single arm bench press": "Supino Unilateral no Cabo",
  "cable single arm cross pushdown": "Tríceps Cruzado Unilateral no Cabo",
  "cable single arm decline bench chest fly": "Crucifixo Declinado Unilateral no Cabo",
  "cable single arm incline bench press": "Supino Inclinado Unilateral no Cabo",
  "cable single arm incline chest fly": "Crucifixo Inclinado Unilateral no Cabo",
  "cable single arm neutral grip row": "Remada Neutra Unilateral no Cabo",
  "cable single arm rear delt row": "Remada para Deltóide Posterior Unilateral no Cabo",
  "cable single arm skullcrusher": "Tríceps Testa Unilateral no Cabo",
  "cable single arm underhand grip row": "Remada Supinada Unilateral no Cabo",
  "cable standing mid kickback": "Coice de Glúteo em Pé no Cabo",
  "cable standing straight leg mid kickback": "Coice com Perna Estendida em Pé no Cabo",
  "cable straight arm pull in": "Pull In com Braços Estendidos no Cabo",
  "cable supinating row": "Remada com Supinação no Cabo",
  "cable tricep kickback": "Coice de Tríceps no Cabo",
  "cable twisting curl": "Rosca com Rotação no Cabo",
  "cable wood chopper": "Woodchopper no Cabo",
  "cable wrist extension": "Extensão de Punho no Cabo",

  // ============================================================
  // DUMBBELL (HALTERE)
  // ============================================================
  "dumbbell alternating single arm press": "Desenvolvimento Alternado Unilateral com Haltere",
  "dumbbell bench wrist extension": "Extensão de Punho no Banco com Haltere",
  "dumbbell chest fly": "Crucifixo Reto com Halteres",
  "dumbbell decline alternating single arm press": "Supino Declinado Alternado Unilateral com Haltere",
  "dumbbell decline chest fly": "Crucifixo Declinado com Halteres",
  "dumbbell decline guillotine bench press": "Supino Declinado Guilhotina com Halteres",
  "dumbbell decline neutral bench press": "Supino Declinado Neutro com Halteres",
  "dumbbell decline single arm bench press": "Supino Declinado Unilateral com Haltere",
  "dumbbell decline skullcrusher": "Tríceps Testa Declinado com Halteres",
  "dumbbell decline squeeze press": "Supino Declinado com Aperto com Halteres",
  "dumbbell guillotine bench press": "Supino Guilhotina com Halteres",
  "dumbbell guillotine incline bench press": "Supino Inclinado Guilhotina com Halteres",
  "dumbbell half kneeling wood chopper": "Woodchopper Semi-Ajoelhado com Haltere",
  "dumbbell high incline bench press": "Supino Inclinado Alto com Halteres",
  "dumbbell hollow hold": "Hollow Hold com Halteres",
  "dumbbell incline chest fly": "Crucifixo Inclinado com Halteres",
  "dumbbell incline chest flys": "Crucifixo Inclinado com Halteres",
  "dumbbell incline skullover": "Skullover Inclinado com Halteres",
  "dumbbell internally rotated chest fly": "Crucifixo com Rotação Interna com Halteres",
  "dumbbell internally rotated incline chest fly": "Crucifixo Inclinado com Rotação Interna com Halteres",
  "dumbbell knee lawnmower row": "Remada Cortador de Grama com Apoio no Joelho com Haltere",
  "dumbbell kneeling single arm row": "Remada Unilateral Ajoelhado com Haltere",
  "dumbbell kneeling wood chopper": "Woodchopper Ajoelhado com Haltere",
  "dumbbell laying incline row": "Remada Inclinada Deitado com Halteres",
  "dumbbell neutral bench press": "Supino Reto Pegada Neutra com Halteres",
  "dumbbell neutral incline bench press": "Supino Inclinado Pegada Neutra com Halteres",
  "dumbbell overhead side bend": "Flexão Lateral com Haltere Sobre a Cabeça",
  "dumbbell overhead tricep extension": "Tríceps Francês com Haltere",
  "dumbbell push press": "Push Press com Halteres",
  "dumbbell rear delt row": "Remada para Deltóide Posterior com Halteres",
  "dumbbell renegade row": "Remada Renegada com Halteres",
  "dumbbell rolling tricep extension": "Extensão de Tríceps Rolante com Halteres",
  "dumbbell seated overhead tricep extension": "Tríceps Francês Sentado com Haltere",
  "dumbbell shoulder extension": "Extensão de Ombro com Haltere",
  "dumbbell shoulder external rotation": "Rotação Externa de Ombro com Haltere",
  "dumbbell side bend": "Flexão Lateral com Haltere",
  "dumbbell single arm overhead tricep extension": "Tríceps Francês Unilateral com Haltere",
  "dumbbell single arm press": "Desenvolvimento Unilateral com Haltere",
  "dumbbell single arm row": "Remada Unilateral com Haltere",
  "dumbbell single arm row knee": "Remada Unilateral com Apoio no Joelho com Haltere",
  "dumbbell skullcrusher": "Tríceps Testa com Halteres",
  "dumbbell squeeze press": "Supino com Aperto com Halteres",
  "dumbbell supinated row": "Remada Supinada com Halteres",
  "dumbbell swing": "Swing com Haltere",
  "dumbbell thruster": "Thruster com Halteres",
  "dumbbell tricep kickback": "Coice de Tríceps com Haltere",
  "dumbbell twisting curl": "Rosca com Rotação com Haltere",
  "dumbbell wood chopper": "Woodchopper com Haltere",
  "dumbbell wrist extension": "Extensão de Punho com Haltere",

  // ============================================================
  // KETTLEBELL
  // ============================================================
  "kettlebell alternating row": "Remada Alternada com Kettlebell",
  "kettlebell alternating swing": "Swing Alternado com Kettlebell",
  "kettlebell bench press": "Supino com Kettlebell",
  "kettlebell clean and press": "Clean and Press com Kettlebell",
  "kettlebell curl": "Rosca Direta com Kettlebell",
  "kettlebell farmers carry": "Farmer Carry com Kettlebell",
  "kettlebell full swing": "Swing Completo com Kettlebell",
  "kettlebell goblet curl": "Rosca Goblet com Kettlebell",
  "kettlebell gorilla row": "Remada Gorila com Kettlebell",
  "kettlebell guillotine bench press": "Supino Guilhotina com Kettlebell",
  "kettlebell high incline bench press": "Supino Inclinado Alto com Kettlebell",
  "kettlebell hollow hold": "Hollow Hold com Kettlebell",
  "kettlebell incline bench press": "Supino Inclinado com Kettlebell",
  "kettlebell pec fly": "Crucifixo com Kettlebell",
  "kettlebell pullover": "Pullover com Kettlebell",
  "kettlebell push press": "Push Press com Kettlebell",
  "kettlebell rear delt row": "Remada para Deltóide Posterior com Kettlebell",
  "kettlebell rear delt row (double)": "Remada para Deltóide Posterior Dupla com Kettlebell",
  "kettlebell row": "Remada com Kettlebell",
  "kettlebell row (single)": "Remada Unilateral com Kettlebell",
  "kettlebell shoulder extension": "Extensão de Ombro com Kettlebell",
  "kettlebell single arm chest fly": "Crucifixo Unilateral com Kettlebell",
  "kettlebell single arm clean and press": "Clean and Press Unilateral com Kettlebell",
  "kettlebell single arm curl": "Rosca Unilateral com Kettlebell",
  "kettlebell single arm press": "Desenvolvimento Unilateral com Kettlebell",
  "kettlebell single arm row": "Remada Unilateral com Kettlebell",
  "kettlebell single arm snatch": "Snatch Unilateral com Kettlebell",
  "kettlebell single arm swing": "Swing Unilateral com Kettlebell",
  "kettlebell snatch (double)": "Snatch Duplo com Kettlebell",
  "kettlebell staggered swing": "Swing Alternado (Staggered) com Kettlebell",
  "kettlebell standing tricep extension": "Extensão de Tríceps em Pé com Kettlebell",
  "kettlebell swing": "Swing com Kettlebell",
  "kettlebell windmill": "Windmill (Moinho) com Kettlebell",
  "kettlebell wood chopper": "Woodchopper com Kettlebell",
  "kettlebell wrist extension": "Extensão de Punho com Kettlebell",

  // ============================================================
  // LANDMINE
  // ============================================================
  "landmine alternating single arm press": "Desenvolvimento Alternado Unilateral no Landmine",
  "landmine bicep curl": "Rosca Direta no Landmine",
  "landmine glute kick back": "Coice de Glúteo no Landmine",
  "landmine hollow hold": "Hollow Hold no Landmine",
  "landmine kneeling twist": "Rotação Ajoelhado no Landmine",
  "landmine lying tricep extension": "Extensão de Tríceps Deitado no Landmine",
  "landmine oblique twist": "Rotação Oblíqua no Landmine",
  "landmine rotational lift to press": "Rotação com Elevação e Press no Landmine",
  "landmine single arm push press": "Push Press Unilateral no Landmine",
  "landmine snatch": "Snatch no Landmine",
  "landmine split jerk": "Split Jerk no Landmine",
  "landmine stationary twist": "Rotação Estacionária no Landmine",
  "landmine thruster": "Thruster no Landmine",

  // ============================================================
  // MACHINE (MÁQUINA)
  // ============================================================
  "machine cable v bar push downs": "Tríceps com Barra V na Máquina",
  "machine hamstring curl": "Flexora de Posterior na Máquina",
  "machine pulldown": "Puxada na Máquina",
  "machine roll outs": "Roda Abdominal na Máquina",

  // ============================================================
  // MEDICINE BALL (BOLA MEDICINAL)
  // ============================================================
  "medicine ball clean and press slam": "Clean, Press e Slam com Bola Medicinal",
  "medicine ball half kneeling wood chopper": "Woodchopper Semi-Ajoelhado com Bola Medicinal",
  "medicine ball halo": "Halo com Bola Medicinal",
  "medicine ball hollow hold": "Hollow Hold com Bola Medicinal",
  "medicine ball kneeling wood chopper": "Woodchopper Ajoelhado com Bola Medicinal",
  "medicine ball partner side toss": "Arremesso Lateral com Parceiro com Bola Medicinal",
  "medicine ball press jack": "Press Jack com Bola Medicinal",
  "medicine ball rainbow slam": "Slam Arco-Íris com Bola Medicinal",
  "medicine ball self toss": "Auto-Arremesso com Bola Medicinal",
  "medicine ball slam": "Slam com Bola Medicinal",
  "medicine ball wall ball": "Wall Ball com Bola Medicinal",
  "medicine ball wood chopper": "Woodchopper com Bola Medicinal",
  "medicine ball wood chopper toss": "Arremesso Woodchopper com Bola Medicinal",

  // ============================================================
  // PLATE (ANILHA)
  // ============================================================
  "plate alternating deadstop row": "Remada Alternada com Pausa com Anilha",
  "plate bicep curl": "Rosca Direta com Anilha",
  "plate car driver": "Car Driver com Anilha (Direção)",
  "plate clean": "Clean com Anilha",
  "plate clean and press": "Clean and Press com Anilha",
  "plate halo": "Halo com Anilha",
  "plate hollow hold": "Hollow Hold com Anilha",
  "plate overhead carry": "Caminhada com Anilha Sobre a Cabeça",
  "plate overhead tricep extension": "Tríceps Francês com Anilha",
  "plate reach": "Alcance com Anilha",
  "plate standing twist": "Rotação em Pé com Anilha",
  "plate thruster": "Thruster com Anilha",
  "plate wood chopper": "Woodchopper com Anilha",

  // ============================================================
  // SMITH MACHINE
  // ============================================================
  "smith machine bodyweight skullcrusher": "Tríceps Testa com Peso Corporal no Smith",
  "smith machine guillotine bench press": "Supino Guilhotina no Smith",
  "smith machine hanging knee tuck": "Elevação de Joelhos Suspenso no Smith",
  "smith machine overhand row": "Remada Pronada no Smith",
  "smith machine side bend": "Flexão Lateral no Smith",
  "smith machine skullcrusher": "Tríceps Testa no Smith",
  "smith machine underhand row": "Remada Supinada no Smith",

  // ============================================================
  // TRX (SUSPENSÃO)
  // ============================================================
  "trx ab rollout": "Roda Abdominal no TRX",
  "trx curl": "Rosca Direta no TRX",
  "trx hamstring curl": "Flexão de Posterior no TRX",
  "trx i raise": "Elevação em I no TRX",
  "trx knee tuck": "Encolhimento de Joelhos no TRX",
  "trx kneeling ab rollout": "Roda Abdominal Ajoelhado no TRX",
  "trx pec fly": "Crucifixo no TRX",
  "trx pike": "Pike (Prancha Invertida) no TRX",
  "trx rear delt row": "Remada para Deltóide Posterior no TRX",
  "trx rotating row": "Remada com Rotação no TRX",
  "trx single arm row": "Remada Unilateral no TRX",
  "trx skullcrusher": "Tríceps Testa no TRX",
  "trx w raise": "Elevação em W no TRX",

  // ============================================================
  // VITRUVIAN
  // ============================================================
  "vitruvian bench press": "Supino no Vitruvian",
  "vitruvian kneeling wood chopper": "Woodchopper Ajoelhado no Vitruvian",
  "vitruvian pec fly": "Crucifixo no Vitruvian",
  "vitruvian row": "Remada no Vitruvian",
  "vitruvian side bend": "Flexão Lateral no Vitruvian",
  "vitruvian single arm row": "Remada Unilateral no Vitruvian",
  "vitruvian windmill": "Windmill (Moinho) no Vitruvian",

  // ============================================================
  // YOGA / POSES
  // ============================================================
  "bow pose": "Postura do Arco (Dhanurasana)",
  "cat pose": "Postura do Gato (Marjaryasana)",
  "chair pose": "Postura da Cadeira (Utkatasana)",
  "cobra pose": "Postura da Cobra (Bhujangasana)",
  "corpse pose": "Postura do Cadáver (Savasana)",
  "crescent moon pose": "Postura da Lua Crescente (Anjaneyasana)",
  "criss cross bow tie pose": "Postura Cruzada Gravata-Borboleta",
  "crow pose": "Postura do Corvo (Bakasana)",
  "double pigeon pose": "Postura do Pombo Duplo (Dwi Pada Rajakapotasana)",
  "downward dog": "Cachorro Olhando para Baixo (Adho Mukha Svanasana)",
  "downward dog toe to heel": "Cachorro Olhando para Baixo com Calcanhar ao Chão",
  "downward dog with fingers facing feet": "Cachorro Olhando para Baixo com Dedos Virados para os Pés",
  "eagle arm pose": "Postura dos Braços de Águia (Garudasana Braços)",
  "eagle arms chin into chest": "Braços de Águia com Queixo no Peito",
  "easy pose neck stretch": "Postura Fácil com Alongamento de Pescoço",
  "easy seated twist pose": "Torção Sentada Simples",
  "extended side angle pose with block": "Ângulo Lateral Estendido com Bloco",
  "extended-side-angle-pose": "Postura do Ângulo Lateral Estendido (Utthita Parsvakonasana)",
  "gate pose rounding spine looking up": "Postura do Portão com Coluna Arredondada",
  "gate pose variation arm extended on side": "Postura do Portão – Variação com Braço Estendido",
  "half lotus": "Meia Lótus (Ardha Padmasana)",
  "half monkey pose": "Meia Postura do Macaco (Ardha Hanumanasana)",
  "half neck rolls": "Meia Rotação de Pescoço",
  "happy baby": "Bebê Feliz (Ananda Balasana)",
  "headstand": "Parada de Cabeça (Sirsasana)",
  "lord of the dance": "Senhor da Dança (Natarajasana)",
  "monkey pose": "Postura do Macaco (Hanumanasana – Espacate)",
  "mountain": "Postura da Montanha (Tadasana)",
  "one arm cow face pose": "Postura da Cara de Vaca Unilateral (Gomukhasana Braço)",
  "pigeon pose": "Postura do Pombo (Eka Pada Rajakapotasana)",
  "puppy pose": "Postura do Cachorrinho (Uttana Shishosana)",
  "pyramid pose": "Postura da Pirâmide (Parsvottanasana)",
  "pyramid pose blocks": "Postura da Pirâmide com Blocos",
  "pyramid pose calf blocks": "Postura da Pirâmide com Blocos na Panturrilha",
  "pyramid prayer": "Pirâmide com Mãos em Oração",
  "reclining pigeon pose": "Postura do Pombo Reclinado",
  "restful cow face pose legs": "Postura da Cara de Vaca Relaxada (Pernas)",
  "reverse prayer": "Oração Reversa (Paschima Namaskarasana)",
  "revolved head to knee": "Torção Cabeça no Joelho (Parivrtta Janu Sirsasana)",
  "revolved side angle pose with prayer hands": "Ângulo Lateral Girado com Mãos em Oração",
  "revolved side angle pose with prayer hands beginner": "Ângulo Lateral Girado com Oração – Iniciante",
  "scorpion twist pose": "Postura da Torção do Escorpião",
  "seated arm stretch": "Alongamento de Braços Sentado",
  "seated forward bend": "Flexão Sentada para Frente (Paschimottanasana)",
  "seated side bend pose": "Flexão Lateral Sentado",
  "seated twist": "Torção Sentada (Ardha Matsyendrasana)",
  "sphinx pose": "Postura da Esfinge (Salamba Bhujangasana)",
  "standing forward bend": "Flexão em Pé para Frente (Uttanasana)",
  "standing forward bend blocks": "Flexão em Pé para Frente com Blocos",
  "supine twist lying": "Torção Deitada (Supta Matsyendrasana)",
  "supported matsyasana pose": "Postura do Peixe com Suporte (Matsyasana)",
  "table top pose variation 1": "Postura da Mesa – Variação 1",
  "table top pose variation 2": "Postura da Mesa – Variação 2",
  "table top pose variation 3": "Postura da Mesa – Variação 3",
  "thread the needle hip over knees": "Passar a Linha na Agulha (Quadril Sobre Joelhos)",
  "tree pose": "Postura da Árvore (Vrksasana)",
  "two arms cow face pose": "Postura da Cara de Vaca (Gomukhasana Braços)",
  "urdhva dhanurasana wheel pose": "Postura da Roda (Urdhva Dhanurasana)",
  "vajrasana variation 1": "Vajrasana (Postura do Diamante) – Variação 1",
  "vajrasana variation 2": "Vajrasana (Postura do Diamante) – Variação 2",
  "walk your downward dog": "Cachorro Olhando para Baixo com Caminhada",
  "warrior one": "Guerreiro I (Virabhadrasana I)",
  "warrior three": "Guerreiro III (Virabhadrasana III)",
  "warrior two": "Guerreiro II (Virabhadrasana II)",
  "wide legged forward fall": "Flexão Ampla para Frente",
  "wide legged standing forward bend holding heels": "Flexão Ampla Segurando os Calcanhares",
  "wild thing pose": "Postura da Coisa Selvagem (Camatkarasana)",
  "yogi arm clock": "Relógio de Braço Yogi",

  // ============================================================
  // OUTROS / PESO CORPORAL
  // ============================================================
  "backward arm circle": "Círculo de Braços para Trás",
  "depth jump": "Salto em Profundidade",
  "elevated pike press": "Pike Press Elevado (Flexão em Pike)",
  "hollow hold": "Hollow Hold (Prancha Invertida)",
  "kickbacks": "Coice de Glúteo",
  "lawnmower row": "Remada Cortador de Grama",
  "narrow pulldown": "Puxada Fechada na Polia",
  "neutral pulldown": "Puxada Neutra na Polia",
  "single arm rapunzel pushdown": "Pushdown Rapunzel Unilateral",
  "tip toe walking": "Caminhada na Ponta dos Pés",
  "toe tap": "Toque de Pé",
  "underhand pulldown": "Puxada Supinada na Polia",
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!

    // Auth check: require super-admin
    const authHeader = req.headers.get("Authorization")
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } })
    }
    const userClient = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authHeader } } })
    const { data: { user }, error: authError } = await userClient.auth.getUser()
    if (authError || !user || user.email !== "rafahermeto@hotmail.com") {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } })
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey)

    // Parse optional body
    let reset = false
    try {
      const body = await req.json()
      reset = !!body?.reset
    } catch {}

    // If reset requested, clear all [REVISAR] entries so they get re-processed
    if (reset) {
      await supabase
        .from("exercise_library")
        .update({ name_pt: null })
        .like("name_pt", "[REVISAR]%")
    }

    // Fetch batch of 100 exercises where name_pt IS NULL
    const { data: exercises, error } = await supabase
      .from("exercise_library")
      .select("id, name, name_pt")
      .is("name_pt", null)
      .limit(100)

    if (error) throw error

    let exactMatches = 0
    let needsReview = 0

    if (exercises && exercises.length > 0) {
      const updates: { id: string; name_pt: string }[] = []
      for (const ex of exercises) {
        const normalized = ex.name.toLowerCase().trim()
        const translation = TRANSLATIONS[normalized]
        if (translation) {
          updates.push({ id: ex.id, name_pt: translation })
          exactMatches++
        } else {
          updates.push({ id: ex.id, name_pt: `[REVISAR] ${ex.name}` })
          needsReview++
        }
      }

      await Promise.all(
        updates.map((u) =>
          supabase.from("exercise_library").update({ name_pt: u.name_pt }).eq("id", u.id)
        )
      )
    }

    // Count remaining untranslated
    const { count } = await supabase
      .from("exercise_library")
      .select("id", { count: "exact", head: true })
      .is("name_pt", null)

    return new Response(
      JSON.stringify({
        exact_matches: exactMatches,
        needs_review: needsReview,
        total_processed: exercises?.length || 0,
        remaining: count || 0,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: (error as Error).message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    )
  }
})
