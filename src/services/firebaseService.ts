import firebase from "firebase/compat/app";
import "firebase/compat/auth";
import "firebase/compat/database";
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
  type Auth,
} from "firebase/auth";
import {
  getDatabase,
  ref,
  get,
  set,
  push,
  remove,
  update,
  Database,
} from "firebase/database";

import type {
  AppState,
  CountryDefinition,
  CountryStat,
  HistoryDay,
  ShiftData,
  ShiftKey,
  Shifts,
  CounterKey,
  SessionHistory,
  HistoryShiftData,
  ReviewerDefinition,
  LinkItem,
  LinkCategory,
  Theme,
} from "../types/types.ts";
import { CONFIG } from "../constants.ts";

let app: firebase.app.App;
let auth: Auth;
let db: Database;

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

const getEmptyShiftData = (name: string): ShiftData => ({
  name,
  countries: [],
  concierges: 0,
  ratings: 0,
  maps: 0,
  mod: 0,
});

export const getDefaultAppState = (): AppState => ({
  currentShiftKey: "night",
  theme: "dark",
  dateFormat: "gregorian",
  shifts: {
    night: getEmptyShiftData("آخر الليل"),
    morning: getEmptyShiftData("الصباح"),
    evening: getEmptyShiftData("أول الليل"),
  },
  sessionHistory: {},
  allCountries: [],
  allReviewers: [],
  links: [],
  linkCategories: [],
  lastActivityTimestamp: new Date().toISOString(),
});

let firebaseInitializationPromise: Promise<void> | null = null;

export const initializeFirebase = () => {
  if (firebaseInitializationPromise) {
    return firebaseInitializationPromise;
  }

  firebaseInitializationPromise = new Promise<void>((resolve, reject) => {
    try {
      app = firebase.initializeApp(firebaseConfig);
      auth = getAuth(app);
      db = getDatabase(app);

      // Use a one-time listener to check for an existing user from a previous session
      const unsubscribe = onAuthStateChanged(auth, async (user) => {
        unsubscribe(); // Stop listening after the first check
        if (user) {
          resolve(); // A user is already available
        } else {
          // No user, so sign in anonymously
          try {
            await signInAnonymously(auth);
            resolve(); // Sign-in successful
          } catch (error) {
            console.error("Anonymous sign-in failed", error);
            reject(error);
          }
        }
      });
    } catch (e) {
      console.error("Firebase initialization failed", e);
      reject(e);
    }
  });

  return firebaseInitializationPromise;
};

export const loadInitialData = async (): Promise<AppState> => {
  try {
    const dataRef = ref(db, CONFIG.FIREBASE_RTDB_ROOT_PATH);
    const snapshot = await get(dataRef);
    if (snapshot.exists()) {
      const data = snapshot.val();
      const [countries, reviewers, links, linkCategories] = await Promise.all([
        loadCountries(),
        loadReviewers(),
        loadLinks(),
        loadLinkCategories(),
      ]);
      const completeShifts = {
        night: { ...getEmptyShiftData("آخر الليل"), ...data.shifts?.night },
        morning: { ...getEmptyShiftData("الصباح"), ...data.shifts?.morning },
        evening: { ...getEmptyShiftData("أول الليل"), ...data.shifts?.evening },
      };
      return {
        currentShiftKey: data.currentShiftKey || "night",
        theme: data.theme || "dark",
        dateFormat: data.dateFormat || "gregorian",
        shifts: completeShifts,
        sessionHistory: data.sessionHistory || {},
        allCountries: countries,
        allReviewers: reviewers,
        links: links,
        linkCategories: linkCategories,
        lastActivityTimestamp:
          data.lastActivityTimestamp || new Date().toISOString(),
      };
    } else {
      const defaultState = getDefaultAppState();
      await set(ref(db, CONFIG.FIREBASE_RTDB_ROOT_PATH), {
        ...defaultState,
        theme: undefined, // Don't save defaults if not present
        dateFormat: undefined,
        allCountries: undefined,
        allReviewers: undefined,
        links: undefined,
        linkCategories: undefined,
        lastActivityTimestamp: undefined,
      });
      return defaultState;
    }
  } catch (error) {
    console.error("Error loading initial data from Firebase:", error);
    throw error; // Rethrow to be caught by the caller
  }
};

export const loadCountries = async (): Promise<CountryDefinition[]> => {
  const countriesPath = `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/${CONFIG.FIREBASE_RTDB_COUNTRIES_PATH}`;
  const countriesRef = ref(db, countriesPath);
  const countriesSnapshot = await get(countriesRef);
  const countriesData = countriesSnapshot.val() || {};
  return Object.entries(countriesData)
    .map(([id, country]: [string, any]) => ({
      id,
      ...country,
    }))
    .sort((a, b) => a.arabicName.localeCompare(b.arabicName, "ar"));
};

export const loadReviewers = async (): Promise<ReviewerDefinition[]> => {
  const reviewersPath = `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/${CONFIG.FIREBASE_RTDB_REVIEWERS_PATH}`;
  const reviewersRef = ref(db, reviewersPath);
  const snapshot = await get(reviewersRef);
  const data = snapshot.val() || {};
  return Object.entries(data)
    .map(([id, reviewer]: [string, any]) => ({
      id,
      ...reviewer,
    }))
    .sort((a, b) => a.arabicName.localeCompare(b.arabicName, "ar"));
};

export const loadLinks = async (): Promise<LinkItem[]> => {
  const linksPath = `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/${CONFIG.FIREBASE_RTDB_LINKS_PATH}`;
  const linksRef = ref(db, linksPath);
  const snapshot = await get(linksRef);
  const data = snapshot.val() || {};
  return Object.entries(data).map(([id, link]: [string, any]) => ({
    id,
    ...link,
  }));
};

export const loadLinkCategories = async (): Promise<LinkCategory[]> => {
  const categoriesPath = `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/${CONFIG.FIREBASE_RTDB_LINK_CATEGORIES_PATH}`;
  const categoriesRef = ref(db, categoriesPath);
  const snapshot = await get(categoriesRef);
  const data = snapshot.val() || {};
  return Object.entries(data)
    .map(([id, category]: [string, any]) => ({
      id,
      ...category,
    }))
    .sort((a, b) => a.order - b.order);
};

// --- Update Functions ---

export const updateTheme = (theme: Theme) => {
  const themeRef = ref(db, `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/theme`);
  set(themeRef, theme);
};

export const updateDateFormat = (format: "gregorian" | "hijri") => {
  const formatRef = ref(db, `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/dateFormat`);
  set(formatRef, format);
};

export const updateCurrentShift = (shiftKey: ShiftKey) => {
  const shiftKeyRef = ref(
    db,
    `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/currentShiftKey`
  );
  set(shiftKeyRef, shiftKey);
};

export const setCounterValue = async (
  shiftKey: ShiftKey,
  counterKey: CounterKey,
  value: number
): Promise<string> => {
  const now = new Date().toISOString();
  const updates: { [key: string]: any } = {};
  updates[
    `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/shifts/${shiftKey}/${counterKey}`
  ] = value;
  updates[`${CONFIG.FIREBASE_RTDB_ROOT_PATH}/lastActivityTimestamp`] = now;
  await update(ref(db), updates);
  return now;
};

export const addOrUpdateCountry = async (
  shiftKey: ShiftKey,
  shiftData: ShiftData,
  name: string,
  visitors: number,
  allCountries: CountryDefinition[]
): Promise<{ updatedShift: ShiftData; timestamp: string } | null> => {
  if (!allCountries.some((c) => c.arabicName === name)) {
    return null; // Country doesn't exist
  }

  const newCountries = [...(shiftData.countries || [])];
  const existingIndex = newCountries.findIndex((c) => c.name === name);
  if (existingIndex > -1) {
    newCountries[existingIndex].visitors += visitors;
  } else {
    newCountries.push({ name, visitors });
  }
  newCountries.sort((a, b) => a.name.localeCompare(b.name, "ar"));

  const now = new Date().toISOString();
  const updatedShift = { ...shiftData, countries: newCountries };
  const updates: { [key: string]: any } = {};
  updates[`${CONFIG.FIREBASE_RTDB_ROOT_PATH}/shifts/${shiftKey}/countries`] =
    newCountries;
  updates[`${CONFIG.FIREBASE_RTDB_ROOT_PATH}/lastActivityTimestamp`] = now;
  await update(ref(db), updates);

  return { updatedShift, timestamp: now };
};

export const updateCountryVisitors = async (
  shiftKey: ShiftKey,
  newCountries: CountryStat[]
): Promise<string> => {
  const now = new Date().toISOString();
  const updates: { [key: string]: any } = {};
  updates[`${CONFIG.FIREBASE_RTDB_ROOT_PATH}/shifts/${shiftKey}/countries`] =
    newCountries;
  updates[`${CONFIG.FIREBASE_RTDB_ROOT_PATH}/lastActivityTimestamp`] = now;
  await update(ref(db), updates);
  return now;
};

export const deleteCountryFromShift = async (
  shiftKey: ShiftKey,
  newCountries: CountryStat[]
): Promise<string> => {
  const now = new Date().toISOString();
  const updates: { [key: string]: any } = {};
  updates[`${CONFIG.FIREBASE_RTDB_ROOT_PATH}/shifts/${shiftKey}/countries`] =
    newCountries;
  updates[`${CONFIG.FIREBASE_RTDB_ROOT_PATH}/lastActivityTimestamp`] = now;
  await update(ref(db), updates);
  return now;
};

export const clearAllShiftData = async (): Promise<{
  shifts: Shifts;
  timestamp: string;
}> => {
  const defaultShifts = getDefaultAppState().shifts;
  const timestamp = new Date().toISOString();
  const updates: { [key: string]: any } = {};
  updates[`${CONFIG.FIREBASE_RTDB_ROOT_PATH}/shifts`] = defaultShifts;
  updates[`${CONFIG.FIREBASE_RTDB_ROOT_PATH}/lastActivityTimestamp`] =
    timestamp;

  await update(ref(db), updates);
  return { shifts: defaultShifts, timestamp };
};

export const saveAllShiftsToHistory = async (
  shifts: Shifts,
  sessionHistory: SessionHistory,
  timestampToSave: string
): Promise<SessionHistory> => {
  // Create a date object. This object will be in the browser's local timezone.
  const date = new Date(timestampToSave);

  // Manually construct the YYYY-MM-DD string from local date parts to avoid timezone issues.
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const dateOfData = `${year}-${month}-${day}`;

  const historyShifts: { [key in ShiftKey]?: HistoryShiftData } = {};

  CONFIG.SHIFT_ORDER.forEach((key) => {
    const shiftData = shifts[key];
    const totalVisitors = (shiftData.countries || []).reduce(
      (sum, c) => sum + c.visitors,
      0
    );
    if (
      totalVisitors > 0 ||
      shiftData.concierges > 0 ||
      shiftData.ratings > 0 ||
      shiftData.maps > 0 ||
      shiftData.mod > 0
    ) {
      historyShifts[key] = { ...shiftData, totalVisitors };
    }
  });

  // If no shifts had any data, don't create a history entry for an empty day.
  if (Object.keys(historyShifts).length === 0) {
    return sessionHistory;
  }

  const allCountriesDay = Object.values(shifts)
    .flatMap((s) => s.countries || [])
    .reduce<Record<string, number>>((acc, curr) => {
      acc[curr.name] = (acc[curr.name] || 0) + curr.visitors;
      return acc;
    }, {});

  const dayTotal = {
    visitors: Object.values(historyShifts).reduce(
      (sum, s) => sum + (s.totalVisitors || 0),
      0
    ),
    concierges: Object.values(historyShifts).reduce(
      (sum, s) => sum + (s.concierges || 0),
      0
    ),
    ratings: Object.values(historyShifts).reduce(
      (sum, s) => sum + (s.ratings || 0),
      0
    ),
    maps: Object.values(historyShifts).reduce(
      (sum, s) => sum + (s.maps || 0),
      0
    ),
    mod: Object.values(historyShifts).reduce((sum, s) => sum + (s.mod || 0), 0),
    countries: Object.entries(allCountriesDay)
      .map(([name, visitors]) => ({ name, visitors }))
      .sort((a, b) => b.visitors - a.visitors),
  };

  const newHistoryDay: HistoryDay = {
    shifts: historyShifts,
    total: dayTotal,
    timestamp: new Date().toISOString(),
  };

  const updatedHistory = { ...sessionHistory, [dateOfData]: newHistoryDay };
  const historyDayRef = ref(
    db,
    `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/sessionHistory/${dateOfData}`
  );
  await set(historyDayRef, newHistoryDay);
  return updatedHistory;
};

export const deleteShiftFromHistory = async (
  dateKey: string,
  shiftKeyToDelete: ShiftKey,
  sessionHistory: SessionHistory
): Promise<SessionHistory> => {
  // Create a deep copy of the specific day's data to avoid mutating the Redux state directly.
  const historyDay = JSON.parse(JSON.stringify(sessionHistory[dateKey]));

  if (!historyDay) return sessionHistory;

  // Delete only the target shift
  if (historyDay.shifts[shiftKeyToDelete]) {
    delete historyDay.shifts[shiftKeyToDelete];
  }

  // Check if any shifts are left. If not, delete the entire day.
  if (Object.keys(historyDay.shifts).length === 0) {
    return deleteDayFromHistory(dateKey, sessionHistory);
  }

  // If shifts remain, recalculate the totals for the day.
  const remainingShifts = Object.values(historyDay.shifts).filter(
    (s): s is HistoryShiftData => !!s
  );

  const allCountriesDay = remainingShifts
    .flatMap((s) => s.countries || [])
    .reduce<Record<string, number>>((acc, curr) => {
      acc[curr.name] = (acc[curr.name] || 0) + curr.visitors;
      return acc;
    }, {});

  const dayTotal = {
    visitors: remainingShifts.reduce(
      (sum, s) => sum + (s.totalVisitors || 0),
      0
    ),
    concierges: remainingShifts.reduce(
      (sum, s) => sum + (s.concierges || 0),
      0
    ),
    ratings: remainingShifts.reduce((sum, s) => sum + (s.ratings || 0), 0),
    maps: remainingShifts.reduce((sum, s) => sum + (s.maps || 0), 0),
    mod: remainingShifts.reduce((sum, s) => sum + (s.mod || 0), 0),
    countries: Object.entries(allCountriesDay)
      .map(([name, visitors]) => ({ name, visitors }))
      .sort((a, b) => b.visitors - a.visitors),
  };

  historyDay.total = dayTotal;

  // Update Firebase with the modified day data.
  const historyDayRef = ref(
    db,
    `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/sessionHistory/${dateKey}`
  );
  await set(historyDayRef, historyDay);

  // Return a new sessionHistory object with the updated day.
  return { ...sessionHistory, [dateKey]: historyDay };
};

export const deleteDayFromHistory = async (
  dateKey: string,
  sessionHistory: SessionHistory
): Promise<SessionHistory> => {
  const updatedHistory = { ...sessionHistory };
  delete updatedHistory[dateKey];
  const dayRef = ref(
    db,
    `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/sessionHistory/${dateKey}`
  );
  await remove(dayRef);
  return updatedHistory;
};

export const deleteMultipleDaysFromHistory = async (
  dateKeys: string[],
  sessionHistory: SessionHistory
): Promise<SessionHistory> => {
  const updatedHistory = { ...sessionHistory };
  const updates: { [key: string]: null } = {};
  dateKeys.forEach((dateKey) => {
    delete updatedHistory[dateKey];
    updates[`${CONFIG.FIREBASE_RTDB_ROOT_PATH}/sessionHistory/${dateKey}`] =
      null;
  });

  await update(ref(db), updates);

  return updatedHistory;
};

export const addNewCountry = async (
  arabicName: string,
  englishName: string,
  allCountries: CountryDefinition[]
) => {
  const normalizedAr = arabicName.trim();
  const normalizedEn = englishName.trim();

  if (!normalizedAr || !normalizedEn) {
    return { success: false, error: "الأسماء العربية والإنجليزية مطلوبة." };
  }
  if (
    allCountries.some(
      (c) =>
        c.arabicName.toLowerCase() === normalizedAr.toLowerCase() ||
        c.englishName.toLowerCase() === normalizedEn.toLowerCase()
    )
  ) {
    return { success: false, error: `الدولة '${normalizedAr}' موجودة بالفعل.` };
  }

  try {
    const countriesRef = firebase
      .database()
      .ref(
        `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/${CONFIG.FIREBASE_RTDB_COUNTRIES_PATH}`
      );
    const newCountryRef = push(countriesRef);
    const newCountryData = {
      arabicName: normalizedAr,
      englishName: normalizedEn,
    };
    await set(newCountryRef, newCountryData);
    const newCountry = { id: newCountryRef.key!, ...newCountryData };
    return { success: true, newCountry };
  } catch (error) {
    console.error("Error adding new country to Firebase:", error);
    return { success: false, error: "فشل إضافة الدولة إلى قاعدة البيانات." };
  }
};

export const addNewReviewer = async (
  arabicName: string,
  englishName: string,
  allReviewers: ReviewerDefinition[]
) => {
  const normalizedAr = arabicName.trim();
  const normalizedEn = englishName.trim();

  if (!normalizedAr || !normalizedEn) {
    return { success: false, error: "الأسماء العربية والإنجليزية مطلوبة." };
  }
  if (
    allReviewers.some(
      (r) =>
        r.arabicName.toLowerCase() === normalizedAr.toLowerCase() ||
        r.englishName.toLowerCase() === normalizedEn.toLowerCase()
    )
  ) {
    return { success: false, error: `المراجع '${normalizedAr}' موجود بالفعل.` };
  }

  try {
    const reviewersRef = firebase
      .database()
      .ref(
        `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/${CONFIG.FIREBASE_RTDB_REVIEWERS_PATH}`
      );
    const newReviewerRef = push(reviewersRef);
    const newReviewerData = {
      arabicName: normalizedAr,
      englishName: normalizedEn,
    };
    await set(newReviewerRef, newReviewerData);
    const newReviewer = { id: newReviewerRef.key!, ...newReviewerData };
    return { success: true, newReviewer };
  } catch (error) {
    console.error("Error adding new reviewer to Firebase:", error);
    return { success: false, error: "فشل إضافة المراجع إلى قاعدة البيانات." };
  }
};

// --- Link Category Functions ---

export const addLinkCategory = async (
  name: string,
  order: number
): Promise<LinkCategory> => {
  const categoriesPath = `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/${CONFIG.FIREBASE_RTDB_LINK_CATEGORIES_PATH}`;
  const categoriesRef = ref(db, categoriesPath);
  const newCategoryRef = push(categoriesRef);
  const newCategoryData = { name, order };
  await set(newCategoryRef, newCategoryData);
  return { id: newCategoryRef.key!, ...newCategoryData };
};

export const updateLinkCategory = async (
  id: string,
  name: string
): Promise<void> => {
  const categoryPath = `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/${CONFIG.FIREBASE_RTDB_LINK_CATEGORIES_PATH}/${id}`;
  const categoryRef = ref(db, categoryPath);
  await update(categoryRef, { name });
};

export const deleteLinkCategory = async (id: string): Promise<void> => {
  const categoryPath = `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/${CONFIG.FIREBASE_RTDB_LINK_CATEGORIES_PATH}/${id}`;
  await remove(ref(db, categoryPath));
};

export const updateLinkCategoryOrder = async (
  updates: { id: string; order: number }[]
): Promise<void> => {
  const updateData: { [key: string]: any } = {};
  updates.forEach((item) => {
    updateData[
      `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/${CONFIG.FIREBASE_RTDB_LINK_CATEGORIES_PATH}/${item.id}/order`
    ] = item.order;
  });
  await update(ref(db), updateData);
};

// --- Link Functions ---

const uploadToCloudinary = async (base64Image: string): Promise<string> => {
  if (!CONFIG.CLOUDINARY_CLOUD_NAME || !CONFIG.CLOUDINARY_UPLOAD_PRESET) {
    const errorMessage =
      "Cloudinary configuration is missing. Check VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET in your .env file.";
    console.error(errorMessage);
    throw new Error(errorMessage);
  }
  const url = `https://api.cloudinary.com/v1_1/${CONFIG.CLOUDINARY_CLOUD_NAME}/image/upload`;
  const formData = new FormData();
  formData.append("file", base64Image);
  formData.append("upload_preset", CONFIG.CLOUDINARY_UPLOAD_PRESET);

  const response = await fetch(url, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(`Cloudinary upload failed: ${errorData.error.message}`);
  }

  const data = await response.json();
  return data.public_id;
};

export const addOrUpdateLink = async (
  linkData: Omit<LinkItem, "id" | "imagePublicId"> & {
    id?: string;
    imageToUpload?: string;
    imagePublicId?: string;
  }
): Promise<LinkItem> => {
  let imagePublicId = linkData.imagePublicId || "";
  if (linkData.imageToUpload) {
    imagePublicId = await uploadToCloudinary(linkData.imageToUpload);
  }

  const dataToSave = {
    name: linkData.name,
    url: linkData.url,
    categoryId: linkData.categoryId,
    imagePublicId,
  };

  const linksPath = `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/${CONFIG.FIREBASE_RTDB_LINKS_PATH}`;
  let linkRef;
  let linkId = linkData.id;

  if (linkId) {
    // Update
    linkRef = ref(db, `${linksPath}/${linkId}`);
    await set(linkRef, dataToSave);
  } else {
    // Add
    const newLinkRef = push(ref(db, linksPath));
    linkId = newLinkRef.key!;
    linkRef = newLinkRef;
    await set(linkRef, dataToSave);
  }

  return { id: linkId!, ...dataToSave };
};

export const deleteLink = async (id: string): Promise<void> => {
  // Note: This doesn't delete the image from Cloudinary as it's not secure from client-side.
  // The image will be orphaned.
  const linkPath = `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/${CONFIG.FIREBASE_RTDB_LINKS_PATH}/${id}`;
  await remove(ref(db, linkPath));
};
