export type Category = "school" | "guild" | "kvtmk";
export type Audience = "exchange" | "master";

export type ScheduleEvent = {
  id: string;
  day: string;
  date: string;
  start: string;
  calendarEnd: string;
  timeLabel: string;
  title: string;
  location?: string;
  showLocation?: boolean;
  showFullTitle?: boolean;
  category: Category;
  note?: string;
  openEnded?: boolean;
};

export const scheduleMeta = {
  title: "SIK Orientation Week 2026",
  timeZone: "Europe/Helsinki",
  calendarFileName: "sik-orientation-week-2026.ics",
  calendarSequence: 7,
  lastModifiedUtc: "20260813T113855Z",
} as const;

export const audienceNames: Record<Audience, string> = {
  exchange: "Exchange students",
  master: "Master’s students",
};

export const scheduleDays = [
  { key: "monday", short: "Mon", date: "24", full: "Monday" },
  { key: "tuesday", short: "Tue", date: "25", full: "Tuesday" },
  { key: "wednesday", short: "Wed", date: "26", full: "Wednesday" },
  { key: "thursday", short: "Thu", date: "27", full: "Thursday" },
  { key: "friday", short: "Fri", date: "28", full: "Friday" },
] as const;

export const categoryNames: Record<Category, string> = {
  school: "School",
  guild: "Guild",
  kvtmk: "KVTMK",
};

const exchangeEvents: ScheduleEvent[] = [
  { id: "welcome-session", day: "monday", date: "2026-08-24", start: "10:30", calendarEnd: "12:00", timeLabel: "10:30–12:00", title: "Welcome session", location: "TU1, Maarintie 8", category: "school" },
  { id: "lunch-isos-monday", day: "monday", date: "2026-08-24", start: "12:00", calendarEnd: "14:00", timeLabel: "12:00–14:00", title: "Lunch with ISOs (paid)", location: "Maarintie 8", category: "guild" },
  { id: "frecycling-market", day: "monday", date: "2026-08-24", start: "13:30", calendarEnd: "14:00", timeLabel: "13:30–14:00", title: "fRecycling Market", location: "TUAS lobby, Maarintie 8", category: "school" },
  { id: "final-project", day: "monday", date: "2026-08-24", start: "14:00", calendarEnd: "14:30", timeLabel: "14:00–14:30", title: "Final Project (for 4 fuksis only)", location: "TUAS lobby", category: "school" },
  { id: "elec-guilds", day: "monday", date: "2026-08-24", start: "14:45", calendarEnd: "16:00", timeLabel: "14:45–16:00", title: "Student Guilds in ELEC", location: "TU2", showLocation: true, category: "guild" },
  { id: "overall-gala", day: "monday", date: "2026-08-24", start: "16:00", calendarEnd: "20:00", timeLabel: "16:00 →", title: "Overall Gala & Varauksen Purku", location: "Smökki", category: "guild", openEnded: true },

  { id: "lunch-campus-tour", day: "tuesday", date: "2026-08-25", start: "11:00", calendarEnd: "13:00", timeLabel: "11:00–13:00", title: "Lunch with ISOs + Campus tour", category: "guild" },
  { id: "studias", day: "tuesday", date: "2026-08-25", start: "13:00", calendarEnd: "15:00", timeLabel: "13:00–15:00", title: "Studies", location: "U2, Otakaari 1", category: "school" },
  { id: "teekkari-life", day: "tuesday", date: "2026-08-25", start: "16:15", calendarEnd: "17:15", timeLabel: "16:15–17:15", title: "Teekkari Life Lecture", location: "Hall A, Otakaari 1", showLocation: true, category: "kvtmk" },
  { id: "siknik", day: "tuesday", date: "2026-08-25", start: "17:15", calendarEnd: "20:00", timeLabel: "17:15 →", title: "SIKnik", location: "Guild room, Maarintie 8", category: "guild", openEnded: true },

  { id: "settling-finland", day: "wednesday", date: "2026-08-26", start: "12:30", calendarEnd: "13:30", timeLabel: "12:30–13:30", title: "Settling in Finland", location: "A-Hall, Otakaari 1", category: "school" },
  { id: "finnish-living", day: "wednesday", date: "2026-08-26", start: "13:45", calendarEnd: "15:15", timeLabel: "13:45–15:15", title: "Finnish way of living", location: "A-Hall, Otakaari 1", category: "school" },
  { id: "otaorienteering", day: "wednesday", date: "2026-08-26", start: "16:00", calendarEnd: "19:00", timeLabel: "16:00 →", title: "OtaOrienteering", location: "Amphitheater, Alvari Square", category: "kvtmk", openEnded: true },

  { id: "exchange-session", day: "thursday", date: "2026-08-27", start: "10:00", calendarEnd: "11:00", timeLabel: "10:00–11:00", title: "How to make the most of your exchange", location: "U2, Otakaari 1", category: "school" },
  { id: "friending", day: "thursday", date: "2026-08-27", start: "11:00", calendarEnd: "12:00", timeLabel: "11:00–12:00", title: "Friendling", location: "U2, Otakaari 1", category: "school" },
  { id: "lunch-break-thursday", day: "thursday", date: "2026-08-27", start: "12:00", calendarEnd: "14:30", timeLabel: "12:00–14:30", title: "Lunch break", category: "school" },
  { id: "welcome-fair", day: "thursday", date: "2026-08-27", start: "12:00", calendarEnd: "15:00", timeLabel: "12:00–15:00", title: "Welcome Fair", location: "Undergraduate Centre lobby", category: "school" },
  { id: "better-student-life", day: "thursday", date: "2026-08-27", start: "14:30", calendarEnd: "15:30", timeLabel: "14:30–15:30", title: "Better student life at Aalto", location: "A-Hall, Otakaari 1", category: "school" },
  { id: "sik-as", day: "thursday", date: "2026-08-27", start: "16:00", calendarEnd: "19:00", timeLabel: "16:00 →", title: "SIK×AS fun", location: "Otaranta", category: "guild", openEnded: true },

  { id: "student-communities", day: "friday", date: "2026-08-28", start: "10:30", calendarEnd: "12:00", timeLabel: "10:30–12:00", title: "Student Communities", location: "TU2", category: "school" },
  { id: "feedback", day: "friday", date: "2026-08-28", start: "13:00", calendarEnd: "14:00", timeLabel: "13:00–14:00", title: "Feedback session", location: "Learning Hub", category: "school" },
  { id: "tug-of-war", day: "friday", date: "2026-08-28", start: "14:00", calendarEnd: "16:00", timeLabel: "14:00–16:00", title: "Tug of War", location: "Ossinlampi", category: "guild" },
  { id: "free-time-isos", day: "friday", date: "2026-08-28", start: "16:00", calendarEnd: "18:00", timeLabel: "16:00–18:00", title: "Free time with ISOs", category: "guild" },
  { id: "kaukkarit", day: "friday", date: "2026-08-28", start: "18:00", calendarEnd: "21:00", timeLabel: "18:00 →", title: "Kaukkarit", location: "Smökki", category: "guild", openEnded: true },
];

const masterEvents: ScheduleEvent[] = [
  { id: "master-welcome-elec", day: "monday", date: "2026-08-24", start: "10:30", calendarEnd: "11:30", timeLabel: "10:30–11:30", title: "Welcome to ELEC", location: "TU2, Maarintie 8", showLocation: true, category: "school" },
  { id: "master-lunch-isos-monday", day: "monday", date: "2026-08-24", start: "11:30", calendarEnd: "13:00", timeLabel: "11:30–13:00", title: "Lunch with ISOs", location: "Maarintie 8", category: "guild" },
  { id: "master-studying-aalto", day: "monday", date: "2026-08-24", start: "13:00", calendarEnd: "14:30", timeLabel: "13:00–14:30", title: "Studying at Aalto", location: "TU2 / AS1, Maarintie 8", category: "school", note: "MSc: 13:00–16:00 at TU2. Joint MSc: 13:00–14:30 at AS1." },
  { id: "master-elec-guilds", day: "monday", date: "2026-08-24", start: "14:45", calendarEnd: "16:00", timeLabel: "14:45–16:00", title: "Student Guilds in ELEC", location: "TU2", showLocation: true, category: "guild" },
  { id: "master-overall-gala", day: "monday", date: "2026-08-24", start: "16:00", calendarEnd: "20:00", timeLabel: "16:00 →", title: "Overall Gala & Varauksen Purku", location: "Smökki", category: "guild", openEnded: true },

  { id: "master-programme-welcome", day: "tuesday", date: "2026-08-25", start: "09:30", calendarEnd: "10:30", timeLabel: "09:30–10:30", title: "Programme welcome session", location: "Various places", category: "school" },
  { id: "master-lunch-campus-tour", day: "tuesday", date: "2026-08-25", start: "10:30", calendarEnd: "13:00", timeLabel: "10:30–13:00", title: "Lunch and campus tour with ISOs", location: "Otaniemi", category: "guild" },
  { id: "master-registration-clinic-1", day: "tuesday", date: "2026-08-25", start: "13:00", calendarEnd: "14:15", timeLabel: "13:00–14:15", title: "Study plan and course registration clinic 1", location: "Various places", category: "school" },
  { id: "master-registration-clinic-2", day: "tuesday", date: "2026-08-25", start: "14:30", calendarEnd: "15:45", timeLabel: "14:30–15:45", title: "Study plan and course registration clinic 2", location: "Various places", category: "school" },
  { id: "master-teekkari-life", day: "tuesday", date: "2026-08-25", start: "16:15", calendarEnd: "17:15", timeLabel: "16:15–17:15", title: "Teekkari Life Lecture", location: "Hall A, Otakaari 1", showLocation: true, category: "kvtmk" },
  { id: "master-siknik", day: "tuesday", date: "2026-08-25", start: "17:15", calendarEnd: "20:00", timeLabel: "17:15 →", title: "SIKnik", location: "Guild room, Maarintie 8", category: "guild", openEnded: true },

  { id: "master-registration-clinic-3", day: "wednesday", date: "2026-08-26", start: "12:00", calendarEnd: "13:00", timeLabel: "12:00–13:00", title: "Study plan and course registration clinic 3", location: "Online", category: "school", note: "For those not in Finland" },
  { id: "master-ayy-msc", day: "wednesday", date: "2026-08-26", start: "13:00", calendarEnd: "13:30", timeLabel: "13:00–13:30", title: "AYY for MSc students", location: "AS2, Maarintie 8", category: "school" },
  { id: "master-academic-integrity", day: "wednesday", date: "2026-08-26", start: "13:45", calendarEnd: "15:45", timeLabel: "13:45–15:45", title: "Display your academic integrity and intelligence", location: "AS2", category: "school" },
  { id: "master-otaorienteering", day: "wednesday", date: "2026-08-26", start: "17:00", calendarEnd: "20:00", timeLabel: "17:00 →", title: "OtaOrienteering", location: "Amphitheater, Otakaari 1", category: "kvtmk", openEnded: true },

  { id: "master-registration-clinic-4", day: "thursday", date: "2026-08-27", start: "09:00", calendarEnd: "10:30", timeLabel: "09:00–10:30", title: "Study plan and course registration clinic 4", location: "TU3, Maarintie 8", category: "school" },
  { id: "master-welcome-fair", day: "thursday", date: "2026-08-27", start: "10:30", calendarEnd: "12:30", timeLabel: "10:30–12:30", title: "Aalto Welcome Fair", location: "Otakaari 1", category: "school" },
  { id: "master-better-student-life", day: "thursday", date: "2026-08-27", start: "12:30", calendarEnd: "14:00", timeLabel: "12:30–14:00", title: "Better student life at Aalto", location: "Hall A, Otakaari 1", category: "school" },
  { id: "master-online-campus-tour", day: "thursday", date: "2026-08-27", start: "14:00", calendarEnd: "15:00", timeLabel: "14:00–15:00", title: "Online campus tour", location: "Online", category: "school" },
  { id: "master-aalto-bsc-info", day: "thursday", date: "2026-08-27", start: "16:00", calendarEnd: "16:45", timeLabel: "16:00–16:45", title: "Info session for Aalto BSc graduates", location: "Online", showFullTitle: true, category: "school", note: "For Aalto BSc graduates" },
  { id: "master-sik-as", day: "thursday", date: "2026-08-27", start: "16:00", calendarEnd: "17:00", timeLabel: "16:00–17:00", title: "SIK×AS fun", location: "Otaniemi", category: "guild" },

  { id: "master-lunch-isos-friday", day: "friday", date: "2026-08-28", start: "10:30", calendarEnd: "11:30", timeLabel: "10:30–11:30", title: "Lunch with ISOs", location: "Otaniemi", category: "guild" },
  { id: "master-tuition-scholarships", day: "friday", date: "2026-08-28", start: "12:00", calendarEnd: "12:45", timeLabel: "12:00–12:45", title: "Info on tuition fees and scholarships", location: "AS1, Maarintie 8", category: "school", note: "Not for CoDaS students" },
  { id: "master-feedback", day: "friday", date: "2026-08-28", start: "13:00", calendarEnd: "14:00", timeLabel: "13:00–14:00", title: "Feedback session", location: "Learning Hub Atrium, Maarintie 8", category: "school" },
  { id: "master-tug-of-war", day: "friday", date: "2026-08-28", start: "14:00", calendarEnd: "16:00", timeLabel: "14:00–16:00", title: "Tug of War", location: "Ossinlampi", category: "guild" },
  { id: "master-free-time-isos", day: "friday", date: "2026-08-28", start: "16:30", calendarEnd: "18:00", timeLabel: "16:30–18:00", title: "Free time with ISOs", category: "guild" },
  { id: "master-kaukkarit", day: "friday", date: "2026-08-28", start: "18:00", calendarEnd: "21:00", timeLabel: "18:00 →", title: "Kaukkarit", location: "Smökki", category: "guild", openEnded: true },
];

export const scheduleByAudience: Record<Audience, ScheduleEvent[]> = {
  exchange: exchangeEvents,
  master: masterEvents,
};
