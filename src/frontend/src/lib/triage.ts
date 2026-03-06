import type { Language } from "./i18n";
import { translations } from "./i18n";

export type TriageResult = "RED" | "YELLOW" | "GREEN";
export type PatientType = "pregnant" | "child" | "elderly" | "adult";

export interface TriageOutput {
  result: TriageResult;
  instructions: string[];
}

export function calculateTriage(
  symptoms: string[],
  patientType: PatientType,
  lang: Language = "en",
): TriageOutput {
  const t = translations[lang];
  const s = new Set(symptoms);

  // ─── RED: Emergency conditions ───────────────────────────────────────────
  if (s.has("chest_pain") && s.has("breathing")) {
    return { result: "RED", instructions: [t.instr_chest_breathing] };
  }
  if (s.has("bleeding")) {
    return { result: "RED", instructions: [t.instr_bleeding] };
  }
  if (s.has("unconscious")) {
    return { result: "RED", instructions: [t.instr_unconscious] };
  }
  if (s.has("seizures")) {
    return { result: "RED", instructions: [t.instr_seizures] };
  }
  if (s.has("stomach_pain") && patientType === "pregnant") {
    return { result: "RED", instructions: [t.instr_preg_stomach] };
  }

  // ─── YELLOW: ASHA Treatable ───────────────────────────────────────────────
  if (s.has("fever") && (s.has("cough") || s.has("cold"))) {
    return { result: "YELLOW", instructions: [t.instr_fever_cough] };
  }
  if (s.has("vomiting") && !s.has("bleeding")) {
    return { result: "YELLOW", instructions: [t.instr_vomiting] };
  }
  if (s.has("headache") && symptoms.length <= 2) {
    return { result: "YELLOW", instructions: [t.instr_headache] };
  }

  // ─── Build GREEN instructions based on specific symptoms ─────────────────
  const greenInstructions: string[] = [];

  if (s.has("cold") || s.has("cough")) greenInstructions.push(t.instr_cold);
  if (s.has("weakness")) greenInstructions.push(t.instr_weakness);
  if (s.has("skin_rash")) greenInstructions.push(t.instr_rash);
  if (s.has("stomach_pain") && patientType !== "pregnant")
    greenInstructions.push(t.instr_general_green);
  if (s.has("fever")) greenInstructions.push(t.instr_fever_cough);

  if (greenInstructions.length === 0) {
    greenInstructions.push(t.instr_general_green);
  }

  return { result: "GREEN", instructions: greenInstructions };
}

export function getSymptomLabel(key: string, lang: Language): string {
  const t = translations[lang];
  const map: Record<string, string> = {
    fever: t.sym_fever,
    cough: t.sym_cough,
    cold: t.sym_cold,
    headache: t.sym_headache,
    stomach_pain: t.sym_stomach_pain,
    chest_pain: t.sym_chest_pain,
    bleeding: t.sym_bleeding,
    breathing: t.sym_breathing,
    vomiting: t.sym_vomiting,
    skin_rash: t.sym_skin_rash,
    unconscious: t.sym_unconscious,
    seizures: t.sym_seizures,
    weakness: t.sym_weakness,
  };
  return map[key] ?? key;
}

export function getPatientTypeLabel(type: PatientType, lang: Language): string {
  const t = translations[lang];
  const map: Record<PatientType, string> = {
    pregnant: t.pregnantWoman,
    child: t.child,
    elderly: t.elderly,
    adult: t.adult,
  };
  return map[type];
}

export function getPatientTypeEmoji(type: PatientType): string {
  const map: Record<PatientType, string> = {
    pregnant: "🤰",
    child: "👶",
    elderly: "👴",
    adult: "👤",
  };
  return map[type];
}
