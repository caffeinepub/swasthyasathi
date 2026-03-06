# SwasthyaSathi

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Splash screen with app logo, "SwasthyaSathi" title, "ASHA Worker Assistant" subtitle
- Login screen: phone number entry, no OTP, saves locally
- Dashboard: welcome "Namaste, [name]", 3 big cards (New Checkup, History, Settings), sync status indicator
- Patient type selection: 4 cards (Pregnant Woman, Child under 5, Elderly 60+, Adult)
- Patient info form: name (text), age (number), patient type (radio)
- Symptoms checklist: 10 symptoms as toggle buttons with icons (Fever, Cough, Cold, Headache, Stomach Pain, Chest Pain, Bleeding, Breathing Difficulty, Vomiting, Skin Rash)
- Rule-based triage engine (pure frontend, no external API):
  - RED: Chest pain + Breathing difficulty | Severe bleeding | Unconsciousness | Seizures/fits | Severe abdominal pain in pregnancy
  - YELLOW: Fever + Cough/Cold | Diarrhea/Vomiting (no blood) | Mild injuries | Headache alone
  - GREEN: Mild cold | General weakness | Normal pregnancy checkup | Small cuts
- Result screen: large colored banner (RED/YELLOW/GREEN), symptom-specific instructions, "Save & New Checkup" button
- History screen: list of past assessments with date, patient type icon, color dot, filter tabs (All/Red/Yellow/Green), stats bar (Total | Emergencies | This month)
- Settings screen: ASHA profile (name, phone, village), language toggle (Hindi/English), Sync Now button, Clear All Data (with confirmation), About/Help section
- Bilingual support: Hindi and English for all labels, buttons, results; toggle in settings
- Offline-first: all data stored in localStorage/IndexedDB (browser equivalent of SQLite)
- Backend: stores anonymized sync records (symptom patterns + outcome, no names/villages)
- Sync status indicator on dashboard

### Modify
None (new project).

### Remove
None.

## Implementation Plan

**Backend (Motoko):**
- `SyncRecord`: { id, timestamp, patientType, symptoms: [Text], triageResult, ashaRegion (optional/anonymized) }
- `submitSyncBatch(records: [SyncRecord])`: accepts anonymized batch from frontend, stores for aggregate stats
- `getStats()`: returns aggregate counts (total, red, yellow, green) across all ASHAs
- No patient names or PII stored on backend

**Frontend:**
- AppContext: language (hi/en), ASHA profile, navigation state
- LocalDB service: localStorage wrapper for assessments + settings
- Triage engine: pure JS function, rule-based decision tree
- Screens: Splash, Login, Dashboard, PatientType, Symptoms, Result, History, Settings
- i18n dictionary: hi + en strings for all labels
- Sync service: batches unsynced records, POSTs to backend when online
- Design: saffron (#FF9933) primary, Indian green (#138808) secondary, high contrast, 16px+ fonts, large tap targets
