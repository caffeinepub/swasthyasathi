export type Language = "en" | "hi";

export interface Translations {
  // App
  appName: string;
  appTagline: string;

  // Login
  welcome: string;
  enterPhone: string;
  yourName: string;
  villageBock: string;
  startHelping: string;
  phoneRequired: string;
  nameRequired: string;
  phoneTenDigits: string;

  // Dashboard
  namaste: string;
  newCheckup: string;
  newCheckupSub: string;
  viewHistory: string;
  viewHistorySub: string;
  settings: string;
  settingsSub: string;
  onlineSynced: string;
  offlinePending: string;
  lastSynced: string;
  never: string;

  // Patient type
  selectPatientType: string;
  pregnantWoman: string;
  child: string;
  elderly: string;
  adult: string;
  patientName: string;
  patientNameOptional: string;
  age: string;
  next: string;
  selectType: string;

  // Symptoms
  selectSymptoms: string;
  selectAllApply: string;
  checkNow: string;
  noSymptomSelected: string;

  // Symptom names
  sym_fever: string;
  sym_cough: string;
  sym_cold: string;
  sym_headache: string;
  sym_stomach_pain: string;
  sym_chest_pain: string;
  sym_bleeding: string;
  sym_breathing: string;
  sym_vomiting: string;
  sym_skin_rash: string;
  sym_unconscious: string;
  sym_seizures: string;
  sym_weakness: string;

  // Results
  emergency: string;
  emergencyAction: string;
  treatable: string;
  treatableAction: string;
  homeCare: string;
  homeCareAction: string;
  symptomsDetected: string;
  instructions: string;
  saveNewCheckup: string;
  saveViewHistory: string;

  // History
  history: string;
  total: string;
  red: string;
  yellow: string;
  green: string;
  thisWeek: string;
  allFilter: string;
  symptoms: string;
  noHistoryYet: string;
  noHistoryDesc: string;
  view: string;

  // Settings
  profile: string;
  saveProfile: string;
  language: string;
  english: string;
  hindi: string;
  syncSection: string;
  syncStatus: string;
  pendingRecords: string;
  syncNow: string;
  syncSuccess: string;
  syncFailed: string;
  syncOffline: string;
  noPendingSync: string;
  dataManagement: string;
  clearAllData: string;
  clearConfirmTitle: string;
  clearConfirmDesc: string;
  confirm: string;
  cancel: string;
  about: string;
  version: string;
  forAshaWorkers: string;
  profileSaved: string;
  back: string;
  phone: string;
  village: string;

  // Instructions
  instr_chest_breathing: string;
  instr_bleeding: string;
  instr_unconscious: string;
  instr_seizures: string;
  instr_preg_stomach: string;
  instr_fever_cough: string;
  instr_vomiting: string;
  instr_headache: string;
  instr_cold: string;
  instr_weakness: string;
  instr_rash: string;
  instr_general_green: string;
}

const en: Translations = {
  appName: "SwasthyaSathi",
  appTagline: "ASHA Worker Assistant",

  welcome: "Welcome",
  enterPhone: "Enter your registered phone number",
  yourName: "Your name",
  villageBock: "Village / Block",
  startHelping: "Start Helping",
  phoneRequired: "Phone number is required",
  nameRequired: "Name is required",
  phoneTenDigits: "Enter a valid 10-digit phone number",

  namaste: "Namaste",
  newCheckup: "🩺 New Patient Checkup",
  newCheckupSub: "Check a new patient",
  viewHistory: "📋 View History",
  viewHistorySub: "Past assessments",
  settings: "⚙️ Settings",
  settingsSub: "Profile & preferences",
  onlineSynced: "🟢 Online · Synced",
  offlinePending: "🔴 Offline · {n} pending",
  lastSynced: "Last synced: {time}",
  never: "Never",

  selectPatientType: "Select Patient Type",
  pregnantWoman: "Pregnant Woman",
  child: "Child (under 5)",
  elderly: "Elderly (60+)",
  adult: "Adult",
  patientName: "Patient name",
  patientNameOptional: "Patient name (optional)",
  age: "Age",
  next: "Next: Select Symptoms",
  selectType: "Please select a patient type",

  selectSymptoms: "Select Symptoms",
  selectAllApply: "Select all symptoms that apply",
  checkNow: "Check Now",
  noSymptomSelected: "Please select at least one symptom",

  sym_fever: "Fever",
  sym_cough: "Cough",
  sym_cold: "Cold",
  sym_headache: "Headache",
  sym_stomach_pain: "Stomach Pain",
  sym_chest_pain: "Chest Pain",
  sym_bleeding: "Bleeding",
  sym_breathing: "Breathing Difficulty",
  sym_vomiting: "Vomiting",
  sym_skin_rash: "Skin Rash",
  sym_unconscious: "Unconsciousness",
  sym_seizures: "Seizures / Fits",
  sym_weakness: "General Weakness",

  emergency: "🚨 EMERGENCY",
  emergencyAction: "Rush to PHC / Hospital Immediately",
  treatable: "⚠️ ASHA Treatable",
  treatableAction: "Give ORS / Paracetamol, Monitor Closely",
  homeCare: "✅ Home Care",
  homeCareAction: "Rest, Fluids, Follow Up in 3 Days",
  symptomsDetected: "Symptoms detected",
  instructions: "Recommended Actions",
  saveNewCheckup: "Save & New Checkup",
  saveViewHistory: "Save & View History",

  history: "History",
  total: "Total",
  red: "Red",
  yellow: "Yellow",
  green: "Green",
  thisWeek: "This Week",
  allFilter: "All",
  symptoms: "symptoms",
  noHistoryYet: "No checkups yet",
  noHistoryDesc:
    "Patient checkups will appear here after you complete an assessment.",
  view: "View",

  profile: "Profile",
  saveProfile: "Save Profile",
  language: "Language",
  english: "English",
  hindi: "हिंदी",
  syncSection: "Data Sync",
  syncStatus: "Sync Status",
  pendingRecords: "{n} records pending sync",
  syncNow: "Sync Now",
  syncSuccess: "Data synced successfully!",
  syncFailed: "Sync failed. Try again.",
  syncOffline: "Cannot sync — you are offline.",
  noPendingSync: "All data is synced.",
  dataManagement: "Data Management",
  clearAllData: "Clear All Data",
  clearConfirmTitle: "Clear All Data?",
  clearConfirmDesc:
    "This will permanently delete all patient assessments and your profile. This cannot be undone.",
  confirm: "Yes, Clear Everything",
  cancel: "Cancel",
  about: "About",
  version: "SwasthyaSathi v1.0",
  forAshaWorkers: "For ASHA Workers · National Health Mission",
  profileSaved: "Profile saved successfully!",
  back: "Back",
  phone: "Phone Number",
  village: "Village / Block",

  instr_chest_breathing:
    "Do NOT delay — call ambulance (108) or arrange immediate transport to the nearest hospital.",
  instr_bleeding:
    "Apply firm pressure to wound. Keep patient calm. Rush to hospital immediately.",
  instr_unconscious:
    "Check breathing and pulse. Place in recovery position. Call 108 immediately.",
  instr_seizures:
    "Do not restrain patient. Clear the area. Time the seizure. Call 108.",
  instr_preg_stomach:
    "Severe abdominal pain in pregnancy is an emergency. Rush to hospital.",
  instr_fever_cough:
    "Give Paracetamol for fever. Plenty of fluids. Watch for 3 days. Return if worsens.",
  instr_vomiting:
    "Give ORS (Oral Rehydration Salts) in small frequent sips. Avoid solid food for a few hours.",
  instr_headache:
    "Rest in a quiet, dark room. Paracetamol if needed. Monitor for 24 hours.",
  instr_cold:
    "Steam inhalation, warm fluids, and rest. Honey for sore throat (adults only).",
  instr_weakness:
    "Ensure adequate nutrition, hydration, and rest. Follow up in 3 days.",
  instr_rash:
    "Do not scratch. Keep area clean and dry. Visit health center if spreading or itching.",
  instr_general_green:
    "Rest at home, drink plenty of fluids, and follow up in 3 days if symptoms continue.",
};

const hi: Translations = {
  appName: "स्वास्थ्यसाथी",
  appTagline: "आशा कार्यकर्ता सहायक",

  welcome: "स्वागत है",
  enterPhone: "अपना पंजीकृत फ़ोन नंबर दर्ज करें",
  yourName: "आपका नाम",
  villageBock: "गाँव / ब्लॉक",
  startHelping: "मदद शुरू करें",
  phoneRequired: "फ़ोन नंबर आवश्यक है",
  nameRequired: "नाम आवश्यक है",
  phoneTenDigits: "10 अंकों का सही फ़ोन नंबर दर्ज करें",

  namaste: "नमस्ते",
  newCheckup: "🩺 नया मरीज जाँचें",
  newCheckupSub: "नए मरीज की जाँच करें",
  viewHistory: "📋 इतिहास देखें",
  viewHistorySub: "पिछली जाँचें",
  settings: "⚙️ सेटिंग्स",
  settingsSub: "प्रोफ़ाइल और प्राथमिकताएं",
  onlineSynced: "🟢 ऑनलाइन · सिंक हो गया",
  offlinePending: "🔴 ऑफलाइन · {n} बाकी",
  lastSynced: "अंतिम सिंक: {time}",
  never: "कभी नहीं",

  selectPatientType: "मरीज का प्रकार चुनें",
  pregnantWoman: "गर्भवती महिला",
  child: "बच्चा (5 वर्ष से कम)",
  elderly: "बुजुर्ग (60+)",
  adult: "वयस्क",
  patientName: "मरीज का नाम",
  patientNameOptional: "मरीज का नाम (वैकल्पिक)",
  age: "उम्र",
  next: "आगे: लक्षण चुनें",
  selectType: "कृपया मरीज का प्रकार चुनें",

  selectSymptoms: "लक्षण चुनें",
  selectAllApply: "जो भी लक्षण हों वो सब चुनें",
  checkNow: "अभी जाँचें",
  noSymptomSelected: "कृपया कम से कम एक लक्षण चुनें",

  sym_fever: "बुखार",
  sym_cough: "खाँसी",
  sym_cold: "सर्दी-जुकाम",
  sym_headache: "सिरदर्द",
  sym_stomach_pain: "पेट दर्द",
  sym_chest_pain: "सीने में दर्द",
  sym_bleeding: "खून बहना",
  sym_breathing: "साँस लेने में तकलीफ",
  sym_vomiting: "उल्टी",
  sym_skin_rash: "त्वचा पर दाने",
  sym_unconscious: "बेहोशी",
  sym_seizures: "दौरे / मिर्गी",
  sym_weakness: "सामान्य कमज़ोरी",

  emergency: "🚨 आपातकाल",
  emergencyAction: "तुरंत PHC / अस्पताल जाएँ",
  treatable: "⚠️ इलाज संभव",
  treatableAction: "ORS / पैरासिटामोल दें, नज़र रखें",
  homeCare: "✅ घर पर देखभाल",
  homeCareAction: "आराम करें, पानी पिएँ, 3 दिन में देखें",
  symptomsDetected: "लक्षण पाए गए",
  instructions: "सुझाए गए कदम",
  saveNewCheckup: "सेव करें और नई जाँच",
  saveViewHistory: "सेव करें और इतिहास देखें",

  history: "इतिहास",
  total: "कुल",
  red: "लाल",
  yellow: "पीला",
  green: "हरा",
  thisWeek: "इस सप्ताह",
  allFilter: "सभी",
  symptoms: "लक्षण",
  noHistoryYet: "अभी कोई जाँच नहीं",
  noHistoryDesc: "जाँच पूरी करने के बाद यहाँ दिखेगी।",
  view: "देखें",

  profile: "प्रोफ़ाइल",
  saveProfile: "प्रोफ़ाइल सेव करें",
  language: "भाषा",
  english: "English",
  hindi: "हिंदी",
  syncSection: "डेटा सिंक",
  syncStatus: "सिंक स्थिति",
  pendingRecords: "{n} रिकॉर्ड सिंक बाकी",
  syncNow: "अभी सिंक करें",
  syncSuccess: "डेटा सफलतापूर्वक सिंक हो गया!",
  syncFailed: "सिंक विफल। फिर से कोशिश करें।",
  syncOffline: "सिंक नहीं हो सकता — आप ऑफलाइन हैं।",
  noPendingSync: "सभी डेटा सिंक हो गया है।",
  dataManagement: "डेटा प्रबंधन",
  clearAllData: "सभी डेटा हटाएँ",
  clearConfirmTitle: "सभी डेटा हटाएँ?",
  clearConfirmDesc:
    "यह सभी मरीज की जाँचें और आपकी प्रोफ़ाइल हमेशा के लिए हटा देगा। यह पूर्ववत नहीं किया जा सकता।",
  confirm: "हाँ, सब कुछ हटाएँ",
  cancel: "रद्द करें",
  about: "जानकारी",
  version: "स्वास्थ्यसाथी v1.0",
  forAshaWorkers: "आशा कार्यकर्ताओं के लिए · राष्ट्रीय स्वास्थ्य मिशन",
  profileSaved: "प्रोफ़ाइल सफलतापूर्वक सेव हो गई!",
  back: "वापस",
  phone: "फ़ोन नंबर",
  village: "गाँव / ब्लॉक",

  instr_chest_breathing:
    "देर न करें — एम्बुलेंस (108) बुलाएँ या तुरंत नजदीकी अस्पताल ले जाएँ।",
  instr_bleeding: "घाव पर दबाव डालें। मरीज को शांत रखें। तुरंत अस्पताल जाएँ।",
  instr_unconscious: "साँस और नाड़ी जाँचें। रिकवरी पोजिशन में रखें। तुरंत 108 पर कॉल करें।",
  instr_seizures:
    "मरीज को रोकें नहीं। जगह साफ करें। दौरे का समय नोट करें। 108 पर कॉल करें।",
  instr_preg_stomach: "गर्भावस्था में तीव्र पेट दर्द एक आपातकाल है। तुरंत अस्पताल जाएँ।",
  instr_fever_cough:
    "बुखार के लिए पैरासिटामोल दें। खूब पानी पिलाएँ। 3 दिन देखें। बिगड़े तो वापस आएँ।",
  instr_vomiting:
    "थोड़ी-थोड़ी देर में ORS (ओरल रिहाइड्रेशन सॉल्ट) पिलाएँ। कुछ घंटे ठोस खाना न दें।",
  instr_headache: "शांत, अंधेरे कमरे में आराम करें। ज़रूरत पड़े तो पैरासिटामोल दें। 24 घंटे देखें।",
  instr_cold: "भाप लें, गर्म पानी पिएँ, आराम करें। बड़ों को शहद दे सकते हैं।",
  instr_weakness: "पर्याप्त पोषण, पानी और आराम सुनिश्चित करें। 3 दिन में देखें।",
  instr_rash: "खुजाएँ नहीं। जगह साफ और सूखी रखें। फैले या खुजली हो तो स्वास्थ्य केंद्र जाएँ।",
  instr_general_green: "घर पर आराम करें, खूब पानी पिएँ, और 3 दिन में जाँच करें।",
};

export const translations: Record<Language, Translations> = { en, hi };
