export interface CountryDefinition {
  id: string;
  arabicName: string;
  englishName: string;
}

export interface ReviewerDefinition {
  id: string;
  arabicName: string;
  englishName: string;
}

export interface CountryStat {
  name: string;
  visitors: number;
}

export type CounterKey = "concierges" | "ratings" | "maps" | "mod";

export interface ShiftData {
  name: string;
  countries: CountryStat[];
  concierges: number;
  ratings: number;
  maps: number;
  mod: number;
}

export interface Shifts {
  night: ShiftData;
  morning: ShiftData;
  evening: ShiftData;
}

export type ShiftKey = keyof Shifts;

export interface HistoryShiftData extends ShiftData {
  totalVisitors: number;
}

export interface DayTotal {
  visitors: number;
  concierges: number;
  ratings: number;
  maps: number;
  mod: number;
  countries: CountryStat[];
}

export interface HistoryDay {
  shifts: { [key in ShiftKey]?: HistoryShiftData };
  total: DayTotal;
  timestamp: string;
}

export interface SessionHistory {
  [dateKey: string]: HistoryDay;
}

export type Theme = "light" | "dark";

export interface LinkCategory {
  id: string;
  name: string;
  order: number;
}

export interface LinkItem {
  id: string;
  name: string;
  url: string;
  imagePublicId: string;
  categoryId: string;
}

export interface AppState {
  currentShiftKey: ShiftKey;
  theme: Theme;
  dateFormat: "gregorian" | "hijri";
  shifts: Shifts;
  sessionHistory: SessionHistory;
  allCountries: CountryDefinition[];
  allReviewers: ReviewerDefinition[];
  links: LinkItem[];
  linkCategories: LinkCategory[];
  lastActivityTimestamp: string;
}

export type ModalType =
  | "alert"
  | "confirm"
  | "addCountry"
  | "addReviewer"
  | "deleteMonth"
  | "passwordPrompt"
  | "showCountries"
  | "addEditLink"
  | "manageCategories"
  | null;

export interface ModalState {
  type: ModalType;
  message?: string;
  onConfirm?: (value?: any) => void;
  data?: any;
}
