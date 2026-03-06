export interface AshaProfile {
  name: string;
  phone: string;
  village: string;
  language: "en" | "hi";
  setupComplete: boolean;
}

export interface Assessment {
  id: string;
  timestamp: number;
  patientName: string;
  patientAge: number;
  patientType: "pregnant" | "child" | "elderly" | "adult";
  symptoms: string[];
  triageResult: "RED" | "YELLOW" | "GREEN";
  instructions: string;
  synced: boolean;
}

const PROFILE_KEY = "swasthya_profile";
const ASSESSMENTS_KEY = "swasthya_assessments";
const LAST_SYNC_KEY = "swasthya_last_sync";

export function getProfile(): AshaProfile | null {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AshaProfile;
  } catch {
    return null;
  }
}

export function saveProfile(profile: AshaProfile): void {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

export function clearProfile(): void {
  localStorage.removeItem(PROFILE_KEY);
}

export function getAssessments(): Assessment[] {
  try {
    const raw = localStorage.getItem(ASSESSMENTS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Assessment[];
  } catch {
    return [];
  }
}

export function saveAssessment(assessment: Assessment): void {
  const existing = getAssessments();
  existing.unshift(assessment);
  localStorage.setItem(ASSESSMENTS_KEY, JSON.stringify(existing));
}

export function markAssessmentsSynced(ids: string[]): void {
  const assessments = getAssessments();
  const updated = assessments.map((a) =>
    ids.includes(a.id) ? { ...a, synced: true } : a,
  );
  localStorage.setItem(ASSESSMENTS_KEY, JSON.stringify(updated));
}

export function getLastSync(): string | null {
  return localStorage.getItem(LAST_SYNC_KEY);
}

export function setLastSync(timestamp: string): void {
  localStorage.setItem(LAST_SYNC_KEY, timestamp);
}

export function clearAllData(): void {
  localStorage.removeItem(PROFILE_KEY);
  localStorage.removeItem(ASSESSMENTS_KEY);
  localStorage.removeItem(LAST_SYNC_KEY);
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function formatDate(
  timestamp: number,
  lang: "en" | "hi" = "en",
): string {
  const d = new Date(timestamp);
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  void lang;
  return `${day}/${month}/${year}`;
}

export function isThisWeek(timestamp: number): boolean {
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  return new Date(timestamp) >= weekAgo;
}

export function simpleHashPhone(phone: string): string {
  let hash = 0;
  for (let i = 0; i < phone.length; i++) {
    const char = phone.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16).padStart(8, "0");
}
