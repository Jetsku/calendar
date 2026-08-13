export type Category = "school" | "guild" | "kvtmk";

export type ScheduleEvent = {
  id: string;
  day: string;
  date: string;
  start: string;
  calendarEnd: string;
  timeLabel: string;
  title: string;
  location?: string;
  category: Category;
  openEnded?: boolean;
};

export const scheduleMeta = {
  title: "SIK Orientation Week 2026",
  audience: "Master's and exchange students",
  timeZone: "Europe/Helsinki",
  calendarFileName: "sik-orientation-week-2026.ics",
  calendarSequence: 0,
  lastModifiedUtc: "20260813T093000Z",
} as const;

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

export const scheduleEvents: ScheduleEvent[] = [
  { id: "welcome-session", day: "monday", date: "2026-08-24", start: "10:30", calendarEnd: "12:30", timeLabel: "10:30–12:30", title: "Welcome session", location: "TU1, Maarintie 8", category: "school" },
  { id: "lunch-isos-monday", day: "monday", date: "2026-08-24", start: "12:30", calendarEnd: "13:30", timeLabel: "12:30–13:30", title: "Lunch with ISOs", location: "Maarintie 8", category: "guild" },
  { id: "frecycling-market", day: "monday", date: "2026-08-24", start: "13:30", calendarEnd: "14:30", timeLabel: "13:30–14:30", title: "fRecycling Market", location: "TUAS lobby, Maarintie 8", category: "school" },
  { id: "final-project", day: "monday", date: "2026-08-24", start: "14:30", calendarEnd: "15:00", timeLabel: "14:30–15:00", title: "Final Project (for 4 fuksis only)", location: "TUAS lobby", category: "school" },
  { id: "elec-guilds", day: "monday", date: "2026-08-24", start: "15:00", calendarEnd: "16:30", timeLabel: "15:00–16:30", title: "ELEC Guilds introduction", location: "TU2, Maarintie 8", category: "guild" },
  { id: "overall-gala", day: "monday", date: "2026-08-24", start: "16:30", calendarEnd: "20:00", timeLabel: "16:30 →", title: "Overall Gala & Varauksen Purku", location: "Smökki", category: "guild", openEnded: true },

  { id: "lunch-campus-tour", day: "tuesday", date: "2026-08-25", start: "11:00", calendarEnd: "13:00", timeLabel: "11:00–13:00", title: "Lunch with ISOs + Campus tour", category: "guild" },
  { id: "studias", day: "tuesday", date: "2026-08-25", start: "13:00", calendarEnd: "15:00", timeLabel: "13:00–15:00", title: "Studias", location: "U2, Otakaari 1", category: "school" },
  { id: "teekkari-life", day: "tuesday", date: "2026-08-25", start: "16:00", calendarEnd: "18:00", timeLabel: "16:00–18:00", title: "Teekkari Life Lecture", location: "A-Hall, Otakaari 1", category: "kvtmk" },
  { id: "siknik", day: "tuesday", date: "2026-08-25", start: "18:00", calendarEnd: "20:00", timeLabel: "18:00 →", title: "SIKnik", location: "Guild room, Maarintie 8", category: "guild", openEnded: true },

  { id: "settling-finland", day: "wednesday", date: "2026-08-26", start: "12:30", calendarEnd: "13:30", timeLabel: "12:30–13:30", title: "Settling in Finland", location: "A-Hall, Otakaari 1", category: "school" },
  { id: "finnish-living", day: "wednesday", date: "2026-08-26", start: "13:30", calendarEnd: "15:30", timeLabel: "13:30–15:30", title: "Finnish way of living", location: "A-Hall, Otakaari 1", category: "school" },
  { id: "otaorienteering", day: "wednesday", date: "2026-08-26", start: "16:00", calendarEnd: "19:00", timeLabel: "16:00 →", title: "OtaOrienteering", location: "Amphitheater, Alvari Square", category: "kvtmk", openEnded: true },

  { id: "exchange-session", day: "thursday", date: "2026-08-27", start: "10:00", calendarEnd: "11:00", timeLabel: "10:00–11:00", title: "How to make the most of your exchange", location: "U2, Otakaari 1", category: "school" },
  { id: "friending", day: "thursday", date: "2026-08-27", start: "11:00", calendarEnd: "12:00", timeLabel: "11:00–12:00", title: "Friending", location: "U2, Otakaari 1", category: "school" },
  { id: "welcome-fair", day: "thursday", date: "2026-08-27", start: "13:00", calendarEnd: "14:00", timeLabel: "13:00–14:00", title: "Welcome Fair", location: "Y Entrance Hall, Otakaari 1", category: "school" },
  { id: "better-student-life", day: "thursday", date: "2026-08-27", start: "15:00", calendarEnd: "16:00", timeLabel: "15:00–16:00", title: "Better student life at Aalto", location: "A-Hall, Otakaari 1", category: "school" },
  { id: "sik-as", day: "thursday", date: "2026-08-27", start: "16:00", calendarEnd: "19:00", timeLabel: "16:00 →", title: "SIK×AS fun", location: "Otaranta", category: "guild", openEnded: true },

  { id: "student-communities", day: "friday", date: "2026-08-28", start: "10:30", calendarEnd: "12:00", timeLabel: "10:30–12:00", title: "Student Communities", location: "TU2", category: "school" },
  { id: "feedback", day: "friday", date: "2026-08-28", start: "13:00", calendarEnd: "14:00", timeLabel: "13:00–14:00", title: "Feedback session", location: "Learning Hub, TUAS", category: "school" },
  { id: "tug-of-war", day: "friday", date: "2026-08-28", start: "14:00", calendarEnd: "16:30", timeLabel: "14:00–16:30", title: "Tug of War", location: "Ossinlampi", category: "guild" },
  { id: "free-time-isos", day: "friday", date: "2026-08-28", start: "16:30", calendarEnd: "18:00", timeLabel: "16:30–18:00", title: "Free time with ISOs", category: "guild" },
  { id: "kaukkarit", day: "friday", date: "2026-08-28", start: "18:00", calendarEnd: "21:00", timeLabel: "18:00 →", title: "Kaukkarit", location: "Smökki", category: "guild", openEnded: true },
];
