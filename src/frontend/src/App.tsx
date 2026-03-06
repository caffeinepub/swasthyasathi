import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Toaster } from "@/components/ui/sonner";
import { createContext, useContext, useEffect, useState } from "react";
import { toast } from "sonner";
import { useActor } from "./hooks/useActor";
import type { Language } from "./lib/i18n";
import { translations } from "./lib/i18n";
import type { AshaProfile, Assessment } from "./lib/storage";
import {
  clearAllData,
  formatDate,
  generateId,
  getAssessments,
  getLastSync,
  getProfile,
  isThisWeek,
  markAssessmentsSynced,
  saveAssessment,
  saveProfile,
  setLastSync,
  simpleHashPhone,
} from "./lib/storage";
import {
  calculateTriage,
  getPatientTypeEmoji,
  getPatientTypeLabel,
  getSymptomLabel,
} from "./lib/triage";
import type { PatientType, TriageResult } from "./lib/triage";

// ─── Types ────────────────────────────────────────────────────────────────────

type Screen =
  | "splash"
  | "login"
  | "dashboard"
  | "patientType"
  | "symptoms"
  | "result"
  | "history"
  | "settings";

interface CheckupState {
  patientName: string;
  patientAge: string;
  patientType: PatientType | null;
  symptoms: string[];
  triageResult: TriageResult | null;
  instructions: string[];
}

// ─── Context ──────────────────────────────────────────────────────────────────

interface AppContextType {
  profile: AshaProfile | null;
  setProfile: (p: AshaProfile) => void;
  lang: Language;
  setLang: (l: Language) => void;
  t: (typeof translations)["en"];
  assessments: Assessment[];
  refreshAssessments: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppContext");
  return ctx;
}

// ─── Symptom definitions ─────────────────────────────────────────────────────

const SYMPTOMS = [
  { key: "fever", icon: "🌡️" },
  { key: "cough", icon: "😮‍💨" },
  { key: "cold", icon: "🤧" },
  { key: "headache", icon: "🤕" },
  { key: "stomach_pain", icon: "😣" },
  { key: "chest_pain", icon: "💔" },
  { key: "bleeding", icon: "🩸" },
  { key: "breathing", icon: "🫁" },
  { key: "vomiting", icon: "🤢" },
  { key: "skin_rash", icon: "🔴" },
  { key: "unconscious", icon: "😵" },
  { key: "seizures", icon: "⚡" },
  { key: "weakness", icon: "😴" },
] as const;

// ─── Header Component ─────────────────────────────────────────────────────────

function Header({ title, onBack }: { title: string; onBack?: () => void }) {
  return (
    <header className="gov-header">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          style={{
            background: "rgba(255,255,255,0.25)",
            border: "none",
            borderRadius: "8px",
            padding: "0.4rem 0.6rem",
            color: "white",
            cursor: "pointer",
            fontSize: "1.2rem",
            minWidth: "44px",
            minHeight: "44px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          aria-label="Back"
        >
          ←
        </button>
      )}
      <h1 style={{ flex: 1 }}>{title}</h1>
    </header>
  );
}

// ─── Splash Screen ────────────────────────────────────────────────────────────

function SplashScreen() {
  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#FF9933",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "1.25rem",
        padding: "2rem",
      }}
    >
      <div
        className="splash-animate"
        style={{ fontSize: "5rem", lineHeight: 1 }}
      >
        🏥
      </div>
      <h1
        className="splash-animate-delayed"
        style={{
          fontSize: "2.5rem",
          fontWeight: 900,
          color: "white",
          textAlign: "center",
          margin: 0,
          letterSpacing: "-0.02em",
        }}
      >
        SwasthyaSathi
      </h1>
      <div
        className="splash-animate-delayed-2"
        style={{
          textAlign: "center",
          color: "rgba(255,255,255,0.92)",
        }}
      >
        <div style={{ fontSize: "1.1rem", fontWeight: 600 }}>
          ASHA Worker Assistant
        </div>
        <div style={{ fontSize: "1rem", marginTop: "0.25rem" }}>
          आशा कार्यकर्ता सहायक
        </div>
      </div>
      <div className="splash-animate-delayed-2" style={{ marginTop: "2rem" }}>
        <div
          style={{
            width: "48px",
            height: "48px",
            border: "4px solid rgba(255,255,255,0.4)",
            borderTopColor: "white",
            borderRadius: "50%",
            animation: "spin 0.8s linear infinite",
          }}
        />
      </div>
      <style>{"@keyframes spin { to { transform: rotate(360deg); } }"}</style>
    </div>
  );
}

// ─── Login Screen ─────────────────────────────────────────────────────────────

function LoginScreen({ onLogin }: { onLogin: (profile: AshaProfile) => void }) {
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [village, setVillage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const t = translations.en;
  const tHi = translations.hi;

  function validate() {
    const e: Record<string, string> = {};
    if (!phone.trim()) e.phone = t.phoneRequired;
    else if (!/^\d{10}$/.test(phone.trim())) e.phone = t.phoneTenDigits;
    if (!name.trim()) e.name = t.nameRequired;
    return e;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    const profile: AshaProfile = {
      name: name.trim(),
      phone: phone.trim(),
      village: village.trim(),
      language: "en",
      setupComplete: true,
    };
    saveProfile(profile);
    onLogin(profile);
  }

  return (
    <div className="screen-container">
      <div className="nhm-stripe" />
      <div
        style={{
          backgroundColor: "#FF9933",
          padding: "1.5rem 1.25rem 2rem",
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: "3.5rem", marginBottom: "0.5rem" }}>🏥</div>
        <h1
          style={{
            color: "white",
            fontSize: "1.75rem",
            fontWeight: 800,
            margin: 0,
          }}
        >
          SwasthyaSathi
        </h1>
        <p
          style={{
            color: "rgba(255,255,255,0.9)",
            margin: "0.25rem 0 0",
            fontSize: "0.95rem",
          }}
        >
          आशा कार्यकर्ता सहायक
        </p>
      </div>

      <div
        style={{
          flex: 1,
          padding: "1.75rem 1.25rem",
          backgroundColor: "#F8F9FA",
        }}
      >
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "1rem",
            padding: "1.75rem",
            boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
          }}
        >
          <h2
            style={{
              fontSize: "1.4rem",
              fontWeight: 700,
              margin: "0 0 0.25rem",
              color: "#212529",
            }}
          >
            {t.welcome} / {tHi.welcome}
          </h2>
          <p
            style={{
              color: "#6C757D",
              marginBottom: "1.5rem",
              fontSize: "0.9rem",
            }}
          >
            {t.enterPhone}
          </p>

          <form onSubmit={handleSubmit} noValidate>
            <div style={{ marginBottom: "1rem" }}>
              <label
                htmlFor="login-name"
                style={{
                  display: "block",
                  fontWeight: 600,
                  marginBottom: "0.4rem",
                  fontSize: "0.9rem",
                  color: "#212529",
                }}
              >
                {t.yourName} / {tHi.yourName}
              </label>
              <input
                id="login-name"
                className="gov-input"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setErrors((prev) => ({ ...prev, name: "" }));
                }}
                placeholder="Sunita Devi"
                data-ocid="login.name_input"
              />
              {errors.name && (
                <p
                  style={{
                    color: "#DC3545",
                    fontSize: "0.85rem",
                    marginTop: "0.3rem",
                  }}
                >
                  {errors.name}
                </p>
              )}
            </div>

            <div style={{ marginBottom: "1rem" }}>
              <label
                htmlFor="login-phone"
                style={{
                  display: "block",
                  fontWeight: 600,
                  marginBottom: "0.4rem",
                  fontSize: "0.9rem",
                  color: "#212529",
                }}
              >
                {t.phone} / {tHi.phone}
              </label>
              <input
                id="login-phone"
                className="gov-input"
                type="tel"
                inputMode="numeric"
                pattern="[0-9]{10}"
                maxLength={10}
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value.replace(/\D/g, ""));
                  setErrors((prev) => ({ ...prev, phone: "" }));
                }}
                placeholder="9876543210"
                data-ocid="login.phone_input"
              />
              {errors.phone && (
                <p
                  style={{
                    color: "#DC3545",
                    fontSize: "0.85rem",
                    marginTop: "0.3rem",
                  }}
                >
                  {errors.phone}
                </p>
              )}
            </div>

            <div style={{ marginBottom: "1.5rem" }}>
              <label
                htmlFor="login-village"
                style={{
                  display: "block",
                  fontWeight: 600,
                  marginBottom: "0.4rem",
                  fontSize: "0.9rem",
                  color: "#212529",
                }}
              >
                {t.villageBock} / {tHi.villageBock}
              </label>
              <input
                id="login-village"
                className="gov-input"
                type="text"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                placeholder="Rampur, Uttar Pradesh"
                data-ocid="login.village_input"
              />
            </div>

            <button
              type="submit"
              className="btn-primary"
              data-ocid="login.submit_button"
            >
              {t.startHelping} / {tHi.startHelping}
            </button>
          </form>
        </div>
      </div>

      <div
        style={{
          textAlign: "center",
          padding: "1rem",
          fontSize: "0.8rem",
          color: "#6C757D",
          backgroundColor: "white",
          borderTop: "1px solid #e5e7eb",
        }}
      >
        © {new Date().getFullYear()}. Built with love using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: "#FF9933" }}
        >
          caffeine.ai
        </a>
      </div>
    </div>
  );
}

// ─── Dashboard Screen ─────────────────────────────────────────────────────────

function DashboardScreen({
  onNewCheckup,
  onHistory,
  onSettings,
}: {
  onNewCheckup: () => void;
  onHistory: () => void;
  onSettings: () => void;
}) {
  const { profile, t, assessments } = useApp();
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const lastSync = getLastSync();
  const unsyncedCount = assessments.filter((a) => !a.synced).length;

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  function getSyncStatus() {
    if (isOnline && unsyncedCount === 0) return t.onlineSynced;
    if (!isOnline)
      return t.offlinePending.replace("{n}", String(unsyncedCount));
    return t.offlinePending.replace("{n}", String(unsyncedCount));
  }

  function getLastSyncText() {
    if (!lastSync) return `${t.lastSynced.replace("{time}", t.never)}`;
    const d = new Date(lastSync);
    return t.lastSynced.replace("{time}", formatDate(d.getTime()));
  }

  return (
    <div className="screen-container">
      <div className="nhm-stripe" />
      <header className="gov-header">
        <span style={{ fontSize: "1.5rem" }}>🏥</span>
        <div>
          <h1 style={{ fontSize: "1.1rem", margin: 0, lineHeight: 1.2 }}>
            {t.namaste}, {profile?.name}!
          </h1>
          {profile?.village && (
            <div
              style={{
                fontSize: "0.8rem",
                color: "rgba(255,255,255,0.85)",
                marginTop: "0.1rem",
              }}
            >
              📍 {profile.village}
            </div>
          )}
        </div>
      </header>

      <main
        className="screen-body"
        style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}
      >
        <button
          type="button"
          className="action-card"
          style={{ backgroundColor: "#138808" }}
          onClick={onNewCheckup}
          data-ocid="dashboard.new_checkup_button"
        >
          <span className="card-icon">🩺</span>
          <div>
            <div>{t.newCheckup.replace("🩺 ", "")}</div>
            <div
              style={{ fontSize: "0.85rem", opacity: 0.85, fontWeight: 400 }}
            >
              {t.newCheckupSub}
            </div>
          </div>
        </button>

        <button
          type="button"
          className="action-card"
          style={{ backgroundColor: "#1976D2" }}
          onClick={onHistory}
          data-ocid="dashboard.history_button"
        >
          <span className="card-icon">📋</span>
          <div>
            <div>{t.viewHistory.replace("📋 ", "")}</div>
            <div
              style={{ fontSize: "0.85rem", opacity: 0.85, fontWeight: 400 }}
            >
              {t.viewHistorySub}
            </div>
          </div>
        </button>

        <button
          type="button"
          className="action-card"
          style={{ backgroundColor: "#6C757D" }}
          onClick={onSettings}
          data-ocid="dashboard.settings_button"
        >
          <span className="card-icon">⚙️</span>
          <div>
            <div>{t.settings.replace("⚙️ ", "")}</div>
            <div
              style={{ fontSize: "0.85rem", opacity: 0.85, fontWeight: 400 }}
            >
              {t.settingsSub}
            </div>
          </div>
        </button>

        {/* Quick stats */}
        {assessments.length > 0 && (
          <div className="stats-bar">
            <div className="stat-item" style={{ flex: 1 }}>
              <span className="stat-value">{assessments.length}</span>
              <span className="stat-label">{t.total}</span>
            </div>
            <div className="stat-item" style={{ flex: 1 }}>
              <span className="stat-value" style={{ color: "#DC3545" }}>
                {assessments.filter((a) => a.triageResult === "RED").length}
              </span>
              <span className="stat-label">🔴 {t.red}</span>
            </div>
            <div className="stat-item" style={{ flex: 1 }}>
              <span className="stat-value">
                {assessments.filter((a) => isThisWeek(a.timestamp)).length}
              </span>
              <span className="stat-label">{t.thisWeek}</span>
            </div>
          </div>
        )}
      </main>

      <div className="sync-bar">
        <span>{getSyncStatus()}</span>
        {lastSync && (
          <span style={{ marginLeft: "auto", fontSize: "0.78rem" }}>
            {getLastSyncText()}
          </span>
        )}
      </div>
    </div>
  );
}

// ─── Patient Type Screen ──────────────────────────────────────────────────────

function PatientTypeScreen({
  checkup,
  onUpdate,
  onNext,
  onBack,
}: {
  checkup: CheckupState;
  onUpdate: (update: Partial<CheckupState>) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  const { t } = useApp();
  const [error, setError] = useState("");

  const patientTypes: {
    key: PatientType;
    icon: string;
    labelKey: keyof typeof t;
  }[] = [
    { key: "pregnant", icon: "🤰", labelKey: "pregnantWoman" },
    { key: "child", icon: "👶", labelKey: "child" },
    { key: "elderly", icon: "👴", labelKey: "elderly" },
    { key: "adult", icon: "👤", labelKey: "adult" },
  ];

  function handleNext() {
    if (!checkup.patientType) {
      setError(t.selectType);
      return;
    }
    setError("");
    onNext();
  }

  return (
    <div className="screen-container">
      <Header title={t.selectPatientType} onBack={onBack} />
      <main className="screen-body">
        {/* Patient type grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "0.875rem",
            marginBottom: "1.25rem",
          }}
        >
          {patientTypes.map((pt) => (
            <button
              type="button"
              key={pt.key}
              className={`patient-type-card ${checkup.patientType === pt.key ? "selected" : ""}`}
              onClick={() => {
                onUpdate({ patientType: pt.key });
                setError("");
              }}
              data-ocid={`patient.${pt.key}_radio`}
            >
              <span className="type-icon">{pt.icon}</span>
              <span style={{ fontSize: "0.85rem", lineHeight: 1.3 }}>
                {t[pt.labelKey] as string}
              </span>
            </button>
          ))}
        </div>

        {error && (
          <p
            style={{
              color: "#DC3545",
              textAlign: "center",
              marginBottom: "1rem",
              fontWeight: 600,
            }}
          >
            {error}
          </p>
        )}

        {/* Optional patient info */}
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "0.875rem",
            padding: "1.25rem",
            boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
            marginBottom: "1.25rem",
          }}
        >
          <div style={{ marginBottom: "1rem" }}>
            <label
              htmlFor="patient-name"
              style={{
                display: "block",
                fontWeight: 600,
                marginBottom: "0.4rem",
                fontSize: "0.9rem",
              }}
            >
              {t.patientNameOptional}
            </label>
            <input
              id="patient-name"
              className="gov-input"
              type="text"
              value={checkup.patientName}
              onChange={(e) => onUpdate({ patientName: e.target.value })}
              placeholder="Meena Devi"
              data-ocid="patient.name_input"
            />
          </div>
          <div>
            <label
              htmlFor="patient-age"
              style={{
                display: "block",
                fontWeight: 600,
                marginBottom: "0.4rem",
                fontSize: "0.9rem",
              }}
            >
              {t.age}
            </label>
            <input
              id="patient-age"
              className="gov-input"
              type="number"
              inputMode="numeric"
              min={0}
              max={120}
              value={checkup.patientAge}
              onChange={(e) => onUpdate({ patientAge: e.target.value })}
              placeholder="28"
              data-ocid="patient.age_input"
            />
          </div>
        </div>

        <button
          type="button"
          className="btn-primary"
          onClick={handleNext}
          data-ocid="patient.next_button"
        >
          {t.next}
        </button>
      </main>
    </div>
  );
}

// ─── Symptoms Screen ──────────────────────────────────────────────────────────

function SymptomsScreen({
  checkup,
  onUpdate,
  onCheck,
  onBack,
}: {
  checkup: CheckupState;
  onUpdate: (update: Partial<CheckupState>) => void;
  onCheck: () => void;
  onBack: () => void;
}) {
  const { t, lang } = useApp();
  const [error, setError] = useState("");

  function toggleSymptom(key: string) {
    const current = checkup.symptoms;
    const updated = current.includes(key)
      ? current.filter((s) => s !== key)
      : [...current, key];
    onUpdate({ symptoms: updated });
    setError("");
  }

  function handleCheck() {
    if (checkup.symptoms.length === 0) {
      setError(t.noSymptomSelected);
      return;
    }
    setError("");
    onCheck();
  }

  return (
    <div className="screen-container">
      <Header title={t.selectSymptoms} onBack={onBack} />
      <main className="screen-body">
        <p
          style={{
            fontSize: "0.95rem",
            color: "#6C757D",
            marginBottom: "1rem",
            backgroundColor: "white",
            padding: "0.75rem 1rem",
            borderRadius: "0.625rem",
            borderLeft: "4px solid #FF9933",
          }}
        >
          {t.selectAllApply}
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "0.75rem",
            marginBottom: "1.25rem",
          }}
        >
          {SYMPTOMS.map((sym) => {
            const isSelected = checkup.symptoms.includes(sym.key);
            return (
              <button
                type="button"
                key={sym.key}
                className={`symptom-btn ${isSelected ? "selected" : ""}`}
                onClick={() => toggleSymptom(sym.key)}
                data-ocid={`symptoms.${sym.key}_checkbox`}
              >
                <span className="symptom-icon">{sym.icon}</span>
                <span>{getSymptomLabel(sym.key, lang)}</span>
              </button>
            );
          })}
        </div>

        {error && (
          <p
            style={{
              color: "#DC3545",
              textAlign: "center",
              marginBottom: "1rem",
              fontWeight: 600,
            }}
          >
            {error}
          </p>
        )}

        <button
          type="button"
          className="btn-primary"
          onClick={handleCheck}
          data-ocid="symptoms.check_button"
        >
          {t.checkNow}
        </button>
      </main>
    </div>
  );
}

// ─── Result Screen ────────────────────────────────────────────────────────────

function ResultScreen({
  checkup,
  onSaveNew,
  onSaveHistory,
  onBack,
}: {
  checkup: CheckupState;
  onSaveNew: () => void;
  onSaveHistory: () => void;
  onBack: () => void;
}) {
  const { t, lang, refreshAssessments } = useApp();
  const [saved, setSaved] = useState(false);

  const result = checkup.triageResult!;
  const instructions = checkup.instructions;

  const bannerConfig = {
    RED: {
      className: "triage-banner red",
      title: t.emergency,
      subtitle: t.emergencyAction,
    },
    YELLOW: {
      className: "triage-banner yellow",
      title: t.treatable,
      subtitle: t.treatableAction,
    },
    GREEN: {
      className: "triage-banner green",
      title: t.homeCare,
      subtitle: t.homeCareAction,
    },
  }[result];

  function doSave() {
    if (saved) return;
    setSaved(true);
    const assessment: Assessment = {
      id: generateId(),
      timestamp: Date.now(),
      patientName: checkup.patientName,
      patientAge: Number.parseInt(checkup.patientAge) || 0,
      patientType: checkup.patientType!,
      symptoms: checkup.symptoms,
      triageResult: result,
      instructions: instructions.join(" | "),
      synced: false,
    };
    saveAssessment(assessment);
    refreshAssessments();
  }

  function handleSaveNew() {
    doSave();
    onSaveNew();
  }

  function handleSaveHistory() {
    doSave();
    onSaveHistory();
  }

  return (
    <div className="screen-container">
      <Header
        title={lang === "hi" ? "जाँच परिणाम" : "Assessment Result"}
        onBack={onBack}
      />
      <main className="screen-body">
        {/* Triage banner */}
        <div className={bannerConfig.className} data-ocid="result.triage_panel">
          <div className="result-title">{bannerConfig.title}</div>
          <div className="result-subtitle">{bannerConfig.subtitle}</div>
        </div>

        {/* Patient summary */}
        {(checkup.patientType || checkup.patientName) && (
          <div
            style={{
              backgroundColor: "white",
              borderRadius: "0.75rem",
              padding: "1rem 1.25rem",
              marginTop: "1rem",
              boxShadow: "0 2px 6px rgba(0,0,0,0.06)",
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
            }}
          >
            <span style={{ fontSize: "2rem" }}>
              {checkup.patientType
                ? getPatientTypeEmoji(checkup.patientType)
                : "👤"}
            </span>
            <div>
              {checkup.patientName && (
                <div style={{ fontWeight: 700, fontSize: "1rem" }}>
                  {checkup.patientName}
                </div>
              )}
              {checkup.patientType && (
                <div style={{ fontSize: "0.875rem", color: "#6C757D" }}>
                  {getPatientTypeLabel(checkup.patientType, lang)}
                  {checkup.patientAge ? ` · ${checkup.patientAge} yrs` : ""}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Symptoms detected */}
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "0.75rem",
            padding: "1rem 1.25rem",
            marginTop: "1rem",
            boxShadow: "0 2px 6px rgba(0,0,0,0.06)",
          }}
        >
          <p className="section-label">{t.symptomsDetected}</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
            {checkup.symptoms.map((sym) => {
              const symDef = SYMPTOMS.find((s) => s.key === sym);
              return (
                <span
                  key={sym}
                  style={{
                    backgroundColor: "#F0F4FF",
                    border: "1px solid #C7D7FF",
                    borderRadius: "999px",
                    padding: "0.3rem 0.75rem",
                    fontSize: "0.875rem",
                    fontWeight: 500,
                    color: "#2A4BAB",
                  }}
                >
                  {symDef?.icon ?? ""} {getSymptomLabel(sym, lang)}
                </span>
              );
            })}
          </div>
        </div>

        {/* Instructions */}
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "0.75rem",
            padding: "1rem 1.25rem",
            marginTop: "1rem",
            boxShadow: "0 2px 6px rgba(0,0,0,0.06)",
          }}
        >
          <p className="section-label">{t.instructions}</p>
          <ul
            style={{
              margin: 0,
              paddingLeft: "1.25rem",
              display: "flex",
              flexDirection: "column",
              gap: "0.6rem",
            }}
          >
            {instructions.map((instr) => (
              <li
                key={instr}
                style={{
                  fontSize: "0.95rem",
                  lineHeight: 1.5,
                  color: "#212529",
                }}
              >
                {instr}
              </li>
            ))}
          </ul>
        </div>

        {/* Action buttons */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "0.75rem",
            marginTop: "1.25rem",
          }}
        >
          <button
            type="button"
            className="btn-primary"
            onClick={handleSaveNew}
            data-ocid="result.save_new_button"
          >
            {t.saveNewCheckup}
          </button>
          <button
            type="button"
            onClick={handleSaveHistory}
            data-ocid="result.save_history_button"
            style={{
              backgroundColor: "#1976D2",
              color: "white",
              fontWeight: 700,
              fontSize: "1rem",
              padding: "1rem",
              borderRadius: "0.75rem",
              border: "none",
              cursor: "pointer",
              minHeight: "56px",
              width: "100%",
            }}
          >
            {t.saveViewHistory}
          </button>
        </div>
      </main>
    </div>
  );
}

// ─── History Screen ───────────────────────────────────────────────────────────

function HistoryScreen({ onBack }: { onBack: () => void }) {
  const { t, lang, assessments } = useApp();
  const [filter, setFilter] = useState<"ALL" | TriageResult>("ALL");

  const filtered =
    filter === "ALL"
      ? assessments
      : assessments.filter((a) => a.triageResult === filter);

  const redCount = assessments.filter((a) => a.triageResult === "RED").length;
  const thisWeekCount = assessments.filter((a) =>
    isThisWeek(a.timestamp),
  ).length;

  const filterTabs: {
    key: "ALL" | TriageResult;
    label: string;
    color?: string;
  }[] = [
    { key: "ALL", label: t.allFilter },
    { key: "RED", label: `🔴 ${t.red}`, color: "#DC3545" },
    { key: "YELLOW", label: `🟡 ${t.yellow}`, color: "#B8860B" },
    { key: "GREEN", label: `🟢 ${t.green}`, color: "#28A745" },
  ];

  return (
    <div className="screen-container">
      <Header title={t.history} onBack={onBack} />
      <main className="screen-body">
        {/* Stats */}
        <div className="stats-bar">
          <div className="stat-item" style={{ flex: 1 }}>
            <span className="stat-value">{assessments.length}</span>
            <span className="stat-label">{t.total}</span>
          </div>
          <div className="stat-item" style={{ flex: 1 }}>
            <span className="stat-value" style={{ color: "#DC3545" }}>
              {redCount}
            </span>
            <span className="stat-label">🔴 {t.red}</span>
          </div>
          <div className="stat-item" style={{ flex: 1 }}>
            <span className="stat-value">{thisWeekCount}</span>
            <span className="stat-label">{t.thisWeek}</span>
          </div>
        </div>

        {/* Filter tabs */}
        <div
          style={{
            display: "flex",
            gap: "0.5rem",
            marginBottom: "1rem",
            backgroundColor: "white",
            padding: "0.5rem",
            borderRadius: "0.75rem",
            boxShadow: "0 2px 6px rgba(0,0,0,0.06)",
          }}
        >
          {filterTabs.map((tab) => (
            <button
              type="button"
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              data-ocid="history.filter_tab"
              style={{
                flex: 1,
                padding: "0.5rem 0.25rem",
                fontSize: "0.78rem",
                fontWeight: filter === tab.key ? 700 : 500,
                borderRadius: "0.5rem",
                border: "none",
                cursor: "pointer",
                backgroundColor: filter === tab.key ? "#FF9933" : "transparent",
                color: filter === tab.key ? "white" : (tab.color ?? "#212529"),
                transition: "all 0.15s ease",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* List */}
        {filtered.length === 0 ? (
          <div
            data-ocid="history.empty_state"
            style={{
              textAlign: "center",
              padding: "3rem 1rem",
              backgroundColor: "white",
              borderRadius: "1rem",
              boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
            }}
          >
            <div style={{ fontSize: "3rem", marginBottom: "0.75rem" }}>📋</div>
            <h3 style={{ margin: "0 0 0.5rem", color: "#212529" }}>
              {t.noHistoryYet}
            </h3>
            <p style={{ color: "#6C757D", margin: 0, fontSize: "0.9rem" }}>
              {t.noHistoryDesc}
            </p>
          </div>
        ) : (
          <div
            data-ocid="history.list"
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "0.625rem",
            }}
          >
            {filtered.map((a, idx) => {
              const colorClass = a.triageResult.toLowerCase() as
                | "red"
                | "yellow"
                | "green";
              return (
                <div
                  key={a.id}
                  className={`history-item ${colorClass}`}
                  data-ocid={`history.item.${idx + 1}`}
                >
                  <div className={`color-dot ${colorClass}`} />
                  <span style={{ fontSize: "1.5rem" }}>
                    {getPatientTypeEmoji(a.patientType)}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 600,
                        fontSize: "0.9rem",
                        color: "#212529",
                      }}
                    >
                      {a.patientName ||
                        getPatientTypeLabel(a.patientType, lang)}
                    </div>
                    <div style={{ fontSize: "0.8rem", color: "#6C757D" }}>
                      {a.symptoms.length} {t.symptoms} ·{" "}
                      {formatDate(a.timestamp, lang)}
                    </div>
                  </div>
                  <div
                    style={{
                      fontSize: "0.75rem",
                      fontWeight: 700,
                      padding: "0.2rem 0.5rem",
                      borderRadius: "999px",
                      backgroundColor:
                        a.triageResult === "RED"
                          ? "#FEE2E2"
                          : a.triageResult === "YELLOW"
                            ? "#FEF3C7"
                            : "#D1FAE5",
                      color:
                        a.triageResult === "RED"
                          ? "#991B1B"
                          : a.triageResult === "YELLOW"
                            ? "#92400E"
                            : "#065F46",
                    }}
                  >
                    {a.triageResult}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

// ─── Settings Screen ──────────────────────────────────────────────────────────

function SettingsScreen({ onBack }: { onBack: () => void }) {
  const {
    profile,
    setProfile,
    t,
    lang,
    setLang,
    assessments,
    refreshAssessments,
  } = useApp();
  const { actor } = useActor();
  const [name, setName] = useState(profile?.name ?? "");
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [village, setVillage] = useState(profile?.village ?? "");
  const [isSyncing, setIsSyncing] = useState(false);
  const [clearOpen, setClearOpen] = useState(false);

  const unsyncedCount = assessments.filter((a) => !a.synced).length;

  function handleSaveProfile() {
    if (!profile) return;
    const updated: AshaProfile = { ...profile, name, phone, village };
    saveProfile(updated);
    setProfile(updated);
    toast.success(t.profileSaved);
  }

  function handleLangChange(l: Language) {
    setLang(l);
    if (profile) {
      const updated = { ...profile, language: l };
      saveProfile(updated);
      setProfile(updated);
    }
  }

  async function handleSync() {
    if (!navigator.onLine) {
      toast.error(t.syncOffline);
      return;
    }
    if (unsyncedCount === 0) {
      toast.info(t.noPendingSync);
      return;
    }
    if (!actor) {
      toast.error(t.syncFailed);
      return;
    }
    setIsSyncing(true);
    try {
      const unsynced = assessments.filter((a) => !a.synced);
      const records = unsynced.map((a) => ({
        id: a.id,
        ashaId: simpleHashPhone(profile?.phone ?? ""),
        triageResult: a.triageResult,
        timestamp: BigInt(a.timestamp),
        patientType: a.patientType,
        symptoms: a.symptoms,
      }));
      await actor.submitSyncBatch(records);
      markAssessmentsSynced(unsynced.map((a) => a.id));
      setLastSync(new Date().toISOString());
      refreshAssessments();
      toast.success(t.syncSuccess);
    } catch {
      toast.error(t.syncFailed);
    } finally {
      setIsSyncing(false);
    }
  }

  function handleClearData() {
    clearAllData();
    refreshAssessments();
    setClearOpen(false);
    // Reload to show login screen
    window.location.reload();
  }

  return (
    <div className="screen-container">
      <Header title={t.settings.replace("⚙️ ", "")} onBack={onBack} />
      <main
        className="screen-body"
        style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
      >
        {/* Profile section */}
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "0.875rem",
            padding: "1.25rem",
            boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
          }}
        >
          <h3
            style={{
              margin: "0 0 1rem",
              fontSize: "1rem",
              fontWeight: 700,
              color: "#FF9933",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
            }}
          >
            👤 {t.profile}
          </h3>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "0.875rem",
            }}
          >
            <div>
              <label
                htmlFor="settings-name"
                style={{
                  display: "block",
                  fontWeight: 600,
                  marginBottom: "0.35rem",
                  fontSize: "0.875rem",
                }}
              >
                {t.yourName}
              </label>
              <input
                id="settings-name"
                className="gov-input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                data-ocid="settings.name_input"
              />
            </div>
            <div>
              <label
                htmlFor="settings-phone"
                style={{
                  display: "block",
                  fontWeight: 600,
                  marginBottom: "0.35rem",
                  fontSize: "0.875rem",
                }}
              >
                {t.phone}
              </label>
              <input
                id="settings-phone"
                className="gov-input"
                type="tel"
                inputMode="numeric"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                data-ocid="settings.phone_input"
              />
            </div>
            <div>
              <label
                htmlFor="settings-village"
                style={{
                  display: "block",
                  fontWeight: 600,
                  marginBottom: "0.35rem",
                  fontSize: "0.875rem",
                }}
              >
                {t.village}
              </label>
              <input
                id="settings-village"
                className="gov-input"
                type="text"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                data-ocid="settings.village_input"
              />
            </div>
            <button
              type="button"
              className="btn-primary"
              onClick={handleSaveProfile}
              data-ocid="settings.save_profile_button"
            >
              {t.saveProfile}
            </button>
          </div>
        </div>

        {/* Language section */}
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "0.875rem",
            padding: "1.25rem",
            boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
          }}
        >
          <h3
            style={{
              margin: "0 0 1rem",
              fontSize: "1rem",
              fontWeight: 700,
              color: "#FF9933",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
            }}
          >
            🌐 {t.language}
          </h3>
          <div style={{ display: "flex" }}>
            <button
              type="button"
              className={`lang-btn ${lang === "en" ? "active" : ""}`}
              onClick={() => handleLangChange("en")}
              data-ocid="settings.language_english_toggle"
            >
              🇬🇧 {t.english}
            </button>
            <button
              type="button"
              className={`lang-btn ${lang === "hi" ? "active" : ""}`}
              onClick={() => handleLangChange("hi")}
              data-ocid="settings.language_hindi_toggle"
            >
              🇮🇳 {t.hindi}
            </button>
          </div>
        </div>

        {/* Sync section */}
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "0.875rem",
            padding: "1.25rem",
            boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
          }}
        >
          <h3
            style={{
              margin: "0 0 0.75rem",
              fontSize: "1rem",
              fontWeight: 700,
              color: "#FF9933",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
            }}
          >
            🔄 {t.syncSection}
          </h3>
          <p
            style={{ margin: "0 0 1rem", fontSize: "0.9rem", color: "#6C757D" }}
          >
            {unsyncedCount > 0
              ? t.pendingRecords.replace("{n}", String(unsyncedCount))
              : t.noPendingSync}
          </p>
          <button
            type="button"
            onClick={handleSync}
            disabled={isSyncing}
            data-ocid="settings.sync_button"
            style={{
              backgroundColor: isSyncing ? "#6C757D" : "#1976D2",
              color: "white",
              fontWeight: 700,
              fontSize: "1rem",
              padding: "0.875rem 1.25rem",
              borderRadius: "0.75rem",
              border: "none",
              cursor: isSyncing ? "not-allowed" : "pointer",
              minHeight: "52px",
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
            }}
          >
            {isSyncing ? (
              <>
                <span
                  style={{
                    display: "inline-block",
                    animation: "spin 1s linear infinite",
                  }}
                >
                  🔄
                </span>
                {lang === "hi" ? "सिंक हो रहा है..." : "Syncing..."}
              </>
            ) : (
              t.syncNow
            )}
          </button>
        </div>

        {/* Data management */}
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "0.875rem",
            padding: "1.25rem",
            boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
          }}
        >
          <h3
            style={{
              margin: "0 0 0.75rem",
              fontSize: "1rem",
              fontWeight: 700,
              color: "#DC3545",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
            }}
          >
            🗑️ {t.dataManagement}
          </h3>
          <AlertDialog open={clearOpen} onOpenChange={setClearOpen}>
            <AlertDialogTrigger asChild>
              <button
                type="button"
                data-ocid="settings.clear_data_button"
                style={{
                  backgroundColor: "#DC3545",
                  color: "white",
                  fontWeight: 700,
                  fontSize: "1rem",
                  padding: "0.875rem 1.25rem",
                  borderRadius: "0.75rem",
                  border: "none",
                  cursor: "pointer",
                  minHeight: "52px",
                  width: "100%",
                }}
              >
                {t.clearAllData}
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent data-ocid="settings.dialog">
              <AlertDialogHeader>
                <AlertDialogTitle>{t.clearConfirmTitle}</AlertDialogTitle>
                <AlertDialogDescription>
                  {t.clearConfirmDesc}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel data-ocid="settings.clear_cancel_button">
                  {t.cancel}
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleClearData}
                  data-ocid="settings.clear_confirm_button"
                  style={{ backgroundColor: "#DC3545", color: "white" }}
                >
                  {t.confirm}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        {/* About */}
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "0.875rem",
            padding: "1.25rem",
            boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>🏥</div>
          <h3
            style={{
              margin: "0 0 0.25rem",
              fontSize: "1.1rem",
              fontWeight: 700,
            }}
          >
            {t.version}
          </h3>
          <p style={{ color: "#6C757D", fontSize: "0.875rem", margin: 0 }}>
            {t.forAshaWorkers}
          </p>
          <div
            style={{
              marginTop: "1rem",
              height: "6px",
              borderRadius: "999px",
              background:
                "linear-gradient(90deg, #FF9933 33%, white 33%, white 66%, #138808 66%)",
            }}
          />
        </div>

        {/* Footer */}
        <div
          style={{
            textAlign: "center",
            fontSize: "0.8rem",
            color: "#9ca3af",
            padding: "0.5rem 0",
          }}
        >
          © {new Date().getFullYear()}. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "#FF9933" }}
          >
            caffeine.ai
          </a>
        </div>
      </main>
    </div>
  );
}

// ─── Root App ─────────────────────────────────────────────────────────────────

const DEFAULT_CHECKUP: CheckupState = {
  patientName: "",
  patientAge: "",
  patientType: null,
  symptoms: [],
  triageResult: null,
  instructions: [],
};

export default function App() {
  const [screen, setScreen] = useState<Screen>("splash");
  const [profile, setProfileState] = useState<AshaProfile | null>(null);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [checkup, setCheckup] = useState<CheckupState>(DEFAULT_CHECKUP);

  // On mount: load profile and assessments
  useEffect(() => {
    const p = getProfile();
    const a = getAssessments();
    setAssessments(a);

    // Show splash for 2 seconds
    const timer = setTimeout(() => {
      setProfileState(p);
      setScreen(p?.setupComplete ? "dashboard" : "login");
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  const lang: Language = profile?.language ?? "en";
  const t = translations[lang];

  function setProfile(p: AshaProfile) {
    setProfileState(p);
    saveProfile(p);
  }

  function setLang(l: Language) {
    if (profile) {
      const updated = { ...profile, language: l };
      setProfileState(updated);
      saveProfile(updated);
    }
  }

  function refreshAssessments() {
    setAssessments(getAssessments());
  }

  function updateCheckup(update: Partial<CheckupState>) {
    setCheckup((prev) => ({ ...prev, ...update }));
  }

  function handleLogin(p: AshaProfile) {
    setProfileState(p);
    setScreen("dashboard");
  }

  function handleNewCheckup() {
    setCheckup(DEFAULT_CHECKUP);
    setScreen("patientType");
  }

  function handlePatientNext() {
    setScreen("symptoms");
  }

  function handleCheckSymptoms() {
    if (!checkup.patientType) return;
    const { result, instructions } = calculateTriage(
      checkup.symptoms,
      checkup.patientType,
      lang,
    );
    updateCheckup({ triageResult: result, instructions });
    setScreen("result");
  }

  const contextValue: AppContextType = {
    profile,
    setProfile,
    lang,
    setLang,
    t,
    assessments,
    refreshAssessments,
  };

  // Render current screen
  function renderScreen() {
    switch (screen) {
      case "splash":
        return <SplashScreen />;

      case "login":
        return <LoginScreen onLogin={handleLogin} />;

      case "dashboard":
        return (
          <DashboardScreen
            onNewCheckup={handleNewCheckup}
            onHistory={() => setScreen("history")}
            onSettings={() => setScreen("settings")}
          />
        );

      case "patientType":
        return (
          <PatientTypeScreen
            checkup={checkup}
            onUpdate={updateCheckup}
            onNext={handlePatientNext}
            onBack={() => setScreen("dashboard")}
          />
        );

      case "symptoms":
        return (
          <SymptomsScreen
            checkup={checkup}
            onUpdate={updateCheckup}
            onCheck={handleCheckSymptoms}
            onBack={() => setScreen("patientType")}
          />
        );

      case "result":
        return (
          <ResultScreen
            checkup={checkup}
            onSaveNew={() => {
              setCheckup(DEFAULT_CHECKUP);
              setScreen("dashboard");
            }}
            onSaveHistory={() => setScreen("history")}
            onBack={() => setScreen("symptoms")}
          />
        );

      case "history":
        return <HistoryScreen onBack={() => setScreen("dashboard")} />;

      case "settings":
        return <SettingsScreen onBack={() => setScreen("dashboard")} />;

      default:
        return <SplashScreen />;
    }
  }

  return (
    <AppContext.Provider value={contextValue}>
      <div style={{ minHeight: "100vh", backgroundColor: "#F8F9FA" }}>
        {renderScreen()}
      </div>
      <Toaster position="top-center" richColors />
    </AppContext.Provider>
  );
}
