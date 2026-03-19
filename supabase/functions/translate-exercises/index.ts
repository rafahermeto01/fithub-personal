import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
}

const TRANSLATIONS: Record<string, string> = {
  // ===== PEITO (CHEST) =====
  "barbell bench press": "Supino Reto com Barra",
  "barbell incline bench press": "Supino Inclinado com Barra",
  "barbell decline bench press": "Supino Declinado com Barra",
  "dumbbell bench press": "Supino Reto com Halteres",
  "dumbbell incline bench press": "Supino Inclinado com Halteres",
  "dumbbell decline bench press": "Supino Declinado com Halteres",
  "smith machine bench press": "Supino Reto no Smith",
  "smith machine incline bench press": "Supino Inclinado no Smith",
  "smith machine decline bench press": "Supino Declinado no Smith",
  "dumbbell fly": "Crucifixo com Halteres",
  "dumbbell flye": "Crucifixo com Halteres",
  "dumbbell incline fly": "Crucifixo Inclinado com Halteres",
  "dumbbell incline flye": "Crucifixo Inclinado com Halteres",
  "dumbbell decline fly": "Crucifixo Declinado com Halteres",
  "cable fly": "Crucifixo no Cabo",
  "cable flye": "Crucifixo no Cabo",
  "cable crossover": "Crossover no Cabo",
  "low cable crossover": "Crossover no Cabo (de baixo para cima)",
  "high cable crossover": "Crossover no Cabo (de cima para baixo)",
  "machine fly": "Crucifixo na Máquina (Peck Deck)",
  "machine flye": "Crucifixo na Máquina (Peck Deck)",
  "pec deck": "Peck Deck",
  "pec deck fly": "Peck Deck",
  "chest dip": "Mergulho para Peito",
  "push up": "Flexão de Braço",
  "push-up": "Flexão de Braço",
  "pushup": "Flexão de Braço",
  "wide push up": "Flexão de Braço Aberta",
  "diamond push up": "Flexão Diamante",
  "decline push up": "Flexão Declinada",
  "incline push up": "Flexão Inclinada",
  "chest press": "Supino na Máquina",
  "machine chest press": "Supino na Máquina",
  "svend press": "Svend Press (Aperto de Anilha)",
  "landmine press": "Landmine Press",
  "close grip bench press": "Supino com Pegada Fechada",
  "floor press": "Supino no Chão",
  "dumbbell pullover": "Pullover com Haltere",
  "barbell pullover": "Pullover com Barra",

  // ===== COSTAS (BACK) =====
  "lat pulldown": "Puxada na Polia Alta (Pulley)",
  "wide grip lat pulldown": "Puxada Aberta na Polia Alta",
  "close grip lat pulldown": "Puxada Fechada na Polia Alta",
  "reverse grip lat pulldown": "Puxada Supinada na Polia Alta",
  "behind the neck lat pulldown": "Puxada Atrás da Nuca",
  "straight arm pulldown": "Puxada com Braços Estendidos",
  "straight arm lat pulldown": "Puxada com Braços Estendidos",
  "pull up": "Barra Fixa (Pegada Pronada)",
  "pull-up": "Barra Fixa (Pegada Pronada)",
  "pullup": "Barra Fixa (Pegada Pronada)",
  "chin up": "Barra Fixa (Pegada Supinada)",
  "chin-up": "Barra Fixa (Pegada Supinada)",
  "chinup": "Barra Fixa (Pegada Supinada)",
  "wide grip pull up": "Barra Fixa Aberta",
  "close grip pull up": "Barra Fixa Fechada",
  "neutral grip pull up": "Barra Fixa (Pegada Neutra)",
  "assisted pull up": "Barra Fixa com Assistência",
  "machine assisted pull up": "Barra Fixa na Máquina (Graviton)",
  "barbell bent over row": "Remada Curvada com Barra",
  "barbell row": "Remada com Barra",
  "dumbbell row": "Remada com Haltere",
  "dumbbell bent over row": "Remada Curvada com Haltere",
  "one arm dumbbell row": "Remada Unilateral com Haltere",
  "single arm dumbbell row": "Remada Unilateral com Haltere",
  "seated cable row": "Remada Sentada no Cabo",
  "cable row": "Remada no Cabo",
  "low cable row": "Remada Baixa no Cabo",
  "t-bar row": "Remada Cavalinho (T-Bar)",
  "t bar row": "Remada Cavalinho (T-Bar)",
  "machine row": "Remada na Máquina",
  "smith machine row": "Remada no Smith",
  "pendlay row": "Remada Pendlay",
  "meadows row": "Remada Meadows",
  "chest supported row": "Remada com Apoio no Peito",
  "inverted row": "Remada Invertida",
  "barbell deadlift": "Levantamento Terra",
  "deadlift": "Levantamento Terra",
  "conventional deadlift": "Levantamento Terra Convencional",
  "sumo deadlift": "Levantamento Terra Sumo",
  "romanian deadlift": "Stiff (Levantamento Terra Romeno)",
  "stiff leg deadlift": "Stiff com Pernas Estendidas",
  "dumbbell deadlift": "Levantamento Terra com Halteres",
  "dumbbell romanian deadlift": "Stiff com Halteres",
  "single leg romanian deadlift": "Stiff Unilateral",
  "trap bar deadlift": "Levantamento Terra com Barra Hexagonal",
  "rack pull": "Rack Pull (Levantamento Parcial)",
  "good morning": "Good Morning (Bom Dia)",
  "barbell good morning": "Good Morning com Barra",
  "back extension": "Hiperextensão Lombar",
  "hyperextension": "Hiperextensão Lombar",
  "reverse hyperextension": "Hiperextensão Reversa",
  "superman": "Superman (Extensão Lombar no Solo)",

  // ===== OMBROS (SHOULDERS) =====
  "barbell overhead press": "Desenvolvimento Militar com Barra",
  "overhead press": "Desenvolvimento Militar",
  "military press": "Desenvolvimento Militar",
  "barbell shoulder press": "Desenvolvimento com Barra",
  "dumbbell shoulder press": "Desenvolvimento com Halteres",
  "dumbbell overhead press": "Desenvolvimento com Halteres",
  "seated dumbbell press": "Desenvolvimento Sentado com Halteres",
  "arnold press": "Arnold Press (Desenvolvimento Arnold)",
  "smith machine overhead press": "Desenvolvimento no Smith",
  "smith machine shoulder press": "Desenvolvimento no Smith",
  "machine shoulder press": "Desenvolvimento na Máquina",
  "dumbbell lateral raise": "Elevação Lateral com Halteres",
  "lateral raise": "Elevação Lateral",
  "cable lateral raise": "Elevação Lateral no Cabo",
  "machine lateral raise": "Elevação Lateral na Máquina",
  "dumbbell front raise": "Elevação Frontal com Halteres",
  "front raise": "Elevação Frontal",
  "barbell front raise": "Elevação Frontal com Barra",
  "cable front raise": "Elevação Frontal no Cabo",
  "dumbbell rear delt fly": "Crucifixo Inverso com Halteres",
  "rear delt fly": "Crucifixo Inverso",
  "reverse fly": "Crucifixo Inverso",
  "reverse pec deck": "Crucifixo Inverso na Máquina",
  "reverse machine fly": "Crucifixo Inverso na Máquina",
  "face pull": "Face Pull",
  "cable face pull": "Face Pull no Cabo",
  "upright row": "Remada Alta",
  "barbell upright row": "Remada Alta com Barra",
  "dumbbell upright row": "Remada Alta com Halteres",
  "cable upright row": "Remada Alta no Cabo",
  "barbell shrug": "Encolhimento com Barra",
  "dumbbell shrug": "Encolhimento com Halteres",
  "shrug": "Encolhimento",
  "trap bar shrug": "Encolhimento com Barra Hexagonal",
  "smith machine shrug": "Encolhimento no Smith",
  "behind the back shrug": "Encolhimento por Trás",
  "lu raise": "Lu Raise",
  "y raise": "Elevação em Y",
  "bus driver": "Bus Driver (Rotação com Anilha)",

  // ===== BÍCEPS (BICEPS) =====
  "barbell curl": "Rosca Direta com Barra",
  "ez bar curl": "Rosca Direta com Barra W",
  "ez curl": "Rosca Direta com Barra W",
  "dumbbell curl": "Rosca Direta com Halteres",
  "dumbbell bicep curl": "Rosca Direta com Halteres",
  "hammer curl": "Rosca Martelo",
  "dumbbell hammer curl": "Rosca Martelo com Halteres",
  "cable hammer curl": "Rosca Martelo no Cabo",
  "preacher curl": "Rosca Scott",
  "barbell preacher curl": "Rosca Scott com Barra",
  "dumbbell preacher curl": "Rosca Scott com Haltere",
  "ez bar preacher curl": "Rosca Scott com Barra W",
  "machine preacher curl": "Rosca Scott na Máquina",
  "concentration curl": "Rosca Concentrada",
  "dumbbell concentration curl": "Rosca Concentrada com Haltere",
  "incline dumbbell curl": "Rosca Inclinada com Halteres",
  "cable curl": "Rosca no Cabo",
  "cable bicep curl": "Rosca no Cabo",
  "high cable curl": "Rosca Alta no Cabo (Duplo Bíceps)",
  "drag curl": "Rosca Drag (Arrastada)",
  "barbell drag curl": "Rosca Drag com Barra",
  "spider curl": "Rosca Spider (Aranha)",
  "reverse curl": "Rosca Inversa (Pegada Pronada)",
  "barbell reverse curl": "Rosca Inversa com Barra",
  "zottman curl": "Rosca Zottman",
  "bayesian curl": "Rosca Bayesian no Cabo",
  "cross body curl": "Rosca Cross Body",
  "machine curl": "Rosca na Máquina",
  "machine bicep curl": "Rosca na Máquina",
  "rope hammer curl": "Rosca Martelo na Corda",
  "alternating dumbbell curl": "Rosca Alternada com Halteres",
  "seated dumbbell curl": "Rosca Sentada com Halteres",
  "standing barbell curl": "Rosca Direta em Pé com Barra",
  "twenty ones": "Rosca 21",
  "21s": "Rosca 21",

  // ===== TRÍCEPS (TRICEPS) =====
  "triceps pushdown": "Tríceps Pushdown na Polia",
  "tricep pushdown": "Tríceps Pushdown na Polia",
  "cable pushdown": "Tríceps na Polia",
  "rope pushdown": "Tríceps na Corda",
  "rope tricep pushdown": "Tríceps na Corda",
  "v-bar pushdown": "Tríceps na Barra V",
  "straight bar pushdown": "Tríceps na Barra Reta",
  "reverse grip pushdown": "Tríceps Pegada Invertida na Polia",
  "skull crusher": "Tríceps Testa com Barra",
  "lying triceps extension": "Tríceps Testa",
  "ez bar skull crusher": "Tríceps Testa com Barra W",
  "dumbbell skull crusher": "Tríceps Testa com Halteres",
  "overhead triceps extension": "Tríceps Francês (Sobre a Cabeça)",
  "dumbbell overhead triceps extension": "Tríceps Francês com Haltere",
  "cable overhead triceps extension": "Tríceps Francês no Cabo",
  "barbell overhead triceps extension": "Tríceps Francês com Barra",
  "single arm overhead triceps extension": "Tríceps Francês Unilateral",
  "triceps dip": "Mergulho para Tríceps",
  "dip": "Mergulho (Paralelas)",
  "bench dip": "Mergulho no Banco",
  "triceps kickback": "Coice de Tríceps com Haltere",
  "dumbbell kickback": "Coice de Tríceps com Haltere",
  "cable kickback": "Coice de Tríceps no Cabo",
  "close grip push up": "Flexão com Pegada Fechada",
  "machine triceps extension": "Tríceps na Máquina",
  "machine dip": "Mergulho na Máquina",
  "jm press": "JM Press",
  "tate press": "Tate Press",

  // ===== ANTEBRAÇO (FOREARMS) =====
  "wrist curl": "Rosca de Punho",
  "barbell wrist curl": "Rosca de Punho com Barra",
  "dumbbell wrist curl": "Rosca de Punho com Haltere",
  "reverse wrist curl": "Rosca de Punho Inversa",
  "barbell reverse wrist curl": "Rosca de Punho Inversa com Barra",
  "farmer walk": "Farmer Walk (Caminhada do Fazendeiro)",
  "farmers walk": "Farmer Walk (Caminhada do Fazendeiro)",
  "farmer carry": "Farmer Carry (Caminhada do Fazendeiro)",
  "dead hang": "Suspensão na Barra (Dead Hang)",
  "plate pinch": "Pinça de Anilha",
  "wrist roller": "Rolo de Punho",

  // ===== QUADRÍCEPS (QUADS) =====
  "barbell squat": "Agachamento Livre com Barra",
  "squat": "Agachamento",
  "back squat": "Agachamento com Barra (Back Squat)",
  "front squat": "Agachamento Frontal",
  "barbell front squat": "Agachamento Frontal com Barra",
  "goblet squat": "Agachamento Goblet com Kettlebell",
  "dumbbell squat": "Agachamento com Halteres",
  "sumo squat": "Agachamento Sumô",
  "dumbbell sumo squat": "Agachamento Sumô com Haltere",
  "smith machine squat": "Agachamento no Smith",
  "hack squat": "Hack Squat",
  "machine hack squat": "Hack Squat na Máquina",
  "leg press": "Leg Press",
  "single leg press": "Leg Press Unilateral",
  "narrow stance leg press": "Leg Press com Pegada Fechada",
  "wide stance leg press": "Leg Press com Pegada Aberta",
  "leg extension": "Cadeira Extensora",
  "machine leg extension": "Cadeira Extensora",
  "single leg extension": "Extensora Unilateral",
  "lunge": "Avanço (Lunge)",
  "barbell lunge": "Avanço com Barra",
  "dumbbell lunge": "Avanço com Halteres",
  "walking lunge": "Avanço Caminhando",
  "dumbbell walking lunge": "Avanço Caminhando com Halteres",
  "reverse lunge": "Avanço Reverso",
  "dumbbell reverse lunge": "Avanço Reverso com Halteres",
  "lateral lunge": "Avanço Lateral",
  "bulgarian split squat": "Agachamento Búlgaro",
  "dumbbell bulgarian split squat": "Agachamento Búlgaro com Halteres",
  "split squat": "Agachamento Split",
  "pistol squat": "Agachamento Pistol (Uma Perna)",
  "sissy squat": "Sissy Squat",
  "wall sit": "Agachamento Isométrico na Parede",
  "box squat": "Agachamento no Caixote (Box Squat)",
  "zercher squat": "Agachamento Zercher",
  "overhead squat": "Agachamento Overhead",
  "step up": "Step Up (Subida no Banco)",
  "dumbbell step up": "Step Up com Halteres",
  "barbell step up": "Step Up com Barra",

  // ===== POSTERIOR DE COXA (HAMSTRINGS) =====
  "leg curl": "Mesa Flexora",
  "lying leg curl": "Mesa Flexora (Deitado)",
  "seated leg curl": "Cadeira Flexora (Sentado)",
  "standing leg curl": "Flexora em Pé",
  "nordic curl": "Nordic Curl (Flexão Nórdica)",
  "nordic hamstring curl": "Nordic Curl (Flexão Nórdica)",
  "glute ham raise": "GHR (Glute Ham Raise)",
  "cable pull through": "Pull Through no Cabo",
  "kettlebell swing": "Swing com Kettlebell",

  // ===== GLÚTEOS (GLUTES) =====
  "hip thrust": "Hip Thrust (Elevação de Quadril com Barra)",
  "barbell hip thrust": "Hip Thrust com Barra",
  "dumbbell hip thrust": "Hip Thrust com Haltere",
  "single leg hip thrust": "Hip Thrust Unilateral",
  "smith machine hip thrust": "Hip Thrust no Smith",
  "glute bridge": "Ponte de Glúteos",
  "single leg glute bridge": "Ponte de Glúteos Unilateral",
  "glute kickback": "Coice de Glúteo",
  "machine glute kickback": "Coice de Glúteo na Máquina",
  "hip abduction": "Abdução de Quadril",
  "machine hip abduction": "Cadeira Abdutora",
  "hip adduction": "Adução de Quadril",
  "machine hip adduction": "Cadeira Adutora",
  "cable hip abduction": "Abdução de Quadril no Cabo",
  "fire hydrant": "Fire Hydrant (Cachorrinho)",
  "donkey kick": "Coice de Burro",
  "clamshell": "Clamshell (Conchinha)",
  "frog pump": "Frog Pump",

  // ===== PANTURRILHA (CALVES) =====
  "calf raise": "Elevação de Panturrilha em Pé",
  "standing calf raise": "Panturrilha em Pé",
  "machine standing calf raise": "Panturrilha em Pé na Máquina",
  "seated calf raise": "Panturrilha Sentado",
  "machine seated calf raise": "Panturrilha Sentada na Máquina",
  "smith machine calf raise": "Panturrilha no Smith",
  "donkey calf raise": "Panturrilha no Burro",
  "single leg calf raise": "Panturrilha Unilateral em Pé",
  "leg press calf raise": "Panturrilha no Leg Press",
  "barbell calf raise": "Panturrilha com Barra",
  "dumbbell calf raise": "Panturrilha com Halteres",
  "tibialis raise": "Elevação de Tibial Anterior",

  // ===== ABDÔMEN (ABS / CORE) =====
  "crunch": "Abdominal Crunch",
  "cable crunch": "Abdominal no Cabo",
  "machine crunch": "Abdominal na Máquina",
  "reverse crunch": "Abdominal Reverso",
  "bicycle crunch": "Abdominal Bicicleta",
  "decline crunch": "Abdominal Declinado",
  "plank": "Prancha",
  "side plank": "Prancha Lateral",
  "russian twist": "Rotação Russa (Russian Twist)",
  "cable russian twist": "Rotação Russa no Cabo",
  "leg raise": "Elevação de Pernas",
  "hanging leg raise": "Elevação de Pernas na Barra",
  "hanging knee raise": "Elevação de Joelhos na Barra",
  "lying leg raise": "Elevação de Pernas Deitado",
  "captain chair leg raise": "Elevação de Pernas na Cadeira Romana",
  "ab wheel rollout": "Roda Abdominal",
  "ab roller": "Roda Abdominal",
  "sit up": "Abdominal Sit Up",
  "situp": "Abdominal Sit Up",
  "v-up": "Abdominal V-Up",
  "v up": "Abdominal V-Up",
  "mountain climber": "Escalador (Mountain Climber)",
  "dead bug": "Dead Bug",
  "bird dog": "Bird Dog (Cachorro-Pássaro)",
  "pallof press": "Pallof Press (Anti-Rotação)",
  "cable pallof press": "Pallof Press no Cabo",
  "woodchopper": "Woodchopper (Lenhador)",
  "cable woodchopper": "Woodchopper no Cabo",
  "dragon flag": "Dragon Flag",
  "toe touch": "Toque nos Pés (Toe Touch)",
  "flutter kick": "Flutter Kick (Tesoura)",
  "hollow body hold": "Hollow Body Hold",

  // ===== CARDIO =====
  "running": "Corrida",
  "treadmill running": "Corrida na Esteira",
  "cycling": "Ciclismo",
  "stationary bike": "Bicicleta Ergométrica",
  "elliptical": "Elíptico (Transport)",
  "rowing machine": "Remo Ergométrico",
  "jump rope": "Pular Corda",
  "jumping jack": "Polichinelo",
  "jumping jacks": "Polichinelos",
  "burpee": "Burpee",
  "burpees": "Burpees",
  "box jump": "Salto no Caixote (Box Jump)",
  "battle rope": "Corda Naval (Battle Rope)",
  "battle ropes": "Corda Naval (Battle Ropes)",
  "sled push": "Empurrão de Trenó (Sled Push)",
  "stair climber": "Simulador de Escada",
  "sprints": "Tiros (Sprints)",
  "high knees": "Elevação de Joelhos (High Knees)",

  // ===== ALONGAMENTO (STRETCHING) =====
  "hamstring stretch": "Alongamento de Posterior",
  "quad stretch": "Alongamento de Quadríceps",
  "chest stretch": "Alongamento de Peito",
  "shoulder stretch": "Alongamento de Ombro",
  "triceps stretch": "Alongamento de Tríceps",
  "hip flexor stretch": "Alongamento de Flexor de Quadril",
  "calf stretch": "Alongamento de Panturrilha",
  "lat stretch": "Alongamento de Dorsal",
  "child pose": "Postura da Criança",
  "foam rolling": "Liberação Miofascial (Foam Roller)",
  "cat cow": "Gato e Vaca (Cat Cow)",
}

const WORD_MAP: Record<string, string> = {
  "barbell": "com Barra",
  "dumbbell": "com Haltere",
  "cable": "no Cabo",
  "machine": "na Máquina",
  "smith": "no Smith",
  "band": "com Elástico",
  "resistance band": "com Elástico",
  "kettlebell": "com Kettlebell",
  "bodyweight": "Peso Corporal",
  "incline": "Inclinado",
  "decline": "Declinado",
  "seated": "Sentado",
  "standing": "em Pé",
  "lying": "Deitado",
  "single arm": "Unilateral",
  "single leg": "Unilateral",
  "one arm": "Unilateral",
  "alternating": "Alternado",
  "reverse": "Inverso",
  "wide grip": "Pegada Aberta",
  "close grip": "Pegada Fechada",
  "neutral grip": "Pegada Neutra",
  "overhand": "Pegada Pronada",
  "underhand": "Pegada Supinada",
  "assisted": "com Assistência",
  "weighted": "com Carga",
  "isometric": "Isométrico",
  "press": "Press",
  "curl": "Rosca",
  "raise": "Elevação",
  "extension": "Extensão",
  "fly": "Crucifixo",
  "flye": "Crucifixo",
  "row": "Remada",
  "pull": "Puxada",
  "push": "Empurrar",
  "squat": "Agachamento",
  "lunge": "Avanço",
  "twist": "Rotação",
  "rotation": "Rotação",
  "hold": "Isometria",
  "stretch": "Alongamento",
}

function translateName(name: string): { translation: string; method: "exact" | "partial" | "review" } {
  const normalized = name.toLowerCase().trim()

  // 1. Exact match
  if (TRANSLATIONS[normalized]) {
    return { translation: TRANSLATIONS[normalized], method: "exact" }
  }

  // 2. Partial match — find longest matching key contained in the name
  let bestMatch = ""
  let bestTranslation = ""
  for (const [key, value] of Object.entries(TRANSLATIONS)) {
    if (normalized.includes(key) && key.length > bestMatch.length) {
      bestMatch = key
      bestTranslation = value
    }
  }
  if (bestTranslation) {
    return { translation: bestTranslation, method: "partial" }
  }

  // 3. Fallback — mark for review
  return { translation: `[REVISAR] ${name}`, method: "review" }
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    const supabase = createClient(supabaseUrl, serviceRoleKey)

    // Only process ONE batch of 50 per invocation to stay within compute limits
    const { data: exercises, error } = await supabase
      .from("exercise_library")
      .select("id, name, name_pt")
      .is("name_pt", null)
      .limit(50)

    if (error) throw error

    let exactMatches = 0
    let partialMatches = 0
    let needsReview = 0

    if (exercises && exercises.length > 0) {
      // Build all translations first
      const updates: { id: string; name_pt: string }[] = []
      for (const ex of exercises) {
        const { translation, method } = translateName(ex.name)
        updates.push({ id: ex.id, name_pt: translation })
        if (method === "exact") exactMatches++
        else if (method === "partial") partialMatches++
        else needsReview++
      }

      // Use Promise.all for parallel updates (much faster)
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
        partial_matches: partialMatches,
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
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    )
  }
})
