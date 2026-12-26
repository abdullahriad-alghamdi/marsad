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
  confirmLabel?: string;
  onConfirm?: (value?: string | number) => void;
  data?:
    | LinkItem
    | CountryDefinition
    | ReviewerDefinition
    | { searchedName?: string }
    | { availableYears?: number[] }
    | { countries: CountryStat[]; title: string }
    | { link?: LinkItem }
    | Record<string, unknown>;
}

// Redux Store Types
export type AppStatus = "idle" | "loading" | "succeeded" | "failed";

export type Page = "dashboard" | "reports" | "links";

export interface AppSliceState extends AppState {
  status: AppStatus;
  error: string | null;
  currentPage: Page;
  pendingDeletions: string[];
}

// Header Component Props (used in App.tsx)
export interface HeaderProps {
  theme: Theme;
  onThemeToggle: () => void;
  onClockToggle: () => void;
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

// Signature Pad Types (used across components)
export type SignatureTool = "draw" | "text" | "eraser";
export type SignatureModalType = "text" | null;

export interface SignaturePadAdvancedRef {
  isEmpty: () => boolean;
  toDataURL: (type?: string, quality?: number) => string;
}

export interface SignaturePadAdvancedProps {
  value: string;
  onChange: (dataUrl: string) => void;
}

// Export Service Types
export interface PDFDocument {
  internal: {
    pageSize: {
      getWidth(): number;
      getHeight(): number;
    };
    getNumberOfPages(): number;
  };
  setFontSize(size: number): void;
  setTextColor(color: string): void;
  text(text: string, x: number, y: number, options?: { align?: string }): void;
  setDrawColor(color: string): void;
  line(x1: number, y1: number, x2: number, y2: number): void;
  addPage(): void;
  save(filename: string): void;
  setPage(page: number): void;
}

export interface ExcelCell {
  style: Record<string, unknown>;
}

export interface ShiftDataForExport {
  shiftNameEn: string;
  concierges: number;
  ratings: number;
  maps: number;
  mod: number;
  countries: Array<{
    name: string;
    visitors: number;
  }>;
  totalVisitors: number;
}

export interface CountryDataForExport {
  name: string;
  visitors: number;
}

export interface ShiftForPDF {
  nameEn: string;
  totalVisitors: number;
  concierges: number;
  ratings: number;
  maps: number;
  mod: number;
  countries: CountryDataForExport[];
}
