import * as firebase from "firebase/app";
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

let app: firebase.FirebaseApp;
let auth: Auth;
let db: Database;

const firebaseConfig = {
  apiKey: "AIzaSyDry4eRfZwfekJeBKGekEgc6KKSj-nw7Bk",
  authDomain: "test-9badd.firebaseapp.com",
  databaseURL: "https://test-9badd-default-rtdb.firebaseio.com",
  projectId: "test-9badd",
  storageBucket: "test-9badd.firebasestorage.app",
  messagingSenderId: "539117389153",
  appId: "1:539117389153:web:67741df4eef8517951b120",
  measurementId: "G-0EDYH8C7H7",
  //   apiKey: "AIzaSyBsuzm0IE2nBW7vOl1YM94q1TxwZIyaaJ8",
  //   authDomain: "marsaddb.firebaseapp.com",
  //   databaseURL:
  //     "https://marsaddb-default-rtdb.asia-southeast1.firebasedatabase.app",
  //   projectId: "marsaddb",
  //   storageBucket: "marsaddb.firebasestorage.app",
  //   messagingSenderId: "110962061467",
  //   appId: "1:110962061467:web:aa4a19d9034852611d163e",
  //   measurementId: "G-KJRX070Z15",
};

const getEmptyShiftData = (name: string): ShiftData => ({
  name,
  countries: [],
  concierges: 0,
  ratings: 0,
  maps: 0,
  mod: 0,
});

/**
 * Ensures that any partial shift data loaded from Firebase is converted
 * into a complete ShiftData object with all required properties.
 * @param shiftData The potentially partial data from Firebase.
 * @param defaultName The fallback name for the shift.
 * @returns A complete, safe-to-use ShiftData object.
 */
const sanitizeShiftData = (
  shiftData: Partial<ShiftData> | undefined,
  defaultName: string
): ShiftData => {
  const defaultShift = getEmptyShiftData(defaultName);
  if (!shiftData) {
    return defaultShift;
  }
  return {
    name: shiftData.name || defaultName,
    countries: shiftData.countries || [], // Ensures countries is always an array
    concierges: shiftData.concierges || 0,
    ratings: shiftData.ratings || 0,
    maps: shiftData.maps || 0,
    mod: shiftData.mod || 0,
  };
};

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
      const countries = await loadCountries();
      const reviewers = await loadReviewers();
      const links = await loadLinks();
      const linkCategories = await loadLinkCategories();
      const completeShifts = {
        night: sanitizeShiftData(data.shifts?.night, "آخر الليل"),
        morning: sanitizeShiftData(data.shifts?.morning, "الصباح"),
        evening: sanitizeShiftData(data.shifts?.evening, "أول الليل"),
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
      await set(dataRef, {
        ...defaultState,
        allCountries: undefined, // Don't save countries list under main app data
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

const mapFirebaseObjectToArray = (data: any) => {
  if (!data) return [];
  return Object.entries(data).map(([id, value]: [string, any]) => ({
    id,
    ...value,
  }));
};

export const loadCountries = async (): Promise<CountryDefinition[]> => {
  const countriesPath = `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/${CONFIG.FIREBASE_RTDB_COUNTRIES_PATH}`;
  const countriesRef = ref(db, countriesPath);
  const countriesSnapshot = await get(countriesRef);
  return mapFirebaseObjectToArray(countriesSnapshot.val()).sort((a, b) =>
    a.arabicName.localeCompare(b.arabicName, "ar")
  );
};

export const loadReviewers = async (): Promise<ReviewerDefinition[]> => {
  const reviewersPath = `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/${CONFIG.FIREBASE_RTDB_REVIEWERS_PATH}`;
  const reviewersRef = ref(db, reviewersPath);
  const reviewersSnapshot = await get(reviewersRef);
  return mapFirebaseObjectToArray(reviewersSnapshot.val()).sort((a, b) =>
    a.arabicName.localeCompare(b.arabicName, "ar")
  );
};

export const loadLinks = async (): Promise<LinkItem[]> => {
  const path = `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/${CONFIG.FIREBASE_RTDB_LINKS_PATH}`;
  const snapshot = await get(ref(db, path));
  return mapFirebaseObjectToArray(snapshot.val());
};

export const loadLinkCategories = async (): Promise<LinkCategory[]> => {
  const path = `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/${CONFIG.FIREBASE_RTDB_LINK_CATEGORIES_PATH}`;
  const snapshot = await get(ref(db, path));
  return mapFirebaseObjectToArray(snapshot.val()).sort(
    (a: LinkCategory, b: LinkCategory) => (a.order ?? 0) - (b.order ?? 0)
  );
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
  const historyDay = sessionHistory[dateKey];
  if (!historyDay) return sessionHistory;

  const shiftOrder = CONFIG.SHIFT_ORDER;
  const startIndex = shiftOrder.indexOf(shiftKeyToDelete);

  if (startIndex !== -1) {
    for (let i = startIndex; i < shiftOrder.length; i++) {
      const keyToDelete = shiftOrder[i];
      if (historyDay.shifts[keyToDelete]) {
        delete historyDay.shifts[keyToDelete];
      }
    }
  }

  const remainingShifts = Object.values(historyDay.shifts).filter(
    (s): s is HistoryShiftData => !!s
  );

  if (remainingShifts.length === 0) {
    return deleteDayFromHistory(dateKey, sessionHistory);
  } else {
    // Recalculate day totals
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

    const historyDayRef = ref(
      db,
      `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/sessionHistory/${dateKey}`
    );
    await set(historyDayRef, historyDay);
    return { ...sessionHistory, [dateKey]: historyDay };
  }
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
  const rootRef = ref(db, `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/sessionHistory`);
  const updates: { [key: string]: null } = {};
  dateKeys.forEach((key) => {
    updates[key] = null;
  });
  await update(rootRef, updates);

  const updatedHistory = { ...sessionHistory };
  dateKeys.forEach((key) => {
    delete updatedHistory[key];
  });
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
    const countriesRef = ref(
      db,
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
      (c) =>
        c.arabicName.toLowerCase() === normalizedAr.toLowerCase() ||
        c.englishName.toLowerCase() === normalizedEn.toLowerCase()
    )
  ) {
    return { success: false, error: `المراجع '${normalizedAr}' موجود بالفعل.` };
  }

  try {
    const reviewersRef = ref(
      db,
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

// --- Links Feature ---
export const addLinkCategory = async (
  name: string,
  order: number
): Promise<LinkCategory> => {
  const categoriesRef = ref(
    db,
    `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/${CONFIG.FIREBASE_RTDB_LINK_CATEGORIES_PATH}`
  );
  const newCategoryRef = push(categoriesRef);
  const newCategoryData = { name, order };
  await set(newCategoryRef, newCategoryData);
  return { id: newCategoryRef.key!, ...newCategoryData };
};

export const updateLinkCategory = async (
  id: string,
  name: string
): Promise<void> => {
  const categoryNameRef = ref(
    db,
    `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/${CONFIG.FIREBASE_RTDB_LINK_CATEGORIES_PATH}/${id}/name`
  );
  await set(categoryNameRef, name);
};

export const updateLinkCategoryOrder = async (
  categories: Pick<LinkCategory, "id" | "order">[]
): Promise<void> => {
  const updates: { [key: string]: any } = {};
  categories.forEach((cat) => {
    updates[
      `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/${CONFIG.FIREBASE_RTDB_LINK_CATEGORIES_PATH}/${cat.id}/order`
    ] = cat.order;
  });
  await update(ref(db), updates);
};

export const deleteLinkCategory = async (id: string): Promise<void> => {
  const categoryRef = ref(
    db,
    `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/${CONFIG.FIREBASE_RTDB_LINK_CATEGORIES_PATH}/${id}`
  );
  await remove(categoryRef);
};

export const addOrUpdateLink = async (
  link: Omit<LinkItem, "id" | "imagePublicId"> & {
    id?: string;
    imageToUpload?: string;
    imagePublicId?: string;
  }
): Promise<LinkItem> => {
  let finalPublicId = link.imagePublicId || "";

  // If a new image is provided (as base64), upload it to Cloudinary
  if (link.imageToUpload && link.imageToUpload.startsWith("data:image")) {
    const formData = new FormData();
    formData.append("file", link.imageToUpload);
    formData.append("upload_preset", CONFIG.CLOUDINARY_UPLOAD_PRESET);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CONFIG.CLOUDINARY_CLOUD_NAME}/image/upload`,
      {
        method: "POST",
        body: formData,
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Cloudinary upload failed:", errorData);
      // Throw the specific error message from Cloudinary's response
      const message =
        errorData?.error?.message || "An unknown error occurred during upload.";
      throw new Error(message);
    }

    const responseData = await response.json();
    finalPublicId = responseData.public_id;
  }

  // Prepare link data for Firebase, ensuring only valid fields are saved
  const linkData: Omit<LinkItem, "id"> = {
    name: link.name,
    url: link.url,
    categoryId: link.categoryId,
    imagePublicId: finalPublicId,
  };

  // Save to Firebase Realtime Database
  const { id } = link;
  const linksRefPath = `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/${CONFIG.FIREBASE_RTDB_LINKS_PATH}`;
  const linkRef = id
    ? ref(db, `${linksRefPath}/${id}`)
    : push(ref(db, linksRefPath));

  await set(linkRef, linkData);

  return { id: linkRef.key!, ...linkData };
};

export const deleteLink = async (id: string): Promise<void> => {
  const linkRef = ref(
    db,
    `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/${CONFIG.FIREBASE_RTDB_LINKS_PATH}/${id}`
  );
  await remove(linkRef);
};
