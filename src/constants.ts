import type { ShiftKey } from "./types/types.ts";

export const CONFIG = {
  SHIFT_KEYS: {
    NIGHT: "night" as ShiftKey,
    MORNING: "morning" as ShiftKey,
    EVENING: "evening" as ShiftKey,
  },
  SHIFT_NAMES_AR: {
    night: "آخر الليل",
    morning: "الصباح",
    evening: "أول الليل",
  },
  SHIFT_NAMES_EN: {
    night: "Night Shift",
    morning: "Morning Shift",
    evening: "Evening Shift",
  },
  SHIFT_ORDER: ["night", "morning", "evening"] as ShiftKey[],
  COUNTER_KEYS: ["concierges", "ratings", "maps", "mod"] as const,
  COUNTER_NAMES_AR: {
    concierges: "الكونسيرج",
    ratings: "التقييمات",
    maps: "الخرائط",
    mod: "لحظة اليوم",
  },
  FIREBASE_RTDB_ROOT_PATH: "marsadAppData_v1",
  FIREBASE_RTDB_COUNTRIES_PATH: "countries",
  FIREBASE_RTDB_REVIEWERS_PATH: "reviewers",
  FIREBASE_RTDB_LINKS_PATH: "links",
  FIREBASE_RTDB_LINK_CATEGORIES_PATH: "linkCategories",
  ITEMS_PER_PAGE_HISTORY: 3,
  DEFAULT_THEME: "dark",
  ADMIN_PASSWORD: import.meta.env.VITE_ADMIN_PASSWORD,
  CLOUDINARY_CLOUD_NAME: import.meta.env.VITE_CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_UPLOAD_PRESET: import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET,
} as const;
