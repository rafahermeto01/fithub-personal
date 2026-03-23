export const MUSCLE_TRANSLATIONS: Record<string, string> = {
  "Abdominals": "Abdômen",
  "Abs": "Abdômen",
  "Core": "Core (Abdômen)",
  "Biceps": "Bíceps",
  "Triceps": "Tríceps",
  "Forearms": "Antebraço",
  "Chest": "Peito",
  "Pectorals": "Peitorais",
  "Upper Chest": "Peito Superior",
  "Lower Chest": "Peito Inferior",
  "Back": "Costas",
  "Lats": "Dorsal (Latíssimo)",
  "Upper Back": "Costas Superior",
  "Lower Back": "Lombar",
  "Mid Back": "Meio das Costas",
  "Traps": "Trapézio",
  "Traps Mid Back": "Trapézio e Meio das Costas",
  "Rhomboids": "Romboides",
  "Shoulders": "Ombros",
  "Deltoids": "Deltóides",
  "Front Deltoids": "Deltóide Anterior",
  "Side Deltoids": "Deltóide Lateral",
  "Rear Deltoids": "Deltóide Posterior",
  "Rotator Cuff": "Manguito Rotador",
  "Quads": "Quadríceps",
  "Quadriceps": "Quadríceps",
  "Hamstrings": "Posterior de Coxa",
  "Glutes": "Glúteos",
  "Gluteus Maximus": "Glúteo Máximo",
  "Gluteus Medius": "Glúteo Médio",
  "Hip Flexors": "Flexores de Quadril",
  "Hip Adductors": "Adutores de Quadril",
  "Hip Abductors": "Abdutores de Quadril",
  "Calves": "Panturrilha",
  "Gastrocnemius": "Gastrocnêmio",
  "Soleus": "Sóleo",
  "Tibialis": "Tibial Anterior",
  "Obliques": "Oblíquos",
  "Neck": "Pescoço",
  "Full Body": "Corpo Inteiro",
  "Cardio": "Cardio",
  "Upper Arms": "Braços",
  "Lower Arms": "Antebraço",
  "Upper Legs": "Pernas (Superior)",
  "Lower Legs": "Pernas (Inferior)",
  "Groin": "Virilha",
  "Erector Spinae": "Eretores da Espinha",
  "Serratus Anterior": "Serrátil Anterior",
};

export const EQUIPMENT_TRANSLATIONS: Record<string, string> = {
  "Barbell": "Barra",
  "Dumbbells": "Halteres",
  "Dumbbell": "Haltere",
  "Cables": "Cabos",
  "Cable": "Cabo",
  "Machine": "Máquina",
  "Bodyweight": "Peso Corporal",
  "Band": "Elástico",
  "Resistance Band": "Elástico de Resistência",
  "Kettlebell": "Kettlebell",
  "Kettlebells": "Kettlebells",
  "Bosu-Ball": "Bosu Ball",
  "Bosu Ball": "Bosu Ball",
  "Medicine-Ball": "Bola Medicinal",
  "Medicine Ball": "Bola Medicinal",
  "Plate": "Anilha",
  "Smith-Machine": "Smith Machine",
  "Smith Machine": "Smith Machine",
  "TRX": "TRX (Suspensão)",
  "Vitruvian": "Vitruvian",
  "Stretches": "Alongamentos",
  "Yoga": "Yoga",
  "Cardio": "Cardio",
  "EZ Bar": "Barra W",
  "Trap Bar": "Barra Hexagonal",
  "Foam Roller": "Rolo de Espuma",
  "Bench": "Banco",
  "Pull Up Bar": "Barra Fixa",
  "Landmine": "Landmine",
};

export const DIFFICULTY_TRANSLATIONS: Record<string, string> = {
  "Novice": "Iniciante",
  "Beginner": "Iniciante",
  "Intermediate": "Intermediário",
  "Advanced": "Avançado",
  "Expert": "Avançado",
};

export const FORCE_TRANSLATIONS: Record<string, string> = {
  "Push": "Empurrar",
  "Pull": "Puxar",
  "Static": "Estático",
  "Compound": "Composto",
  "Isolation": "Isolamento",
};

export const GRIP_TRANSLATIONS: Record<string, string> = {
  "Overhand": "Pegada Pronada",
  "Underhand": "Pegada Supinada",
  "Neutral": "Pegada Neutra",
  "Wide": "Pegada Aberta",
  "Close": "Pegada Fechada",
  "Mixed": "Pegada Mista",
};

/**
 * Translates a value using the given dictionary.
 * Case-insensitive lookup: tries exact match first, then title-cased match.
 * Returns the original value if no translation is found.
 */
export function translate(value: string | null | undefined, dictionary: Record<string, string>): string {
  if (!value) return "";
  // Exact match
  if (dictionary[value]) return dictionary[value];
  // Title-case match (e.g. "barbell" → "Barbell")
  const titleCased = value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
  if (dictionary[titleCased]) return dictionary[titleCased];
  // Try replacing hyphens/underscores with spaces for compound names
  const cleaned = value.replace(/[-_]/g, " ").replace(/\s+/g, " ").trim();
  const cleanedTitle = cleaned.split(" ").map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");
  if (dictionary[cleanedTitle]) return dictionary[cleanedTitle];
  return value;
}

/**
 * Translates a muscle group value. Handles both raw DB values (e.g. "lower_back")
 * and already-translated Portuguese values (returns as-is).
 */
export function translateMuscle(value: string | null | undefined): string {
  return translate(value, MUSCLE_TRANSLATIONS);
}

/**
 * Translates an equipment/category value.
 */
export function translateEquipment(value: string | null | undefined): string {
  return translate(value, EQUIPMENT_TRANSLATIONS);
}
