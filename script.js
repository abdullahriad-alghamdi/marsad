// Custom Modal functions
function showCustomAlert(message) {
  const modal = document.getElementById("customAlertModal");
  document.getElementById("customAlertMessage").textContent = message;
  modal.classList.add("active");
  return new Promise((resolve) => {
    document.getElementById("customAlertOkBtn").onclick = () => {
      modal.classList.remove("active");
      resolve(true);
    };
  });
}

function showCustomConfirm(message) {
  const modal = document.getElementById("customConfirmModal");
  document.getElementById("customConfirmMessage").textContent = message;
  modal.classList.add("active");
  return new Promise((resolve) => {
    document.getElementById("customConfirmConfirmBtn").onclick = () => {
      modal.classList.remove("active");
      resolve(true);
    };
    document.getElementById("customConfirmCancelBtn").onclick = () => {
      modal.classList.remove("active");
      resolve(false);
    };
  });
}

// Notification function
function showNotification(message, type = "info", duration = 3000) {
  const container = document.getElementById("notificationContainer");
  const notification = document.createElement("div");
  notification.classList.add("notification-message", type);
  notification.innerHTML = `
    <span>${message}</span>
  `;

  if (container.children.length >= 3) {
    container.removeChild(container.children[0]);
  }

  container.appendChild(notification);

  const timeoutId = setTimeout(() => {
    notification.style.animation = "fadeOut 0.5s forwards";
    notification.addEventListener(
      "animationend",
      () => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
      },
      { once: true }
    );
  }, duration);
}

// Firebase SDKs
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.8.1/firebase-app.js";
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/11.8.1/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
} from "https://www.gstatic.com/firebasejs/11.8.1/firebase-firestore.js";
import {
  getDatabase,
  ref,
  set,
  get,
  child,
  update,
  remove,
  push,
} from "https://www.gstatic.com/firebasejs/11.8.1/firebase-database.js";

const appId = typeof __app_id !== "undefined" ? __app_id : "default-app-id";
const initialAuthToken =
  typeof __initial_auth_token !== "undefined" ? __initial_auth_token : null;

// Firebase configuration
const firebaseConfig =
  typeof __firebase_config !== "undefined"
    ? JSON.parse(__firebase_config)
    : {
        apiKey: "",
        authDomain: "",
        databaseURL: "",
        projectId: "",
        storageBucket: "",
        messagingSenderId: "",
        appId: "",
        measurementId: "",
      };

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);
const auth = getAuth(app);
const db = getFirestore(app);

let currentUserId = "anonymous";

// Clock variables
let is24HourFormat =
  localStorage.getItem("is24HourFormat") === "true" ? true : false;
let isArabicDateFormat =
  localStorage.getItem("isArabicDateFormat") === "true" ? true : false;
let isClockVisible =
  localStorage.getItem("isClockVisible") === "false" ? false : true;

// -------------------------------------------------------------------------------------
// CONFIGURATION & CONSTANTS
// -------------------------------------------------------------------------------------
const CONFIG = {
  SHIFT_KEYS: {
    NIGHT: "night",
    MORNING: "morning",
    EVENING: "evening",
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
  SHIFT_ORDER: ["night", "morning", "evening"],
  COUNTER_TYPES: ["concierges", "ratings", "maps", "mod"],
  FIREBASE_RTDB_ROOT_PATH: "marsadAppData_v1",
  FIREBASE_RTDB_COUNTRIES_PATH: "countries",
  ITEMS_PER_PAGE_HISTORY: 7,
  DEFAULT_THEME: "dark",
  LOGO_PATHS: {
    DARK: "src/logo_dark_mode.png",
    LIGHT: "src/logo_light_mode.png",
  },
};

// -------------------------------------------------------------------------------------
// DOM ELEMENTS CACHE
// -------------------------------------------------------------------------------------
const DOMElements = {
  body: document.body,
  appLogo: document.getElementById("appLogo"),
  themeToggle: document.getElementById("themeToggle"),
  shiftTabsContainer: document.getElementById("shiftTabsContainer"),
  visitorsCount: document.getElementById("visitorsCount"),
  conciergesInput: document.getElementById("conciergesInput"),
  ratingsInput: document.getElementById("ratingsInput"),
  mapsInput: document.getElementById("mapsInput"),
  modInput: document.getElementById("modInput"),
  countersContainer: document.getElementById("countersContainer"),
  countrySearch: document.getElementById("countrySearch"),
  countryResults: document.getElementById("countryResults"),
  visitorsInput: document.getElementById("visitorsInput"),
  addCountryBtn: document.getElementById("addCountryBtn"),
  countriesTableBody: document.getElementById("countriesTableBody"),
  totalVisitors: document.getElementById("totalVisitors"),
  summaryShiftsContainer: document.getElementById("summaryShiftsContainer"),
  dayTotal: document.getElementById("dayTotal"),
  dayConcierges: document.getElementById("dayConcierges"),
  dayRatings: document.getElementById("dayRatings"),
  dayMaps: document.getElementById("dayMaps"),
  dayMods: document.getElementById("dayMods"),
  nightTotal: document.getElementById("nightTotal"),
  nightConcierges: document.getElementById("nightConcierges"),
  nightRatings: document.getElementById("nightRatings"),
  nightMaps: document.getElementById("nightMaps"),
  nightMods: document.getElementById("nightMods"),
  morningTotal: document.getElementById("morningTotal"),
  morningConcierges: document.getElementById("morningConcierges"),
  morningRatings: document.getElementById("morningRatings"),
  morningMaps: document.getElementById("morningMaps"),
  morningMods: document.getElementById("morningMods"),
  eveningTotal: document.getElementById("eveningTotal"),
  eveningConcierges: document.getElementById("eveningConcierges"),
  eveningRatings: document.getElementById("eveningRatings"),
  eveningMaps: document.getElementById("eveningMaps"),
  eveningMods: document.getElementById("eveningMods"),

  exportBtn: document.getElementById("exportBtn"),
  saveCurrentShiftBtn: document.getElementById("saveCurrentShiftBtn"),
  undoBtn: document.getElementById("undoBtn"),
  clearBtn: document.getElementById("clearBtn"),
  historyFilterDate: document.getElementById("historyFilterDate"),
  clearHistoryFilterBtn: document.getElementById("clearHistoryFilterBtn"),
  historyTableBody: document.getElementById("historyTableBody"),
  paginationControlsContainer: document.getElementById(
    "paginationControlsContainer"
  ),
  prevPageBtn: document.getElementById("prevPageBtn"),
  nextPageBtn: document.getElementById("nextPageBtn"),
  pageInfo: document.getElementById("pageInfo"),
  addCountryModal: document.getElementById("addCountryModal"),
  addCountryModalTitle: document.getElementById("addCountryModalTitle"),
  newCountryNameAr: document.getElementById("newCountryNameAr"),
  newCountryNameEn: document.getElementById("newCountryNameEn"),
  confirmAddCountryBtn: document.getElementById("confirmAddCountryBtn"),
  cancelAddCountryBtn: document.getElementById("cancelAddCountryBtn"),
  clockTime: document.getElementById("clockTime"),
  clockDate: document.getElementById("clockDate"),
  timeFormatToggle: document.getElementById("timeFormatToggle"),
  dateFormatToggle: document.getElementById("dateFormatToggle"),
  toggleClockBtn: document.getElementById("toggleClockBtn"),
  clockContainer: document.getElementById("clockContainer"),
};

// -------------------------------------------------------------------------------------
// CLOCK MANAGER
// -------------------------------------------------------------------------------------
const ClockManager = {
  async saveClockVisibility(visible) {
    if (!db || !currentUserId || currentUserId === "anonymous") {
      console.warn(
        "Firestore not fully initialized or userId not available. Cannot save clock state."
      );
      localStorage.setItem("isClockVisible", visible);
      return;
    }
    const docPath = `artifacts/${appId}/users/${currentUserId}/clockSettings`;
    const fullDocRef = doc(db, docPath, "visibility");
    try {
      await setDoc(fullDocRef, { isVisible: visible }, { merge: true });
      localStorage.setItem("isClockVisible", visible);
    } catch (e) {
      console.error("Error saving clock visibility:", e);
      showNotification("فشل حفظ حالة الساعة.", "error");
    }
  },

  async loadClockVisibility() {
    if (!db || !currentUserId || currentUserId === "anonymous") {
      console.warn(
        "Firestore not fully initialized or userId not available. Cannot load clock state."
      );
      isClockVisible =
        localStorage.getItem("isClockVisible") === "false" ? false : true;
      ClockManager.applyClockVisibility();
      return;
    }
    const docPath = `artifacts/${appId}/users/${currentUserId}/clockSettings`;
    const fullDocRef = doc(db, docPath, "visibility");
    try {
      const docSnap = await getDoc(fullDocRef);

      if (docSnap.exists()) {
        isClockVisible = docSnap.data().isVisible;
      } else {
        isClockVisible = true;
        await ClockManager.saveClockVisibility(isClockVisible);
      }
      ClockManager.applyClockVisibility();
    } catch (e) {
      console.error("Error loading clock visibility:", e);
      showNotification("فشل تحميل حالة الساعة.", "error");
      isClockVisible =
        localStorage.getItem("isClockVisible") === "false" ? false : true;
      ClockManager.applyClockVisibility();
    }
  },

  applyClockVisibility() {
    if (DOMElements.clockContainer) {
      DOMElements.clockContainer.style.display = isClockVisible
        ? "flex"
        : "none";
    }
  },

  updateClock() {
    if (!DOMElements.clockTime || !DOMElements.clockDate) {
      return;
    }

    const now = new Date();

    let hours = now.getHours();
    let minutes = now.getMinutes();
    let seconds = now.getSeconds();
    let ampm = "";

    if (!is24HourFormat) {
      ampm = hours >= 12 ? " PM" : " AM";
      hours = hours % 12;
      hours = hours ? hours : 12;
    }

    minutes = minutes < 10 ? "0" + minutes : minutes;
    seconds = seconds < 10 ? "0" + seconds : seconds;

    const timeString = `${hours}:${minutes}:${seconds}${ampm}`;
    DOMElements.clockTime.textContent = timeString;

    let dateString;
    if (isArabicDateFormat) {
      dateString = new Intl.DateTimeFormat("ar-SA-u-nu-islamic", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }).format(now);
      if (DOMElements.dateFormatToggle)
        DOMElements.dateFormatToggle.textContent = "تاريخ إنجليزي";
    } else {
      dateString = new Intl.DateTimeFormat("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }).format(now);
      if (DOMElements.dateFormatToggle)
        DOMElements.dateFormatToggle.textContent = "تاريخ عربي";
    }
    DOMElements.clockDate.textContent = dateString;

    if (DOMElements.timeFormatToggle)
      DOMElements.timeFormatToggle.textContent = is24HourFormat ? "12H" : "24H";
  },
};

// -------------------------------------------------------------------------------------
// DATA MANAGER
// -------------------------------------------------------------------------------------
const DataManager = {
  state: {
    currentShiftKey: CONFIG.SHIFT_KEYS.NIGHT,
    theme: CONFIG.DEFAULT_THEME,
    shifts: {},
    sessionHistory: {},
    deletedCountriesStack: [],
    allCountries: [],
    isEditingCountry: false,
    editingCountryIndex: -1,
    historyCurrentPage: 1,
    historyFilteredDates: [],
  },

  async init() {
    await this.loadDataFromFirebase();
  },

  getEmptyShiftData(shiftName) {
    return {
      name: shiftName,
      countries: [],
      concierges: 0,
      ratings: 0,
      maps: 0,
      mod: 0,
    };
  },

  async loadDataFromFirebase() {
    try {
      const appDataSnapshot = await get(
        child(ref(database), CONFIG.FIREBASE_RTDB_ROOT_PATH)
      );
      if (appDataSnapshot.exists()) {
        const data = appDataSnapshot.val();
        this.state.currentShiftKey =
          data.currentShiftKey || CONFIG.SHIFT_KEYS.NIGHT;
        this.state.theme = data.theme || CONFIG.DEFAULT_THEME;
        this.state.shifts = data.shifts || {};
        this.state.sessionHistory = data.sessionHistory || {};
        this.state.deletedCountriesStack = data.deletedCountriesStack || [];
      } else {
        this.state.currentShiftKey = CONFIG.SHIFT_KEYS.NIGHT;
        this.state.theme = CONFIG.DEFAULT_THEME;
        this.state.deletedCountriesStack = [];
        await this.saveInitialStructureToRealtimeDB();
      }

      Object.values(CONFIG.SHIFT_KEYS).forEach((key) => {
        if (!this.state.shifts[key]) {
          this.state.shifts[key] = this.getEmptyShiftData(
            CONFIG.SHIFT_NAMES_AR[key]
          );
        }
      });

      this.state.allCountries = [];
      const countriesPath = `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/${CONFIG.FIREBASE_RTDB_COUNTRIES_PATH}`;
      const countriesSnapshot = await get(ref(database, countriesPath));
      if (countriesSnapshot.exists()) {
        const countriesData = countriesSnapshot.val();
        this.state.allCountries = Object.entries(countriesData).map(
          ([id, country]) => ({
            id,
            ...country,
          })
        );
      } else {
        console.log(
          "No countries found in Realtime Database. Users can add them."
        );
      }
      this.state.allCountries.sort((a, b) =>
        a.arabicName.localeCompare(b.arabicName, "ar")
      );
    } catch (error) {
      console.error("Error loading data from Firebase:", error);
      this.state.currentShiftKey = CONFIG.SHIFT_KEYS.NIGHT;
      this.state.theme = CONFIG.DEFAULT_THEME;
      Object.values(CONFIG.SHIFT_KEYS).forEach((key) => {
        this.state.shifts[key] = this.getEmptyShiftData(
          CONFIG.SHIFT_NAMES_AR[key]
        );
      });
      this.state.sessionHistory = {};
      this.state.deletedCountriesStack = [];
      this.state.allCountries = [];
    }
  },

  async saveInitialStructureToRealtimeDB() {
    const initialShifts = {};
    Object.values(CONFIG.SHIFT_KEYS).forEach((key) => {
      initialShifts[key] = this.getEmptyShiftData(CONFIG.SHIFT_NAMES_AR[key]);
    });
    this.state.shifts = initialShifts;

    const initialAppData = {
      currentShiftKey: this.state.currentShiftKey,
      theme: this.state.theme,
      shifts: this.state.shifts,
      sessionHistory: this.state.sessionHistory || {},
      deletedCountriesStack: this.state.deletedCountriesStack || [],
    };
    try {
      await set(ref(database), initialAppData);
    } catch (error) {
      console.error(
        "Error saving initial app structure to Firebase Realtime Database:",
        error
      );
    }
  },

  searchCountries(searchTerm) {
    if (!searchTerm) return [];
    const lowerSearchTerm = searchTerm.toLowerCase().trim();
    return this.state.allCountries.filter(
      (country) =>
        country.arabicName.toLowerCase().includes(lowerSearchTerm) ||
        country.englishName.toLowerCase().includes(lowerSearchTerm)
    );
  },

  async addNewCountryToFirebase(arabicName, englishName) {
    if (!arabicName || !englishName) {
      showNotification(
        "الرجاء إدخال اسم الدولة باللغتين العربية والإنجليزية.",
        "error"
      );
      return null;
    }
    try {
      const normalizedArabicName = arabicName.trim();
      const normalizedEnglishName = englishName.trim();

      const existing = this.state.allCountries.find(
        (c) =>
          c.arabicName.toLowerCase() === normalizedArabicName.toLowerCase() ||
          c.englishName.toLowerCase() === normalizedEnglishName.toLowerCase()
      );

      if (existing) {
        showNotification(
          `الدولة '${existing.arabicName}' موجودة بالفعل.`,
          "error"
        );
        return null;
      }

      const countriesPath = `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/${CONFIG.FIREBASE_RTDB_COUNTRIES_PATH}`;
      const newCountryRef = push(ref(database, countriesPath));
      const newCountryData = {
        arabicName: normalizedArabicName,
        englishName: normalizedEnglishName,
      };
      await set(newCountryRef, newCountryData);

      const newCountryForState = { id: newCountryRef.key, ...newCountryData };
      this.state.allCountries.push(newCountryForState);
      this.state.allCountries.sort((a, b) =>
        a.arabicName.localeCompare(b.arabicName, "ar")
      );

      showNotification(
        `تمت إضافة الدولة "${normalizedArabicName}" بنجاح.`,
        "success"
      );
      return newCountryForState;
    } catch (error) {
      console.error("Error adding new country to Firebase:", error);
      showNotification(
        "حدث خطأ أثناء إضافة الدولة. الرجاء المحاولة مرة أخرى.",
        "error"
      );
      return null;
    }
  },

  getCurrentShiftData() {
    return (
      this.state.shifts[this.state.currentShiftKey] ||
      this.getEmptyShiftData(CONFIG.SHIFT_NAMES_AR[this.state.currentShiftKey])
    );
  },

  async setCurrentShift(shiftKey) {
    this.state.currentShiftKey = shiftKey;
    this.state.isEditingCountry = false;
    this.state.editingCountryIndex = -1;
    try {
      await set(
        ref(database, `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/currentShiftKey`),
        shiftKey
      );
    } catch (error) {
      console.error("Error saving currentShiftKey to Firebase RTDB:", error);
    }
  },

  async updateTheme(theme) {
    this.state.theme = theme;
    try {
      await set(
        ref(database, `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/theme`),
        theme
      );
    } catch (error) {
      console.error("Error saving theme to Firebase RTDB:", error);
    }
  },

  async updateCounter(counterType, operation) {
    const shiftData = this.getCurrentShiftData();

    shiftData[counterType] = Number(shiftData[counterType]) || 0;

    if (operation === "increment" && shiftData[counterType] < 999) {
      shiftData[counterType]++;
    } else if (operation === "decrement" && shiftData[counterType] > 0) {
      shiftData[counterType]--;
    }
    try {
      await set(
        ref(
          database,
          `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/shifts/${this.state.currentShiftKey}/${counterType}`
        ),
        shiftData[counterType]
      );
    } catch (error) {
      console.error(`Error updating ${counterType} in Firebase RTDB:`, error);
    }
    return shiftData[counterType];
  },

  async setCounterValue(counterType, value) {
    const shiftData = this.getCurrentShiftData();
    let numValue = parseInt(value, 10);
    if (isNaN(numValue) || numValue < 0) numValue = 0;
    if (numValue > 999) numValue = 999;
    shiftData[counterType] = numValue;
    try {
      await set(
        ref(
          database,
          `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/shifts/${this.state.currentShiftKey}/${counterType}`
        ),
        numValue
      );
    } catch (error) {
      console.error(
        `Error setting ${counterType} value in Firebase RTDB:`,
        error
      );
    }
    return numValue;
  },

  async addOrUpdateCountry(countryNameAr, visitorsCount) {
    const countryExists = this.state.allCountries.some(
      (c) => c.arabicName === countryNameAr
    );
    if (!countryExists) {
      showNotification(`الدولة "${countryNameAr}" غير معروفة.`, "error");
      return;
    }

    const currentShiftData = this.getCurrentShiftData();
    let currentCountries = currentShiftData.countries || [];

    if (
      this.state.isEditingCountry &&
      this.state.editingCountryIndex > -1 &&
      this.state.editingCountryIndex < currentCountries.length
    ) {
      currentCountries[this.state.editingCountryIndex].name = countryNameAr;
      currentCountries[this.state.editingCountryIndex].visitors = visitorsCount;
    } else {
      const existingCountryInShift = currentCountries.find(
        (c) => c.name === countryNameAr
      );
      if (existingCountryInShift) {
        existingCountryInShift.visitors += visitorsCount;
      } else {
        currentCountries.push({
          name: countryNameAr,
          visitors: visitorsCount,
        });
      }
    }
    currentCountries.sort((a, b) => b.visitors - a.visitors);
    currentShiftData.countries = currentCountries;

    try {
      await set(
        ref(
          database,
          `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/shifts/${this.state.currentShiftKey}/countries`
        ),
        currentCountries
      );

      if (this.state.currentShiftKey === CONFIG.SHIFT_KEYS.NIGHT) {
        const shiftOrder = CONFIG.SHIFT_ORDER;
        const nightIndex = shiftOrder.indexOf(CONFIG.SHIFT_KEYS.NIGHT);
        const subsequentShiftKeys = shiftOrder.slice(nightIndex + 1);

        for (const targetShiftKey of subsequentShiftKeys) {
          const targetShiftData = this.state.shifts[targetShiftKey];
          if (!targetShiftData) {
            this.state.shifts[targetShiftKey] = this.getEmptyShiftData(
              CONFIG.SHIFT_NAMES_AR[targetShiftKey]
            );
          }
          let targetCountries =
            this.state.shifts[targetShiftKey].countries || [];
          const existingInTarget = targetCountries.find(
            (c) => c.name === countryNameAr
          );

          if (!existingInTarget) {
            targetCountries.push({ name: countryNameAr, visitors: 0 });
            targetCountries.sort((a, b) => b.visitors - a.visitors);
            await set(
              ref(
                database,
                `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/shifts/${targetShiftKey}/countries`
              ),
              targetCountries
            );
          }
        }
      }
    } catch (error) {
      console.error("Error saving countries to Firebase RTDB:", error);
    } finally {
      this.state.isEditingCountry = false;
      this.state.editingCountryIndex = -1;
    }
  },

  prepareEditCountry(index) {
    const countryToEdit = (this.getCurrentShiftData().countries || [])[index];
    if (countryToEdit) {
      this.state.isEditingCountry = true;
      this.state.editingCountryIndex = index;
      return {
        name: countryToEdit.name,
        visitors: countryToEdit.visitors,
      };
    }
    this.state.isEditingCountry = false;
    this.state.editingCountryIndex = -1;
    return null;
  },

  cancelEditCountry() {
    this.state.isEditingCountry = false;
    this.state.editingCountryIndex = -1;
  },

  async deleteCountryFromCurrentShift(index) {
    const currentShiftData = this.getCurrentShiftData();
    const currentCountries = currentShiftData.countries || [];
    if (index < 0 || index >= currentCountries.length) return;

    const deletedCountry = currentCountries.splice(index, 1)[0];

    if (deletedCountry) {
      this.state.deletedCountriesStack.push({
        shift: this.state.currentShiftKey,
        country: deletedCountry,
        timestamp: new Date().toISOString(),
      });
      try {
        await set(
          ref(
            database,
            `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/shifts/${this.state.currentShiftKey}/countries`
          ),
          currentCountries
        );
        await set(
          ref(
            database,
            `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/deletedCountriesStack`
          ),
          this.state.deletedCountriesStack
        );
      } catch (error) {
        console.error("Error deleting country from Firebase RTDB:", error);
      }
    }
  },

  async undoLastDeletedCountry() {
    if (this.state.deletedCountriesStack.length > 0) {
      const lastDeleted = this.state.deletedCountriesStack.pop();
      const targetShiftData = this.state.shifts[lastDeleted.shift];
      if (targetShiftData) {
        targetShiftData.countries = targetShiftData.countries || [];
        const existingCountryIndex = targetShiftData.countries.findIndex(
          (c) => c.name === lastDeleted.country.name
        );
        if (existingCountryIndex !== -1) {
          targetShiftData.countries[existingCountryIndex].visitors +=
            lastDeleted.country.visitors;
        } else {
          targetShiftData.countries.push(lastDeleted.country);
        }
        targetShiftData.countries.sort((a, b) => b.visitors - a.visitors);

        try {
          await set(
            ref(
              database,
              `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/shifts/${lastDeleted.shift}/countries`
            ),
            targetShiftData.countries
          );
          await set(
            ref(
              database,
              `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/deletedCountriesStack`
            ),
            this.state.deletedCountriesStack
          );
        } catch (error) {
          console.error("Error undoing delete in Firebase RTDB:", error);
          this.state.deletedCountriesStack.push(lastDeleted);
          return false;
        }
        return true;
      }
    }
    return false;
  },

  async clearCurrentShift() {
    this.state.shifts[this.state.currentShiftKey] = this.getEmptyShiftData(
      CONFIG.SHIFT_NAMES_AR[this.state.currentShiftKey]
    );
    this.state.deletedCountriesStack = [];
    this.state.isEditingCountry = false;
    this.state.editingCountryIndex = -1;

    const updates = {};
    updates[
      `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/shifts/${this.state.currentShiftKey}`
    ] = this.state.shifts[this.state.currentShiftKey];
    updates[`${CONFIG.FIREBASE_RTDB_ROOT_PATH}/deletedCountriesStack`] = [];

    const shiftOrder = CONFIG.SHIFT_ORDER;
    const currentIndex = shiftOrder.indexOf(this.state.currentShiftKey);

    if (currentIndex !== -1) {
      for (let i = currentIndex + 1; i < shiftOrder.length; i++) {
        const subsequentShiftKey = shiftOrder[i];
        this.state.shifts[subsequentShiftKey] = this.getEmptyShiftData(
          CONFIG.SHIFT_NAMES_AR[subsequentShiftKey]
        );
        updates[
          `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/shifts/${subsequentShiftKey}`
        ] = this.state.shifts[subsequentShiftKey];
      }
    }

    try {
      await update(ref(database), updates);
    } catch (error) {
      console.error("Error clearing shifts in Firebase RTDB:", error);
    }
  },

  calculateTotalVisitors(countries) {
    return (countries || []).reduce(
      (sum, country) => sum + (country.visitors || 0),
      0
    );
  },

  _recalculateDayTotal(dateKey) {
    if (!this.state.sessionHistory[dateKey]) return;

    let dayTotalVisitors = 0;
    let dayConcierges = 0;
    let dayRatings = 0;
    let dayMaps = 0;
    let dayMod = 0;
    let dayCountriesMap = {};
    let hasActiveShifts = false;

    Object.values(CONFIG.SHIFT_KEYS).forEach((sKey) => {
      const shiftHistData = this.state.sessionHistory[dateKey].shifts[sKey];
      if (shiftHistData) {
        hasActiveShifts = true;
        dayTotalVisitors += shiftHistData.totalVisitors || 0;
        dayConcierges += shiftHistData.concierges || 0;
        dayRatings += shiftHistData.ratings || 0;
        dayMaps += shiftHistData.maps || 0;
        dayMod += shiftHistData.mod || 0;
        (shiftHistData.countries || []).forEach((country) => {
          dayCountriesMap[country.name] =
            (dayCountriesMap[country.name] || 0) + (country.visitors || 0);
        });
      }
    });

    if (!hasActiveShifts) {
      delete this.state.sessionHistory[dateKey];
    } else {
      this.state.sessionHistory[dateKey].total = {
        visitors: dayTotalVisitors,
        concierges: dayConcierges,
        ratings: dayRatings,
        maps: dayMaps,
        mod: dayMod,
        countries: Object.entries(dayCountriesMap)
          .map(([name, visitors]) => ({ name, visitors }))
          .sort((a, b) => b.visitors - a.visitors),
        timestamp: this.state.sessionHistory[dateKey].timestamp,
      };
    }
  },

  async saveAllShiftsToHistory() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const today = `${year}-${month}-${day}`;

    if (!this.state.sessionHistory[today]) {
      this.state.sessionHistory[today] = {
        shifts: {},
        total: {
          visitors: 0,
          concierges: 0,
          ratings: 0,
          maps: 0,
          mod: 0,
          countries: [],
        },
        timestamp: new Date().toISOString(),
      };
    }

    for (const shiftKey of CONFIG.SHIFT_ORDER) {
      const shiftData = this.state.shifts[shiftKey];
      if (shiftData) {
        const countriesClone = JSON.parse(
          JSON.stringify(shiftData.countries || [])
        );

        this.state.sessionHistory[today].shifts[shiftKey] = {
          countries: countriesClone,
          concierges: shiftData.concierges,
          ratings: shiftData.ratings,
          maps: shiftData.maps,
          mod: shiftData.mod,
          totalVisitors: this.calculateTotalVisitors(countriesClone),
        };
      }
    }

    this._recalculateDayTotal(today);

    try {
      await set(
        ref(
          database,
          `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/sessionHistory/${today}`
        ),
        this.state.sessionHistory[today]
      );
      return true;
    } catch (error) {
      console.error("Error saving shifts to history in Firebase RTDB:", error);
      return false;
    }
  },

  async deleteShiftFromHistory(dateKey, shiftKeyToDelete) {
    if (
      this.state.sessionHistory[dateKey] &&
      this.state.sessionHistory[dateKey].shifts
    ) {
      const shiftOrder = CONFIG.SHIFT_ORDER;
      const startIndex = shiftOrder.indexOf(shiftKeyToDelete);

      if (startIndex !== -1) {
        for (let i = startIndex; i < shiftOrder.length; i++) {
          const keyToDeleteCascaded = shiftOrder[i];
          if (this.state.sessionHistory[dateKey].shifts[keyToDeleteCascaded]) {
            delete this.state.sessionHistory[dateKey].shifts[
              keyToDeleteCascaded
            ];
          }
        }
      }
      this._recalculateDayTotal(dateKey);
      try {
        if (
          !this.state.sessionHistory[dateKey] ||
          Object.keys(this.state.sessionHistory[dateKey].shifts).length === 0
        ) {
          await remove(
            ref(
              database,
              `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/sessionHistory/${dateKey}`
            )
          );
          delete this.state.sessionHistory[dateKey];
        } else {
          await set(
            ref(
              database,
              `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/sessionHistory/${dateKey}`
            ),
            this.state.sessionHistory[dateKey]
          );
        }
        return true;
      } catch (error) {
        console.error(
          "Error deleting shift from history in Firebase RTDB:",
          error
        );
        return false;
      }
    }
    return false;
  },

  async deleteDayFromHistory(dateKey) {
    if (this.state.sessionHistory[dateKey]) {
      delete this.state.sessionHistory[dateKey];
      try {
        await remove(
          ref(
            database,
            `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/sessionHistory/${dateKey}`
          )
        );
        return true;
      } catch (error) {
        console.error(
          "Error deleting day from history in Firebase RTDB:",
          error
        );
        return false;
      }
    }
    return false;
  },

  getFilteredHistoryDates() {
    const filterDateValue = DOMElements.historyFilterDate.value;
    if (filterDateValue) {
      this.state.historyFilteredDates = Object.keys(
        this.state.sessionHistory || {}
      )
        .filter((date) => date === filterDateValue)
        .sort((a, b) => new Date(b) - new Date(a));
    } else {
      this.state.historyFilteredDates = Object.keys(
        this.state.sessionHistory || {}
      ).sort((a, b) => new Date(b) - new Date(a));
    }

    if (filterDateValue !== this._lastFilterDateValue) {
      this.state.historyCurrentPage = 1;
    }
    this._lastFilterDateValue = filterDateValue;
    return this.state.historyFilteredDates;
  },

  getPaginatedHistory() {
    const startIndex =
      (this.state.historyCurrentPage - 1) * CONFIG.ITEMS_PER_PAGE_HISTORY;
    const endIndex = startIndex + CONFIG.ITEMS_PER_PAGE_HISTORY;
    return this.state.historyFilteredDates.slice(startIndex, endIndex);
  },

  getTotalHistoryPages() {
    return Math.ceil(
      this.state.historyFilteredDates.length / CONFIG.ITEMS_PER_PAGE_HISTORY
    );
  },

  async updateCountryVisitors(index, operation) {
    const currentShiftData = this.getCurrentShiftData();
    const countries = currentShiftData.countries || [];
    if (index < 0 || index >= countries.length) return;

    const country = countries[index];
    if (operation === "increment") {
      country.visitors++;
    } else if (operation === "decrement" && country.visitors > 0) {
      country.visitors--;
    }

    try {
      await set(
        ref(
          database,
          `${CONFIG.FIREBASE_RTDB_ROOT_PATH}/shifts/${this.state.currentShiftKey}/countries`
        ),
        countries
      );
    } catch (error) {
      console.error("Error updating country visitors in Firebase RTDB:", error);
    }
  },
};

// -------------------------------------------------------------------------------------
// UI MANAGER
// -------------------------------------------------------------------------------------
const UIManager = {
  init() {
    this.updateTheme(DataManager.state.theme === "light");
    this.renderActiveTab();
    DOMElements.confirmAddCountryBtn.addEventListener("click", async () => {
      const arabicName = DOMElements.newCountryNameAr.value;
      const englishName = DOMElements.newCountryNameEn.value;
      const addedCountry = await DataManager.addNewCountryToFirebase(
        arabicName,
        englishName
      );
      if (addedCountry) {
        this.hideAddCountryModal();
        DOMElements.countrySearch.value = addedCountry.arabicName;
        DOMElements.visitorsInput.focus();
        DOMElements.newCountryNameAr.value = "";
        DOMElements.newCountryNameEn.value = "";
      }
    });
    DOMElements.cancelAddCountryBtn.addEventListener("click", () => {
      this.hideAddCountryModal();
      DOMElements.newCountryNameAr.value = "";
      DOMElements.newCountryNameEn.value = "";
    });
  },

  updateTheme(isLightMode) {
    DOMElements.body.classList.toggle("light-mode", isLightMode);
    DOMElements.appLogo.src = isLightMode
      ? CONFIG.LOGO_PATHS.LIGHT
      : CONFIG.LOGO_PATHS.DARK;
  },

  renderActiveTab() {
    document.querySelectorAll(".shift-tab").forEach((tab) => {
      tab.classList.toggle(
        "active",
        tab.dataset.shift === DataManager.state.currentShiftKey
      );
    });
  },

  renderCurrentShiftView() {
    const shiftData = DataManager.getCurrentShiftData();
    DOMElements.visitorsCount.textContent = DataManager.calculateTotalVisitors(
      shiftData.countries
    );
    DOMElements.conciergesInput.value = shiftData.concierges;
    DOMElements.ratingsInput.value = shiftData.ratings;
    DOMElements.mapsInput.value = shiftData.maps;
    DOMElements.modInput.value = shiftData.mod || 0;
    this.renderCountriesTable(shiftData.countries || []);
    this.updateCountryFormUI();
  },

  renderCountriesTable(countries) {
    DOMElements.countriesTableBody.innerHTML = "";
    let totalVisitorsInTable = 0;
    (countries || []).forEach((country, index) => {
      const row = DOMElements.countriesTableBody.insertRow();
      row.innerHTML = `
              <td>${country.name}</td>
              <td>${country.visitors}</td>
              <td>
                <button class="action-btn increase-visitor-btn" data-action="increase-visitor" data-index="${index}" title="زيادة الزوار">+</button>
                <button class="action-btn decrease-visitor-btn" data-action="decrease-visitor" data-index="${index}" title="تقليل الزوار">-</button>
                <button class="action-btn edit-btn" data-action="edit-country" data-index="${index}" title="تعديل">&#9998;</button>
                <button class="action-btn delete-btn" data-action="delete-country" data-index="${index}" title="حذف">&#10006;</button>
              </td>
            `;
      totalVisitorsInTable += country.visitors;
    });
    DOMElements.totalVisitors.textContent = totalVisitorsInTable;
  },

  updateCountryFormUI() {
    if (DataManager.state.isEditingCountry) {
      DOMElements.addCountryBtn.textContent = "تعديل";
      DOMElements.addCountryBtn.style.backgroundColor = "var(--warning-color)";
    } else {
      DOMElements.addCountryBtn.textContent = "إضافة";
      DOMElements.addCountryBtn.style.backgroundColor = "var(--primary-color)";
      DOMElements.countrySearch.value = "";
      DOMElements.visitorsInput.value = "";
    }
    this.hideCountrySearchResults();
  },

  renderSummary() {
    let overallDayTotalVisitors = 0;
    let overallDayConcierges = 0;
    let overallDayRatings = 0;
    let overallDayMaps = 0;
    let overallDayMods = 0;

    Object.values(CONFIG.SHIFT_KEYS).forEach((shiftKey) => {
      const shiftData =
        DataManager.state.shifts[shiftKey] ||
        DataManager.getEmptyShiftData(CONFIG.SHIFT_NAMES_AR[shiftKey]);
      const totalVisitors = DataManager.calculateTotalVisitors(
        shiftData.countries
      );

      document.getElementById(
        `${shiftKey}Total`
      ).textContent = `${totalVisitors} زائر`;
      document.getElementById(`${shiftKey}Concierges`).textContent = `${
        shiftData.concierges || 0
      } كونسيرج`;
      document.getElementById(`${shiftKey}Ratings`).textContent = `${
        shiftData.ratings || 0
      } تقييم`;
      document.getElementById(`${shiftKey}Maps`).textContent = `${
        shiftData.maps || 0
      } خريطة`;
      document.getElementById(`${shiftKey}Mods`).textContent = `${
        shiftData.mod || 0
      } مود`;

      overallDayTotalVisitors += totalVisitors;
      overallDayConcierges += shiftData.concierges || 0;
      overallDayRatings += shiftData.ratings || 0;
      overallDayMaps += shiftData.maps || 0;
      overallDayMods += shiftData.mod || 0;
    });
    DOMElements.dayTotal.textContent = `${overallDayTotalVisitors} زائر`;
    DOMElements.dayConcierges.textContent = `${overallDayConcierges} كونسيرج`;
    DOMElements.dayRatings.textContent = `${overallDayRatings} تقييم`;
    DOMElements.dayMaps.textContent = `${overallDayMaps} خريطة`;
    DOMElements.dayMods.textContent = `${overallDayMods} مود`;
  },

  updateUndoButton() {
    DOMElements.undoBtn.disabled =
      DataManager.state.deletedCountriesStack.length === 0;
  },

  renderCountrySearchResults(query) {
    DOMElements.countryResults.innerHTML = "";
    if (query.length === 0) {
      this.hideCountrySearchResults();
      return;
    }
    const filteredCountries = DataManager.searchCountries(query);
    if (filteredCountries.length > 0) {
      filteredCountries.forEach((country) => {
        const div = document.createElement("div");
        div.classList.add("country-result");
        div.textContent = country.arabicName;
        div.dataset.countryNameAr = country.arabicName;
        DOMElements.countryResults.appendChild(div);
      });
    } else {
      const addCountryDiv = document.createElement("div");
      addCountryDiv.classList.add("country-result", "add-new-country-prompt");
      const sanitizedQuery = query.replace(/</g, "&lt;").replace(/>/g, "&gt;");
      addCountryDiv.innerHTML = `الدولة "<strong>${sanitizedQuery}</strong>" غير موجودة. <span style="text-decoration: underline; color: var(--primary-color); cursor: pointer;">هل تريد إضافتها؟</span>`;
      addCountryDiv.dataset.searchedName = query;
      DOMElements.countryResults.appendChild(addCountryDiv);
    }
    DOMElements.countryResults.style.display = "block";
  },

  hideCountrySearchResults() {
    DOMElements.countryResults.style.display = "none";
  },

  showAddCountryModal(searchedName = "") {
    DOMElements.newCountryNameAr.value = "";
    DOMElements.newCountryNameEn.value = "";
    if (searchedName && /^[a-zA-Z\s]+$/.test(searchedName)) {
      DOMElements.newCountryNameEn.value = searchedName;
    } else if (searchedName) {
      DOMElements.newCountryNameAr.value = searchedName;
    }
    DOMElements.addCountryModal.classList.add("active");
    DOMElements.newCountryNameAr.focus();
  },

  hideAddCountryModal() {
    DOMElements.addCountryModal.classList.remove("active");
  },

  renderHistory() {
    DataManager.getFilteredHistoryDates();
    const datesToDisplay = DataManager.getPaginatedHistory();
    DOMElements.historyTableBody.innerHTML = "";

    if (datesToDisplay.length === 0) {
      const row = DOMElements.historyTableBody.insertRow();
      const cell = row.insertCell();
      cell.colSpan = 1;
      cell.style.textAlign = "center";
      cell.style.padding = "15px";
      cell.textContent = DOMElements.historyFilterDate.value
        ? "لا توجد بيانات لهذا التاريخ."
        : "لا توجد جلسات محفوظة.";
    } else {
      datesToDisplay.forEach((dateKey) => {
        const sessionData = DataManager.state.sessionHistory[dateKey];
        if (!sessionData || !sessionData.total) return;

        const totalData = sessionData.total;
        const dateRow = DOMElements.historyTableBody.insertRow();
        dateRow.classList.add("history-date-row");
        dateRow.dataset.date = dateKey;
        //
        dateRow.innerHTML = `<td colspan="1"><div class="date-summary-container" data-action="toggle-history-expand"><span class="date-text">${ExportManager.getFormattedDateAr(
          dateKey
        )}</span><div class="summary-stats"><span>الزوار: <strong>${
          totalData.visitors
        }</strong></span><span>كونسيرج: <strong>${
          totalData.concierges
        }</strong></span><span>تقييمات: <strong>${
          totalData.ratings
        }</strong></span><span>خرائط: <strong>${
          totalData.maps
        }</strong></span><span>مود: <strong>${
          totalData.mod || 0
        }</strong></span></div></div><div class="history-shift-details"><table><thead><tr><th>المناوبه</th><th>الزوار</th><th>الكونسيرج</th><th>التقييمات</th><th>الخرائط</th><th>لحظة اليوم</th><th>الدول (أعلى 5)</th><th>إجراءات</th></tr></thead><tbody>${Object.values(
          CONFIG.SHIFT_KEYS
        )
          .map((shiftKey) => {
            const shift = sessionData.shifts[shiftKey];
            if (shift) {
              const shiftName = CONFIG.SHIFT_NAMES_AR[shiftKey];
              const countriesList =
                (shift.countries || [])
                  .slice(0, 5)
                  .map((c) => `${c.name}: ${c.visitors}`)
                  .join(", ") || "لا توجد دول";
              const fullCountriesListTitle = (shift.countries || [])
                .map((c) => `${c.name}: ${c.visitors}`)
                .join("\n");
              return `<tr class="history-shift-row"><td>${shiftName}</td><td>${
                shift.totalVisitors || 0
              }</td><td>${shift.concierges || 0}</td><td>${
                shift.ratings || 0
              }</td><td>${shift.maps || 0}</td><td>${
                shift.mod || 0
              }</td><td style="max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${fullCountriesListTitle}">${countriesList}</td><td class="history-actions"><button class="action-btn" data-action="export-hist-shift" data-date="${dateKey}" data-shift="${shiftKey}" title="تصدير المناوبه">&#128190;</button><button class="action-btn delete-btn" data-action="delete-hist-shift" data-date="${dateKey}" data-shift="${shiftKey}" title="حذف المناوبه">&#128465;</button></td></tr>`;
            }
            return "";
          })
          .join(
            ""
          )}<tr class="history-shift-row total-row"><td>المجموع</td><td>${
          totalData.visitors
        }</td><td>${totalData.concierges}</td><td>${
          totalData.ratings
        }</td><td>${totalData.maps}</td><td>${
          totalData.mod || 0
        }</td><td></td><td class="history-actions"><button class="action-btn" data-action="export-hist-day" data-date="${dateKey}" title="تصدير اليوم كاملاً">&#128190;</button><button class="action-btn delete-btn" data-action="delete-hist-day" data-date="${dateKey}" title="حذف اليوم كاملاً">&#128465;</button></td></tr></tbody></table></div></td>`;
      });
    }
    this.updatePaginationControls();
  },
  updatePaginationControls() {
    const currentPage = DataManager.state.historyCurrentPage;
    const totalPages = DataManager.getTotalHistoryPages();
    DOMElements.pageInfo.textContent = `صفحة ${currentPage} من ${
      totalPages || 1
    }`;
    DOMElements.prevPageBtn.disabled = currentPage === 1;
    DOMElements.nextPageBtn.disabled =
      currentPage === totalPages || totalPages === 0;
  },

  toggleHistoryRowExpansion(dateRowElement) {
    const currentlyExpanded = document.querySelector(
      ".history-date-row.expanded"
    );
    if (currentlyExpanded && currentlyExpanded !== dateRowElement) {
      currentlyExpanded.classList.remove("expanded");
    }
    dateRowElement.classList.toggle("expanded");
  },

  refreshAllUI() {
    this.renderActiveTab();
    this.renderCurrentShiftView();
    this.renderSummary();
    this.updateUndoButton();
    this.renderHistory();
  },
};

// -------------------------------------------------------------------------------------
// EXPORT MANAGER
// -------------------------------------------------------------------------------------
const ExportManager = {
  getEnglishCountryName(arabicName) {
    const country = DataManager.state.allCountries.find(
      (c) => c.arabicName === arabicName
    );
    return country ? country.englishName : arabicName;
  },

  getEnglishShiftName(shiftKey) {
    return CONFIG.SHIFT_NAMES_EN[shiftKey] || shiftKey;
  },

  getFormattedDateAr(dateString) {
    const options = { year: "numeric", month: "long", day: "numeric" };
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString;
      return date.toLocaleDateString("ar-EG", options);
    } catch (e) {
      return dateString;
    }
  },

  getEnglishFormattedDate(dateString) {
    const options = { year: "numeric", month: "long", day: "numeric" };
    try {
      let date = new Date(dateString);
      if (isNaN(date.getTime())) {
        date = new Date();
      }
      return date.toLocaleDateString("en-US", options);
    } catch (e) {
      return new Date().toLocaleDateString("en-US", options);
    }
  },

  getExcelFormattedDate(dateString) {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      const today = new Date();
      const d = String(today.getDate()).padStart(2, "0");
      const m = today.toLocaleString("en-US", { month: "short" });
      const y = String(today.getFullYear()).slice(-2);
      return `${d}-${m}-${y}`;
    }
    const day = String(date.getDate()).padStart(2, "0");
    const monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const month = monthNames[date.getMonth()];
    const year = String(date.getFullYear()).slice(-2);
    return `${day}-${month}-${year}`;
  },

  prepareFullDayLiveReportDataForEnglishExport() {
    const report = {
      reportDateEn: this.getEnglishFormattedDate(
        new Date().toISOString().slice(0, 10)
      ),
      overallTotal: {
        visitors: 0,
        concierges: 0,
        ratings: 0,
        maps: 0,
        mod: 0,
        countriesAggregated: {},
      },
      shiftsDetailed: [],
    };

    for (const shiftKey in DataManager.state.shifts) {
      const liveShiftData = DataManager.state.shifts[shiftKey];
      const shiftTotalVisitors = DataManager.calculateTotalVisitors(
        liveShiftData.countries
      );
      const englishShiftDetail = {
        nameEn: this.getEnglishShiftName(shiftKey),
        totalVisitors: shiftTotalVisitors,
        concierges: liveShiftData.concierges || 0,
        ratings: liveShiftData.ratings || 0,
        maps: liveShiftData.maps || 0,
        mod: liveShiftData.mod || 0,
        countries: (liveShiftData.countries || [])
          .map((c) => ({
            name: this.getEnglishCountryName(c.name),
            visitors: c.visitors,
          }))
          .sort((a, b) => b.visitors - a.visitors),
      };
      report.shiftsDetailed.push(englishShiftDetail);

      report.overallTotal.visitors += shiftTotalVisitors;
      report.overallTotal.concierges += liveShiftData.concierges || 0;
      report.overallTotal.ratings += liveShiftData.ratings || 0;
      report.overallTotal.maps += liveShiftData.maps || 0;
      report.overallTotal.mod += liveShiftData.mod || 0;

      (liveShiftData.countries || []).forEach((country) => {
        const enCountryName = this.getEnglishCountryName(country.name);
        report.overallTotal.countriesAggregated[enCountryName] =
          (report.overallTotal.countriesAggregated[enCountryName] || 0) +
          (country.visitors || 0);
      });
    }
    report.overallTotal.countriesList = Object.entries(
      report.overallTotal.countriesAggregated
    )
      .map(([name, visitors]) => ({ name, visitors }))
      .sort((a, b) => b.visitors - a.arima);
    return report;
  },

  prepareHistoricalShiftDataForEnglishExport(dateKey, shiftKey) {
    const shiftData =
      DataManager.state.sessionHistory[dateKey]?.shifts?.[shiftKey];
    if (!shiftData) return null;

    return {
      shiftNameEn: this.getEnglishShiftName(shiftKey),
      arabicShiftName: CONFIG.SHIFT_NAMES_AR[shiftKey],
      concierges: shiftData.concierges || 0,
      ratings: shiftData.ratings || 0,
      maps: shiftData.maps || 0,
      mod: shiftData.mod || 0,
      countries: (shiftData.countries || [])
        .map((country) => ({
          name: this.getEnglishCountryName(country.name),
          visitors: country.visitors || 0,
        }))
        .sort((a, b) => b.visitors - a.visitors),
      totalVisitors: shiftData.totalVisitors || 0,
    };
  },

  prepareHistoricalDayDataForEnglishExport(dateKey) {
    const dayData = DataManager.state.sessionHistory[dateKey];
    if (!dayData || !dayData.total) return null;

    const englishShifts = {};
    Object.values(CONFIG.SHIFT_KEYS).forEach((sKey) => {
      if (dayData.shifts[sKey]) {
        englishShifts[sKey] = this.prepareHistoricalShiftDataForEnglishExport(
          dateKey,
          sKey
        );
      }
    });

    return {
      dateEn: this.getEnglishFormattedDate(dateKey),
      total: {
        visitors: dayData.total.visitors || 0,
        concierges: dayData.total.concierges || 0,
        ratings: dayData.total.ratings || 0,
        maps: dayData.total.maps || 0,
        mod: dayData.total.mod || 0,
        countries: (dayData.total.countries || [])
          .map((country) => ({
            name: this.getEnglishCountryName(country.name),
            visitors: country.visitors || 0,
          }))
          .sort((a, b) => b.visitors - a.visitors),
      },
      shifts: englishShifts,
    };
  },

  _downloadFile(filename, blob) {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
  },

  exportFullDayLiveToXLSX() {
    const data = this.prepareFullDayLiveReportDataForEnglishExport();
    const xlsxReportDate = this.getExcelFormattedDate(
      new Date().toISOString().slice(0, 10)
    );

    const wb = XLSX.utils.book_new();
    const ws_data = [];
    let currentRow = 0;

    ws_data.push(["Marsad - Full Day Live Report"]);
    currentRow++;
    ws_data.push(["Report Date:", xlsxReportDate]);
    currentRow++;
    ws_data.push([]);
    currentRow++;
    ws_data.push([]);
    currentRow++;

    const visitorTitleRow = currentRow;
    ws_data.push(["Visitor Totals by Country"]);
    currentRow++;
    ws_data.push(["Country", "Total Visitors"]);
    currentRow++;

    data.overallTotal.countriesList.forEach((country) => {
      ws_data.push([country.name, country.visitors]);
      currentRow++;
    });

    ws_data.push([]);
    currentRow++;
    ws_data.push([]);
    currentRow++;

    const shiftDetailsTitleRow = currentRow;
    ws_data.push(["Details by Shift"]);
    currentRow++;
    ws_data.push([
      "Shift Name",
      "Visitors",
      "Concierge",
      "Ratings",
      "Maps",
      "Mod",
    ]);
    currentRow++;

    data.shiftsDetailed.forEach((shift) => {
      ws_data.push([
        shift.nameEn,
        shift.totalVisitors,
        shift.concierges,
        shift.ratings,
        shift.maps,
        shift.mod,
      ]);
      currentRow++;
    });

    ws_data.push([
      "Total",
      data.overallTotal.visitors,
      data.overallTotal.concierges,
      data.overallTotal.ratings,
      data.overallTotal.maps,
      data.overallTotal.mod,
    ]);

    const ws = XLSX.utils.aoa_to_sheet(ws_data);

    const mergeSpan = 5;
    ws["!merges"] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: mergeSpan } },
      {
        s: { r: visitorTitleRow - 1, c: 0 },
        e: { r: visitorTitleRow - 1, c: mergeSpan },
      },
      {
        s: { r: shiftDetailsTitleRow - 1, c: 0 },
        e: { r: shiftDetailsTitleRow - 1, c: mergeSpan },
      },
    ];

    ws["!cols"] = [
      { wch: 35 },
      { wch: 15 },
      { wch: 12 },
      { wch: 10 },
      { wch: 10 },
      { wch: 10 },
    ];

    if (!ws["!view"]) ws["!view"] = {};
    ws["!view"].RTL = false;

    XLSX.utils.book_append_sheet(wb, ws, "Marsad Live Report");
    const fileName = `Marsad_FullDayLive_${new Date()
      .toLocaleDateString("en-CA")
      .replace(/-/g, "")}.xlsx`;
    XLSX.writeFile(wb, fileName);
  },

  exportFullDayLiveToPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: "p", unit: "mm", format: "a4" });
    doc.setFont("helvetica", "normal");

    const data = this.prepareFullDayLiveReportDataForEnglishExport();

    doc.setFontSize(18);
    doc.text(`Marsad - Full Day Live Report`, 105, 20, { align: "center" });
    doc.setFontSize(12);
    doc.text(`Report Date: ${data.reportDateEn}`, 105, 28, { align: "center" });

    let yOffset = 40;
    doc.setFontSize(14);
    doc.text("Day Totals:", 20, yOffset);
    yOffset += 8;
    doc.setFontSize(12);
    doc.text(`Total Visitors: ${data.overallTotal.visitors}`, 20, yOffset);
    yOffset += 7;
    doc.text(`Total Concierge: ${data.overallTotal.concierges}`, 20, yOffset);
    yOffset += 7;
    doc.text(`Total Ratings: ${data.overallTotal.ratings}`, 20, yOffset);
    yOffset += 7;
    doc.text(`Total Maps: ${data.overallTotal.maps}`, 20, yOffset);
    yOffset += 7;
    doc.text(`Total Mod: ${data.overallTotal.mod}`, 20, yOffset);
    yOffset += 10;

    doc.setFontSize(14);
    doc.text("Visitor Breakdown by Country (Day Total):", 20, yOffset);
    yOffset += 8;
    if (data.overallTotal.countriesList.length > 0) {
      doc.autoTable({
        head: [["Country", "Total Visitors"]],
        body: data.overallTotal.countriesList.map((c) => [c.name, c.visitors]),
        startY: yOffset,
        theme: "striped",
        styles: { font: "helvetica", fontSize: 10, cellPadding: 2 },
        headStyles: { fillColor: [41, 128, 185], textColor: 255 },
        columnStyles: { 0: { halign: "left" }, 1: { halign: "center" } },
      });
      yOffset = doc.autoTable.previous.finalY + 10;
    } else {
      doc.setFontSize(10);
      doc.text("No country data found for the day.", 20, yOffset);
      yOffset += 7;
    }

    doc.setFontSize(14);
    doc.text("Details by Shift:", 20, yOffset);
    yOffset += 7;

    data.shiftsDetailed.forEach((shift) => {
      if (yOffset > 255) {
        doc.addPage();
        yOffset = 20;
      }
      doc.setFontSize(13);
      doc.setFillColor(230, 230, 230);
      doc.rect(19, yOffset - 5, doc.internal.pageSize.getWidth() - 38, 7, "F");
      doc.setTextColor(0, 0, 0);
      doc.text(shift.nameEn, 22, yOffset);
      yOffset += 7;

      doc.setFontSize(11);
      doc.setTextColor(50, 50, 50);
      doc.text(`Visitors: ${shift.totalVisitors}`, 25, yOffset);
      doc.text(`Concierge: ${shift.concierges}`, 65, yOffset);
      doc.text(`Ratings: ${shift.ratings}`, 105, yOffset);
      doc.text(`Maps: ${shift.maps}`, 145, yOffset);
      doc.text(`Mod: ${shift.mod}`, 185, yOffset);
      yOffset += 10;

      if (shift.countries.length > 0) {
        doc.setFontSize(10);
        doc.text(`Countries for ${shift.nameEn}:`, 25, yOffset);
        yOffset += 6;
        doc.autoTable({
          head: [["Country", "Visitors"]],
          body: shift.countries.map((c) => [c.name, c.visitors]),
          startY: yOffset,
          theme: "grid",
          styles: { font: "helvetica", fontSize: 9, cellPadding: 1.5 },
          headStyles: {
            fillColor: [100, 180, 220],
            textColor: 0,
            fontSize: 9.5,
          },
          columnStyles: { 0: { halign: "left" }, 1: { halign: "center" } },
          margin: { left: 25, right: 25 },
        });
        yOffset = doc.autoTable.previous.finalY + 8;
      } else {
        doc.setFontSize(10);
        doc.text("No country data added to this shift.", 25, yOffset);
        yOffset += 7;
      }
      yOffset += 3;
    });

    doc.save(
      `Marsad_FullDayLive_${new Date()
        .toLocaleDateString("en-CA")
        .replace(/-/g, "")}.pdf`
    );
  },

  exportHistoricalShiftToPDF(dateKey, shiftKey) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: "p", unit: "mm", format: "a4" });
    doc.setFont("helvetica", "normal");

    const data = this.prepareHistoricalShiftDataForEnglishExport(
      dateKey,
      shiftKey
    );
    if (!data) {
      showCustomAlert("Could not prepare data for PDF export. No data found.");
      return;
    }

    const formattedDateEn = this.getEnglishFormattedDate(dateKey);
    doc.setFontSize(16);
    doc.text(
      `Marsad Report - ${data.shiftNameEn} - ${formattedDateEn}`,
      105,
      20,
      { align: "center" }
    );
    let yOffset = 40;
    doc.setFontSize(12);
    doc.text(`Stats:`, 20, yOffset);
    yOffset += 8;
    doc.text(`Concierge: ${data.concierges}`, 65, yOffset);
    yOffset += 7;
    doc.text(`Ratings: ${data.ratings}`, 105, yOffset);
    yOffset += 7;
    doc.text(`Maps: ${data.maps}`, 145, yOffset);
    yOffset += 7;
    doc.text(`Mod: ${data.mod}`, 185, yOffset);
    yOffset += 15;

    const tableRows = data.countries.map((c) => [c.name, c.visitors]);
    if (tableRows.length > 0) {
      tableRows.push([
        {
          content: `Total Visitors: ${data.totalVisitors}`,
          colSpan: 2,
          styles: {
            fontStyle: "bold",
            halign: "center",
            fillColor: [220, 220, 220],
          },
        },
      ]);
    } else {
      tableRows.push([
        {
          content: "No country data for this shift.",
          colSpan: 2,
          styles: { halign: "center" },
        },
      ]);
    }

    doc.autoTable({
      head: [["Country", "Number of Visitors"]],
      body: tableRows,
      startY: yOffset,
      theme: "striped",
      styles: {
        font: "helvetica",
        halign: "left",
        cellPadding: 3,
        fontSize: 10,
      },
      headStyles: {
        fillColor: [41, 128, 185],
        textColor: 255,
        halign: "center",
      },
      columnStyles: { 0: { halign: "left" }, 1: { halign: "center" } },
    });
    doc.save(
      `Marsad_Hist_${data.shiftNameEn.replace(/\s+/g, "_")}_${dateKey.replace(
        /-/g,
        ""
      )}.pdf`
    );
  },

  exportHistoricalDayToPDF(dateKey) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: "p", unit: "mm", format: "a4" });
    doc.setFont("helvetica", "normal");

    const dayReportData =
      this.prepareHistoricalDayDataForEnglishExport(dateKey);
    if (!dayReportData) {
      showCustomAlert(
        "Could not prepare day data for PDF export. No data found."
      );
      return;
    }

    doc.setFontSize(18);
    doc.text(`Marsad - Full Day Summary - ${dayReportData.dateEn}`, 105, 20, {
      align: "center",
    });
    let yOffset = 35;

    doc.setFontSize(14);
    doc.text(`Day Totals:`, 20, yOffset);
    yOffset += 8;
    doc.setFontSize(12);
    doc.text(`Total Visitors: ${dayReportData.total.visitors}`, 20, yOffset);
    yOffset += 7;
    doc.text(`Total Concierge: ${dayReportData.total.concierges}`, 20, yOffset);
    yOffset += 7;
    doc.text(`Total Ratings: ${dayReportData.total.ratings}`, 20, yOffset);
    yOffset += 7;
    doc.text(`Total Maps: ${dayReportData.total.maps}`, 20, yOffset);
    yOffset += 7;
    doc.text(`Total Mod: ${dayReportData.total.mod}`, 20, yOffset);
    yOffset += 10;

    doc.setFontSize(14);
    doc.text("Visitor Breakdown by Country (Day Total):", 20, yOffset);
    yOffset += 8;
    if (dayReportData.total.countries.length > 0) {
      doc.autoTable({
        head: [["Country", "Total Visitors"]],
        body: dayReportData.total.countries.map((c) => [c.name, c.visitors]),
        startY: yOffset,
        theme: "striped",
        styles: { font: "helvetica", fontSize: 10, cellPadding: 2 },
        headStyles: { fillColor: [41, 128, 185], textColor: 255 },
        columnStyles: { 0: { halign: "left" }, 1: { halign: "center" } },
      });
      yOffset = doc.autoTable.previous.finalY + 10;
    } else {
      doc.setFontSize(10);
      doc.text("No country data found for the day.", 20, yOffset);
      yOffset += 7;
    }

    for (const shiftKey of Object.values(CONFIG.SHIFT_KEYS)) {
      const shiftDataEn = dayReportData.shifts[shiftKey];
      if (shiftDataEn) {
        if (yOffset > 250) {
          doc.addPage();
          yOffset = 20;
        }
        doc.setFontSize(13);
        doc.setFillColor(230, 230, 230);
        doc.rect(
          19,
          yOffset - 5,
          doc.internal.pageSize.getWidth() - 38,
          7,
          "F"
        );
        doc.setTextColor(0, 0, 0);
        doc.text(shiftDataEn.shiftNameEn, 22, yOffset);
        yOffset += 7;

        doc.setFontSize(11);
        doc.setTextColor(50, 50, 50);
        doc.text(`Visitors: ${shiftDataEn.totalVisitors}`, 25, yOffset);
        doc.text(`Concierge: ${shiftDataEn.concierges}`, 85, yOffset);
        doc.text(`Ratings: ${shiftDataEn.ratings}`, 130, yOffset);
        doc.text(`Maps: ${shiftDataEn.maps}`, 170, yOffset);
        doc.text(`Mod: ${shiftDataEn.mod}`, 210, yOffset);
        yOffset += 10;

        if (shiftDataEn.countries.length > 0) {
          doc.setFontSize(10);
          doc.text(`Countries for ${shiftDataEn.shiftNameEn}:`, 25, yOffset);
          yOffset += 6;
          doc.autoTable({
            head: [["Country", "Visitors"]],
            body: shiftDataEn.countries.map((c) => [c.name, c.visitors]),
            startY: yOffset,
            theme: "grid",
            styles: { font: "helvetica", fontSize: 9, cellPadding: 1.5 },
            headStyles: {
              fillColor: [100, 180, 220],
              textColor: 0,
              fontSize: 9.5,
            },
            columnStyles: { 0: { halign: "left" }, 1: { halign: "center" } },
            margin: { left: 25, right: 25 },
          });
          yOffset = doc.autoTable.previous.finalY + 8;
        } else {
          doc.setFontSize(10);
          doc.text("No country data added to this shift.", 25, yOffset);
          yOffset += 7;
        }
        yOffset += 3;
      }
    }
    doc.save(`Marsad_Hist_Day_Summary_${dateKey.replace(/-/g, "")}.pdf`);
  },
};

// -------------------------------------------------------------------------------------
// EVENT HANDLERS & APP INITIALIZATION
// -------------------------------------------------------------------------------------
const App = {
  async init() {
    try {
      if (initialAuthToken) {
        await signInWithCustomToken(auth, initialAuthToken);
      } else {
        await signInAnonymously(auth);
      }
      onAuthStateChanged(auth, (user) => {
        if (user) {
          currentUserId = user.uid;
        } else {
          currentUserId = auth.currentUser?.uid || crypto.randomUUID();
        }
        ClockManager.loadClockVisibility();
      });
    } catch (error) {
      console.error("Error initializing Firebase Auth:", error);
      isClockVisible =
        localStorage.getItem("isClockVisible") === "false" ? false : true;
      ClockManager.applyClockVisibility();
      showNotification("فشل تهيئة المصادقة. قد لا يتم حفظ البيانات.", "error");
    }

    await DataManager.init();
    UIManager.init();
    UIManager.refreshAllUI();
    this.attachEventListeners();

    setInterval(ClockManager.updateClock, 1000);
    ClockManager.updateClock();
    ClockManager.applyClockVisibility();
  },

  attachEventListeners() {
    DOMElements.themeToggle.addEventListener("click", async () => {
      const isCurrentlyLight =
        DOMElements.body.classList.contains("light-mode");
      UIManager.updateTheme(!isCurrentlyLight);
      await DataManager.updateTheme(isCurrentlyLight ? "dark" : "light");
    });

    DOMElements.toggleClockBtn.addEventListener("click", async () => {
      isClockVisible = !isClockVisible;
      await ClockManager.saveClockVisibility(isClockVisible);
      ClockManager.applyClockVisibility();
    });

    DOMElements.timeFormatToggle.addEventListener("click", () => {
      is24HourFormat = !is24HourFormat;
      localStorage.setItem("is24HourFormat", is24HourFormat);
      ClockManager.updateClock();
    });

    DOMElements.dateFormatToggle.addEventListener("click", () => {
      isArabicDateFormat = !isArabicDateFormat;
      localStorage.setItem("isArabicDateFormat", isArabicDateFormat);
      ClockManager.updateClock();
    });

    DOMElements.shiftTabsContainer.addEventListener("click", async (e) => {
      if (e.target.classList.contains("shift-tab")) {
        await DataManager.setCurrentShift(e.target.dataset.shift);
        DataManager.cancelEditCountry();
        UIManager.refreshAllUI();
      }
    });

    DOMElements.countersContainer.addEventListener("click", async (e) => {
      if (e.target.classList.contains("counter-btn")) {
        const counterType = e.target.dataset.counter;
        const action = e.target.dataset.action;
        await DataManager.updateCounter(counterType, action);
        UIManager.renderCurrentShiftView();
        UIManager.renderSummary();
      }
    });
    CONFIG.COUNTER_TYPES.forEach((type) => {
      const inputElement = document.getElementById(`${type}Input`);
      if (inputElement) {
        inputElement.addEventListener("input", async (e) => {
          const value = await DataManager.setCounterValue(type, e.target.value);
          e.target.value = value;
          UIManager.renderSummary();
        });
      }
    });

    DOMElements.countrySearch.addEventListener("input", (e) => {
      UIManager.renderCountrySearchResults(e.target.value.trim());
    });

    DOMElements.countryResults.addEventListener("click", (e) => {
      const target = e.target.closest(".country-result");
      if (!target) return;

      if (target.classList.contains("add-new-country-prompt")) {
        UIManager.showAddCountryModal(target.dataset.searchedName);
        UIManager.hideCountrySearchResults();
      } else if (target.classList.contains("country-result")) {
        DOMElements.countrySearch.value = target.dataset.countryNameAr;
        UIManager.hideCountrySearchResults();
        DOMElements.visitorsInput.focus();
      }
    });

    document.addEventListener("click", (e) => {
      if (
        !DOMElements.countrySearch.contains(e.target) &&
        !DOMElements.countryResults.contains(e.target)
      ) {
        UIManager.hideCountrySearchResults();
      }
    });

    DOMElements.addCountryBtn.addEventListener("click", async () => {
      const countryNameAr = DOMElements.countrySearch.value.trim();
      const visitorsNum = parseInt(DOMElements.visitorsInput.value, 10);
      if (!countryNameAr || isNaN(visitorsNum) || visitorsNum <= 0) {
        showNotification("الرجاء اختيار دولة وإدخال عدد زوار صالح.", "error");
        return;
      }
      if (
        !DataManager.state.allCountries.some(
          (c) => c.arabicName === countryNameAr
        )
      ) {
        showNotification(`الدولة "${countryNameAr}" غير موجودة.`, "error");
        return;
      }
      await DataManager.addOrUpdateCountry(countryNameAr, visitorsNum);
      UIManager.refreshAllUI();
      DOMElements.countrySearch.value = "";
      DOMElements.visitorsInput.value = "";
    });

    DOMElements.countriesTableBody.addEventListener("click", async (e) => {
      const actionTarget = e.target.closest(".action-btn");
      if (!actionTarget) return;
      const action = actionTarget.dataset.action;
      const index = parseInt(actionTarget.dataset.index, 10);

      if (action === "edit-country") {
        const countryData = DataManager.prepareEditCountry(index);
        if (countryData) {
          DOMElements.countrySearch.value = countryData.name;
          DOMElements.visitorsInput.value = countryData.visitors;
          UIManager.updateCountryFormUI();
          DOMElements.countrySearch.focus();
        }
      } else if (action === "delete-country") {
        await DataManager.deleteCountryFromCurrentShift(index);
        UIManager.refreshAllUI();
      } else if (action === "increase-visitor") {
        await DataManager.updateCountryVisitors(index, "increment");
        UIManager.refreshAllUI();
      } else if (action === "decrease-visitor") {
        await DataManager.updateCountryVisitors(index, "decrement");
        UIManager.refreshAllUI();
      }
    });

    DOMElements.clearBtn.addEventListener("click", async () => {
      if (
        await showCustomConfirm(
          "هل أنت متأكد من مسح بيانات المناوبه الحالية والمناوبات التالية لها؟"
        )
      ) {
        await DataManager.clearCurrentShift();
        UIManager.refreshAllUI();
      }
    });

    DOMElements.undoBtn.addEventListener("click", async () => {
      if (await DataManager.undoLastDeletedCountry()) {
        UIManager.refreshAllUI();
      } else {
        showNotification("لا توجد عمليات حذف للتراجع عنها.", "info");
      }
    });

    DOMElements.saveCurrentShiftBtn.addEventListener("click", async () => {
      if (await DataManager.saveAllShiftsToHistory()) {
        await showCustomAlert("تم حفظ جميع المناوبات لملخص اليوم بنجاح!");
      } else {
        await showCustomAlert("فشل حفظ جميع المناوبات.");
      }
      UIManager.renderHistory();
    });

    DOMElements.exportBtn.addEventListener("click", () => {
      ExportManager.exportFullDayLiveToXLSX();
      ExportManager.exportFullDayLiveToPDF();
    });

    DOMElements.historyFilterDate.addEventListener("change", () => {
      DataManager.state.historyCurrentPage = 1;
      UIManager.renderHistory();
    });
    DOMElements.clearHistoryFilterBtn.addEventListener("click", () => {
      DOMElements.historyFilterDate.value = "";
      DataManager.state.historyCurrentPage = 1;
      UIManager.renderHistory();
    });

    DOMElements.paginationControlsContainer.addEventListener("click", (e) => {
      const pageAction = e.target.dataset.pageAction;
      if (!pageAction) return;

      const currentPage = DataManager.state.historyCurrentPage;
      const totalPages = DataManager.getTotalHistoryPages();

      if (pageAction === "prev" && currentPage > 1) {
        DataManager.state.historyCurrentPage--;
      } else if (pageAction === "next" && currentPage < totalPages) {
        DataManager.state.historyCurrentPage++;
      } else {
        return;
      }
      UIManager.renderHistory();
    });

    DOMElements.historyTableBody.addEventListener("click", async (e) => {
      const actionElement = e.target.closest("[data-action]");
      if (!actionElement) return;

      const action = actionElement.dataset.action;
      const dateKey = actionElement.dataset.date;
      const shiftKey = actionElement.dataset.shift;

      if (action === "toggle-history-expand") {
        const dateRowElement = actionElement.closest(".history-date-row");
        if (dateRowElement) UIManager.toggleHistoryRowExpansion(dateRowElement);
        return;
      }

      switch (action) {
        case "export-hist-shift":
          ExportManager.exportHistoricalShiftToPDF(dateKey, shiftKey);
          break;
        case "delete-hist-shift":
          if (
            await showCustomConfirm(
              `هل أنت متأكد من حذف بيانات المناوبه ${
                CONFIG.SHIFT_NAMES_AR[shiftKey]
              } من تاريخ ${ExportManager.getFormattedDateAr(
                dateKey
              )} وكل المناوبات التالية؟`
            )
          ) {
            if (await DataManager.deleteShiftFromHistory(dateKey, shiftKey)) {
              UIManager.renderHistory();
              await showCustomAlert(
                "تم حذف المناوبة والمناوبات التالية لها بنجاح."
              );
            } else {
              await showCustomAlert("فشل حذف المناوبة.");
            }
          }
          break;
        case "export-hist-day":
          ExportManager.exportHistoricalDayToPDF(dateKey);
          break;
        case "delete-hist-day":
          if (
            await showCustomConfirm(
              `هل أنت متأكد من حذف بيانات اليوم ${ExportManager.getFormattedDateAr(
                dateKey
              )}؟`
            )
          ) {
            if (await DataManager.deleteDayFromHistory(dateKey)) {
              UIManager.renderHistory();
              await showCustomAlert("تم حذف بيانات اليوم بنجاح.");
            } else {
              await showCustomAlert("فشل حذف بيانات اليوم.");
            }
          }
          break;
      }
    });

    DOMElements.addCountryModal.addEventListener("click", (e) => {
      if (e.target === DOMElements.addCountryModal) {
        UIManager.hideAddCountryModal();
      }
    });
  },
};

// -------------------------------------------------------------------------------------
// START THE APPLICATION
// -------------------------------------------------------------------------------------
document.addEventListener("DOMContentLoaded", async () => {
  await App.init();
});
