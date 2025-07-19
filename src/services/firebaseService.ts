import { initializeApp, FirebaseApp } from "firebase/app"; // Changed to modular initializeApp
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
  Auth,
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
  DatabaseReference, // Explicitly import DatabaseReference for clarity
} from "firebase/database";

import {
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
} from "../types.ts";
import { CONFIG } from "../constants.ts";

let app: FirebaseApp; // Changed type to FirebaseApp from modular SDK
let auth: Auth;
let db: Database;

const firebaseConfig = {
  apiKey: "AIzaSyBsuzm0IE2nBW7vOl1YM94q1TxwZIyaaJ8",
  authDomain: "marsaddb.firebaseapp.com",
  databaseURL:
    "https://marsaddb-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "marsaddb",
  storageBucket: "marsaddb.firebasestorage.app",
  messagingSenderId: "110962061467",
  appId: "1:110962061467:web:aa4a19d9034852611d163e",
  measurementId: "G-KJRX070Z15",

  // apiKey: "AIzaSyDry4eRfZwfekJeBKGekEgc6KKSj-nw7Bk",
  // authDomain: "test-9badd.firebaseapp.com",
  // databaseURL: "https://test-9badd-default-rtdb.firebaseio.com",
  // projectId: "test-9badd",
  // storageBucket: "test-9badd.firebasestorage.app",
  // messagingSenderId: "539117389153",
  // appId: "1:539117389153:web:67741df4eef8517951b120",
  // measurementId: "G-0EDYH8C7H7",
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
});

let firebaseInitializationPromise: Promise<void> | null = null;

export const initializeFirebase = () => {
  if (firebaseInitializationPromise) {
    return firebaseInitializationPromise;
  }

  firebaseInitializationPromise = new Promise<void>((resolve, reject) => {
    try {
      // Use modular initializeApp
      app = initializeApp(firebaseConfig);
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
        night: data.shifts?.night || getEmptyShiftData("آخر الليل"),
        morning: data.shifts?.morning || getEmptyShiftData("الصباح"),
        evening: data.shifts?.evening || getEmptyShiftData("أول الليل"),
      };
      return {
        currentShiftKey: data.currentShiftKey || "night",
        theme: data.theme || "dark",
        shifts: completeShifts,
        sessionHistory: data.sessionHistory || {},
        allCountries: countries,
        allReviewers: reviewers,
        links: links,
        linkCategories: linkCategories,
      };
    } else {
      const defaultState = getDefaultAppState();
      await set(ref(db, CONFIG.FIREBASE_RTDB_ROOT_PATH), {
        ...defaultState,
        allCountries: undefined,
        allReviewers: undefined,
        links: undefined,
        linkCategories: undefined,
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

export const updateTheme = (theme: "light" | "dark") => {
  const themeRef = ref(db, `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/theme`);
  set(themeRef, theme);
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
) => {
  const counterRef = ref(
    db,
    `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/shifts/${shiftKey}/${counterKey}`
  );
  await set(counterRef, value);
};

export const addOrUpdateCountry = async (
  shiftKey: ShiftKey,
  shiftData: ShiftData,
  name: string,
  visitors: number,
  allCountries: CountryDefinition[]
): Promise<ShiftData | null> => {
  if (!allCountries.some((c) => c.arabicName === name)) {
    return null; // Country doesn't exist
  }

  const newCountries = [...shiftData.countries];
  const existingIndex = newCountries.findIndex((c) => c.name === name);
  if (existingIndex > -1) {
    newCountries[existingIndex].visitors += visitors;
  } else {
    newCountries.push({ name, visitors });
  }
  newCountries.sort((a, b) => b.visitors - a.visitors);

  const updatedShift = { ...shiftData, countries: newCountries };
  const countriesRef = ref(
    db,
    `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/shifts/${shiftKey}/countries`
  );
  await set(countriesRef, newCountries);
  return updatedShift;
};

export const updateCountryVisitors = async (
  shiftKey: ShiftKey,
  newCountries: CountryStat[]
): Promise<void> => {
  const countriesRef = ref(
    db,
    `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/shifts/${shiftKey}/countries`
  );
  await set(countriesRef, newCountries);
};

export const deleteCountryFromShift = async (
  shiftKey: ShiftKey,
  newCountries: CountryStat[]
) => {
  const countriesRef = ref(
    db,
    `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/shifts/${shiftKey}/countries`
  );
  await set(countriesRef, newCountries);
};

export const clearAllShiftData = async (): Promise<Shifts> => {
  const defaultShifts = getDefaultAppState().shifts;
  const shiftsRef = ref(db, `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/shifts`);
  await set(shiftsRef, defaultShifts);
  return defaultShifts;
};

export const saveAllShiftsToHistory = async (
  shifts: Shifts,
  sessionHistory: SessionHistory
): Promise<SessionHistory> => {
  const today = new Date().toISOString().slice(0, 10);
  const historyShifts: { [key in ShiftKey]?: any } = {};

  CONFIG.SHIFT_ORDER.forEach((key) => {
    const shiftData = shifts[key];
    const totalVisitors = shiftData.countries.reduce(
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

  const allCountriesDay = Object.values(shifts)
    .flatMap((s) => s.countries)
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

  const updatedHistory = { ...sessionHistory, [today]: newHistoryDay };
  const historyDayRef = ref(
    db,
    `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/sessionHistory/${today}`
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
    .flatMap((s) => s.countries)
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
    // Explicitly create the parent reference
    const countriesCollectionRef: DatabaseReference = ref(
      db,
      `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/${CONFIG.FIREBASE_RTDB_COUNTRIES_PATH}`
    );
    // Then push to that reference
    const newCountryRef = push(countriesCollectionRef);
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
    // Explicitly create the parent reference
    const reviewersCollectionRef: DatabaseReference = ref(
      db,
      `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/${CONFIG.FIREBASE_RTDB_REVIEWERS_PATH}`
    );
    // Then push to that reference
    const newReviewerRef = push(reviewersCollectionRef);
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
  try {
    const categoriesRef = ref(
      db,
      `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/${CONFIG.FIREBASE_RTDB_LINK_CATEGORIES_PATH}`
    );
    const newCategoryRef = push(categoriesRef);
    const newCategory: LinkCategory = {
      id: newCategoryRef.key!,
      name,
      order,
    };
    await set(newCategoryRef, newCategory);
    return newCategory;
  } catch (error) {
    console.error("Error adding link category:", error);
    throw new Error("Failed to add link category.");
  }
};

export const updateLinkCategory = async (
  id: string,
  name: string
): Promise<void> => {
  try {
    const categoryRef = ref(
      db,
      `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/${CONFIG.FIREBASE_RTDB_LINK_CATEGORIES_PATH}/${id}`
    );
    await update(categoryRef, { name });
  } catch (error) {
    console.error("Error updating link category:", error);
    throw new Error("Failed to update link category.");
  }
};

export const deleteLinkCategory = async (id: string): Promise<void> => {
  try {
    // Before deleting the category, check if there are any links associated with it
    const linksRef = ref(
      db,
      `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/${CONFIG.FIREBASE_RTDB_LINKS_PATH}`
    );
    const snapshot = await get(linksRef);
    const linksData = snapshot.val() || {};
    const hasAssociatedLinks = Object.values(linksData).some(
      (link: any) => link.categoryId === id
    );

    if (hasAssociatedLinks) {
      throw new Error("Cannot delete category with associated links.");
    }

    const categoryRef = ref(
      db,
      `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/${CONFIG.FIREBASE_RTDB_LINK_CATEGORIES_PATH}/${id}`
    );
    await remove(categoryRef);
  } catch (error) {
    console.error("Error deleting link category:", error);
    throw error; // Re-throw the error to be caught by the thunk
  }
};

export const updateLinkCategoryOrder = async (
  updates: Array<{ id: string; order: number }>
): Promise<void> => {
  try {
    const firebaseUpdates: { [key: string]: number } = {};
    updates.forEach((item) => {
      firebaseUpdates[
        `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/${CONFIG.FIREBASE_RTDB_LINK_CATEGORIES_PATH}/${item.id}/order`
      ] = item.order;
    });
    await update(ref(db), firebaseUpdates);
  } catch (error) {
    console.error("Error updating link category order:", error);
    throw new Error("Failed to update link category order.");
  }
};

// --- Link Functions ---

export const addOrUpdateLink = async (
  linkData: Omit<LinkItem, "id" | "imagePublicId"> & {
    id?: string;
    imageToUpload?: string;
    imagePublicId?: string;
  }
): Promise<LinkItem> => {
  try {
    const linksRef = ref(
      db,
      `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/${CONFIG.FIREBASE_RTDB_LINKS_PATH}`
    );
    let linkToSave: LinkItem;

    if (linkData.id) {
      // Update existing link
      const linkRef = ref(linksRef, linkData.id);
      linkToSave = { ...linkData, id: linkData.id } as LinkItem; // Cast to LinkItem
      await set(linkRef, linkToSave);
    } else {
      // Add new link
      const newLinkRef = push(linksRef);
      linkToSave = { id: newLinkRef.key!, ...linkData } as LinkItem; // Cast to LinkItem
      await set(newLinkRef, linkToSave);
    }
    return linkToSave;
  } catch (error) {
    console.error("Error adding or updating link:", error);
    throw error;
  }
};

export const deleteLink = async (id: string): Promise<void> => {
  try {
    const linkRef = ref(
      db,
      `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/${CONFIG.FIREBASE_RTDB_LINKS_PATH}/${id}`
    );
    await remove(linkRef);
  } catch (error) {
    console.error("Error deleting link:", error);
    throw new Error("Failed to delete link.");
  }
};
