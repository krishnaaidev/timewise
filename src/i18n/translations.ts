export type LanguageCode =
  | 'en'
  | 'hi-en'
  | 'hi'
  | 'mr'
  | 'ta'
  | 'te'
  | 'bn'
  | 'gu'
  | 'kn'
  | 'ml'
  | 'pa'
  | 'ur';

export interface LanguageMeta {
  code: LanguageCode;
  name: string;
  nativeName: string;
  isRTL: boolean;
}

export const LANGUAGES: LanguageMeta[] = [
  { code: 'en', name: 'English', nativeName: 'English', isRTL: false },
  { code: 'hi-en', name: 'Hinglish', nativeName: 'Hinglish', isRTL: false },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', isRTL: false },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', isRTL: false },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', isRTL: false },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', isRTL: false },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', isRTL: false },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', isRTL: false },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', isRTL: false },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', isRTL: false },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', isRTL: false },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', isRTL: true },
];

export type TranslationKeys = {
  home: string;
  timetable: string;
  hourglass: string;
  aiAssistant: string;
  insights: string;
  profile: string;
  goodMorning: string;
  goodAfternoon: string;
  goodEvening: string;
  happeningNow: string;
  upNext: string;
  todayProgress: string;
  addSlot: string;
  startFocus: string;
  dayView: string;
  weekView: string;
  monthView: string;
  hourlyView: string;
  heatmapView: string;
  noClasses: string;
};

const BASE_EN: TranslationKeys = {
  home: 'Home',
  timetable: 'Timetable',
  hourglass: 'Hourglass',
  aiAssistant: 'AI Buddy',
  insights: 'Insights',
  profile: 'Profile',
  goodMorning: 'Good morning',
  goodAfternoon: 'Good afternoon',
  goodEvening: 'Good evening',
  happeningNow: 'HAPPENING NOW',
  upNext: 'UP NEXT',
  todayProgress: "TODAY'S SCHEDULE PROGRESS",
  addSlot: 'Add Slot',
  startFocus: 'Start Focus',
  dayView: 'Day',
  weekView: 'Week',
  monthView: 'Month',
  hourlyView: 'Hourly',
  heatmapView: 'Heatmap',
  noClasses: 'No Classes Scheduled',
};

export const TRANSLATIONS: Record<LanguageCode, TranslationKeys> = {
  en: BASE_EN,
  'hi-en': {
    ...BASE_EN,
    home: 'Home',
    timetable: 'Schedule',
    hourglass: 'Focus Timer',
    aiAssistant: 'AI Dost',
    insights: 'Analytics',
    goodMorning: 'Subah bakhair',
    goodAfternoon: 'Namaste',
    goodEvening: 'Shubh sandhya',
    happeningNow: 'ABHI CHAL RAHA HAI',
    upNext: 'AGLI CLASS',
    todayProgress: 'AAJ KA PROGRESS',
    addSlot: 'Slot Jodein',
    startFocus: 'Focus Shuru Karein',
    noClasses: 'Aaj Koi Class Nahi Hai',
  },
  hi: {
    ...BASE_EN,
    home: 'होम',
    timetable: 'समय सारिणी',
    hourglass: 'फोकस',
    aiAssistant: 'एआई मित्र',
    insights: 'आंकड़े',
    profile: 'प्रोफ़ाइल',
    goodMorning: 'सुप्रभात',
    goodAfternoon: 'नमस्कार',
    goodEvening: 'शुभ संध्या',
    happeningNow: 'अभी चल रहा है',
    upNext: 'अगला सत्र',
    todayProgress: 'आज की प्रगति',
    addSlot: 'स्लॉट जोड़ें',
    startFocus: 'फोकस शुरू करें',
    dayView: 'दिन',
    weekView: 'सप्ताह',
    monthView: 'महीना',
    noClasses: 'आज कोई कक्षा नहीं है',
  },
  mr: {
    ...BASE_EN,
    home: 'मुख्यपृष्ठ',
    timetable: 'वेळापत्रक',
    hourglass: 'फोकस',
    profile: 'प्रोफाइल',
    goodMorning: 'सुप्रभात',
    goodAfternoon: 'नमस्कार',
    goodEvening: 'शुभ संध्या',
    todayProgress: 'आजची प्रगती',
    addSlot: 'स्लॉट जोडा',
  },
  ta: {
    ...BASE_EN,
    home: 'முகப்பு',
    timetable: 'கால அட்டவணை',
    hourglass: 'கவனம்',
    profile: 'சுயவிவரம்',
    goodMorning: 'காலை வணக்கம்',
    goodAfternoon: 'மதிய வணக்கம்',
    goodEvening: 'மாலை வணக்கம்',
  },
  te: {
    ...BASE_EN,
    home: 'హోమ్',
    timetable: 'టైమ్‌టేబుల్',
    hourglass: 'ఫోకస్',
    profile: 'ప్రొఫైల్',
    goodMorning: 'శుభోదయం',
    goodAfternoon: 'శుభ మధ్యాహ్నం',
    goodEvening: 'శుభ సాయంత్రం',
  },
  bn: {
    ...BASE_EN,
    home: 'হোম',
    timetable: 'সময়সূচী',
    hourglass: 'ফোকাস',
    profile: 'প্রোফাইল',
    goodMorning: 'সুপ্রভাত',
    goodAfternoon: 'শুভ অপরাহ্ণ',
    goodEvening: 'শুভ সন্ধ্যা',
  },
  gu: {
    ...BASE_EN,
    home: 'હોમ',
    timetable: 'સમયપત્રક',
    hourglass: 'ફોકસ',
    profile: 'પ્રોફાઇલ',
    goodMorning: 'સુપ્રભાત',
  },
  kn: {
    ...BASE_EN,
    home: 'ಮುಖಪುಟ',
    timetable: 'ವೇಳಾಪಟ್ಟಿ',
    hourglass: 'ಫೋಕಸ್',
    profile: 'ಪ್ರೊಫೈಲ್',
    goodMorning: 'ಶುಭೋದಯ',
  },
  ml: {
    ...BASE_EN,
    home: 'ഹോം',
    timetable: 'ടൈംടേബിൾ',
    hourglass: 'ഫോക്കസ്',
    profile: 'പ്രൊഫൈൽ',
    goodMorning: 'സുപ്രഭാതം',
  },
  pa: {
    ...BASE_EN,
    home: 'ਹੋਮ',
    timetable: 'ਸਮਾਂ ਸਾਰਣੀ',
    hourglass: 'ਫੋਕਸ',
    profile: 'ਪ੍ਰੋਫਾਈਲ',
    goodMorning: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ',
  },
  ur: {
    ...BASE_EN,
    home: 'ہوم',
    timetable: 'ٹائم ٹیبل',
    hourglass: 'فوکس',
    aiAssistant: 'اے آئی دوست',
    insights: 'تجزیہ',
    profile: 'پروفائل',
    goodMorning: 'صبح بخیر',
    goodAfternoon: 'آداب',
    goodEvening: 'شام بخیر',
    happeningNow: 'ابھی جاری ہے',
    upNext: 'اگلی کلاس',
    todayProgress: 'آج کی پیشرفت',
    addSlot: 'سلاٹ شامل کریں',
    startFocus: 'فوکس شروع کریں',
    dayView: 'دن',
    weekView: 'ہفتہ',
    monthView: 'مہینہ',
    noClasses: 'آج کوئی کلاس نہیں ہے',
  },
};
