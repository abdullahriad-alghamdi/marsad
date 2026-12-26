/**
 * @file App.tsx
 * @description This is the root component of the Marsad application.
 * It orchestrates the entire UI, manages application state via Redux and local state,
 * and handles core logic like automatic shift changes and navigation.
 */

// --- React and Library Imports ---
import { useState, useEffect, useCallback, useMemo } from "react";
import { ToastContainer, toast } from "react-toastify";

// --- Redux Imports ---
import { useAppSelector, useAppDispatch } from "./store/hooks.ts";
import { store } from "./store/index.ts";
import {
  initializeAppState,
  updateTheme,
  updateCurrentShift,
  updateCounter,
  addOrUpdateCountry,
  updateCountryVisitors,
  deleteCountry,
  saveCurrentShiftsToHistory,
  clearAllShifts,
  deleteShiftFromHistory,
  deleteDayFromHistory,
  deleteMultipleDaysFromHistory,
  addNewCountryDefinition,
  addNewReviewerDefinition,
  addLinkCategory,
  updateLinkCategory,
  deleteLinkCategory,
  updateLinkCategoryOrder,
  addOrUpdateLink,
  deleteLink,
  setCurrentPage as setReduxCurrentPage,
  updateDateFormat,
} from "./store/appSlice.ts";

// --- Type and Constant Imports ---
import type {
  ModalState,
  ShiftKey,
  CounterKey,
  CountryStat,
  LinkItem,
  LinkCategory,
  ShiftData,
  Page,
} from "./types/types.ts";
import { CONFIG } from "./constants.ts";
import * as exportService from "./services/exportService.ts";

// --- Component Imports ---
import Header from "./components/Header.tsx";
import Clock from "./components/Clock.tsx";
import ShiftTabs from "./components/ShiftTabs.tsx";
import DashboardCard from "./components/DashboardCard.tsx";
import Counter from "./components/Counter.tsx";
import VisitorRegistration from "./components/VisitorRegistration.tsx";
import SessionSummary from "./components/SessionSummary.tsx";
import Controls from "./components/Controls.tsx";
import SessionHistoryView from "./components/SessionHistory.tsx";
import Modal from "./components/Modal.tsx";
import DailyReport from "./components/DailyReport.tsx";
import LinksPage from "./components/LinksPage.tsx";

/**
 * Determines the current shift key ('night', 'morning', 'evening') based on the time of day.
 * - Morning: 8:00 AM to 3:59 PM (08:00 - 15:59)
 * - Evening: 4:00 PM to 11:59 PM (16:00 - 23:59)
 * - Night: 12:00 AM to 7:59 AM (00:00 - 07:59)
 * @param {Date} [date=new Date()] - The date to check the shift for. Defaults to the current time.
 * @returns {ShiftKey} The calculated shift key.
 */
const getCurrentShiftKeyByTime = (date: Date = new Date()): ShiftKey => {
  const hour = date.getHours();
  if (hour >= 8 && hour < 16) return CONFIG.SHIFT_KEYS.MORNING; // 8am to 3:59pm
  if (hour >= 16) return CONFIG.SHIFT_KEYS.EVENING; // 4pm to 11:59pm
  return CONFIG.SHIFT_KEYS.NIGHT; // 12am to 7:59am
};

// True when this browser has opened the site before (loader only shows on first visit).
const HAS_VISITED_BEFORE = (() => {
  try {
    return localStorage.getItem("marsad-visited") === "1";
  } catch {
    return false;
  }
})();

// Skeleton for the reloading page content only (header stays real above it).
const PageSkeleton = ({ page }: { page: Page }) => {
  if (page === "links") {
    return (
      <main aria-busy="true">
        <div className="links-toolbar">
          <div className="skeleton skeleton--search" />
          <div className="links-toolbar__actions">
            <div className="skeleton skeleton--btn" />
            <div className="skeleton skeleton--btn" />
          </div>
        </div>
        <div className="links-groups">
          <section>
            <div className="skeleton skeleton--group-title" />
            <div className="links-grid">
              {Array.from({ length: 6 }).map((_, i) => (
                <div className="link-card" key={i}>
                  <div className="skeleton skeleton--link-image" />
                  <div className="link-card__body">
                    <div className="skeleton skeleton--line" style={{ width: "60%" }} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    );
  }

  if (page === "reports") {
    const field = (
      <div className="skeleton-field">
        <div className="skeleton skeleton--label" />
        <div className="skeleton skeleton--input" />
      </div>
    );
    return (
      <main className="skeleton-form" aria-busy="true">
        <div className="skeleton-form-head">
          <div className="skeleton skeleton--title" />
        </div>
        <div className="skeleton-tabs-row">
          {Array.from({ length: 4 }).map((_, i) => (
            <div className="skeleton skeleton--tab" key={i} />
          ))}
        </div>
        <div className="skeleton-form-card">
          <div className="skeleton-fields-grid">
            {field}
            {field}
          </div>
          {field}
          {field}
          {field}
        </div>
      </main>
    );
  }

  return (
    <div aria-busy="true">
      <div className="clock">
        <div className="skeleton skeleton--clock-time" />
        <div className="skeleton skeleton--clock-date" />
        <div className="clock__actions">
          <div className="skeleton skeleton--clock-btn" />
          <div className="skeleton skeleton--clock-btn" />
        </div>
      </div>
      <div className="shift-tabs">
        {Array.from({ length: 3 }).map((_, i) => (
          <div className="skeleton skeleton--shift-tab" key={i} />
        ))}
      </div>
      <div className="dashboard-grid">
        <div className="card card--center">
          <div className="skeleton skeleton--card-title" />
          <div className="skeleton skeleton--big" />
        </div>
        <div className="card">
          <div className="skeleton skeleton--card-title" />
          <div className="counters-grid">
            {Array.from({ length: 4 }).map((_, i) => (
              <div className="counter" key={i}>
                <div className="skeleton skeleton--counter-label" />
                <div className="skeleton skeleton--counter-row" />
              </div>
            ))}
          </div>
        </div>
        <div className="card dashboard-grid__full" style={{ minHeight: "16.5rem" }}>
          <div className="skeleton skeleton--line" style={{ width: "40%" }} />
          <div className="skeleton skeleton--line" style={{ width: "90%" }} />
          <div className="skeleton skeleton--line" style={{ width: "75%" }} />
        </div>
        <div className="card dashboard-grid__full" style={{ minHeight: "10rem" }}>
          <div className="skeleton skeleton--line" style={{ width: "35%" }} />
          <div className="skeleton skeleton--line" style={{ width: "65%" }} />
        </div>
      </div>
      <div className="controls">
        {Array.from({ length: 3 }).map((_, i) => (
          <div className="skeleton skeleton--control-btn" key={i} />
        ))}
      </div>
      <div className="card">
        <div className="skeleton skeleton--card-title" style={{ width: "30%" }} />
        <div className="history-toolbar">
          <div className="history-filters">
            <div className="skeleton skeleton--hist-input" />
            <div className="skeleton skeleton--hist-search" />
            <div className="skeleton skeleton--hist-btn" />
          </div>
          <div className="history-pagination">
            <div className="skeleton skeleton--hist-page-btn" />
            <div className="skeleton skeleton--hist-page-label" />
            <div className="skeleton skeleton--hist-page-btn" />
          </div>
        </div>
        <div className="history-actions-bar">
          <div className="history-actions">
            <div className="skeleton skeleton--hist-page-btn" style={{ width: "8rem" }} />
          </div>
          <div className="history-select-all">
            <div className="skeleton skeleton--select-all-label" />
            <div className="skeleton skeleton--checkbox" />
          </div>
        </div>
        <div className="history-list">
          {Array.from({ length: 3 }).map((_, i) => (
            <div className="history-day" key={i}>
              <div className="history-day__header">
                <div className="history-day__title-wrap">
                  <div className="skeleton skeleton--day-title" />
                </div>
                <div className="history-day__meta">
                  {Array.from({ length: 5 }).map((_, j) => (
                    <div className="skeleton skeleton--day-meta" key={j} />
                  ))}
                  <div className="skeleton skeleton--chevron" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/**
 * The main application component.
 */
export default function App() {
  // --- Redux State and Dispatch ---
  const dispatch = useAppDispatch();
  const {
    status, // Status of the initial data load ('idle', 'loading', 'succeeded', 'failed')
    currentPage, // The currently active page ('dashboard', 'reports', 'links')
    currentShiftKey, // The currently active shift ('night', 'morning', 'evening')
    theme, // UI theme ('light' or 'dark')
    dateFormat, // Date format ('gregorian' or 'hijri')
    shifts, // Live data for all three shifts
    sessionHistory, // Historical data of past sessions
    allCountries, // List of all defined countries
    allReviewers, // List of all defined reviewers
    links, // List of all defined links
    linkCategories, // List of all link categories
  } = useAppSelector((state) => state.app);

  // --- Local Component State ---
  const [isClockVisible, setIsClockVisible] = useState(
    // Persist clock visibility in localStorage
    localStorage.getItem("isClockVisible") !== "false"
  );
  const [modalState, setModalState] = useState<ModalState>({ type: null }); // Manages the currently open modal
  const [isAdvancedDeleteEnabled, setIsAdvancedDeleteEnabled] = useState(false); // Toggles advanced history deletion features

  // --- Memoized Callbacks and Functions ---

  /**
   * Displays a toast notification.
   * useCallback ensures the function reference is stable across re-renders.
   */
  const showNotification = useCallback(
    (message: string, type: "success" | "error" | "info" = "info") => {
      toast(message, { type });
    },
    []
  );

  // --- Effects ---

  /**
   * Effect to initialize the application state on first render.
   * It dispatches the `initializeAppState` thunk which fetches data from Firebase.
   */
  useEffect(() => {
    try {
      localStorage.setItem("marsad-visited", "1");
    } catch {
      // storage unavailable; loader will show every load
    }
    dispatch(initializeAppState());
  }, [dispatch]);

  /**
   * Core effect for handling automatic shift changes.
   * This runs on app startup ("catch-up" check) and every minute thereafter.
   * It ensures data from previous shifts or days is saved if the app was closed.
   */
  useEffect(() => {
    // Don't run until the initial data load has succeeded.
    if (status !== "succeeded") {
      return;
    }

    /**
     * Checks for shift or day boundaries and performs necessary actions like
     * saving history and clearing data.
     * @param {boolean} isStartupCheck - If true, performs a "catch-up" check for time passed while the app was closed.
     */
    const handleAutomaticShiftChange = async (isStartupCheck: boolean) => {
      // Get the latest state directly from the store to ensure we have the most current data.
      const state = store.getState().app;
      const lastShiftFromState = state.currentShiftKey;
      const lastTimestampFromState = state.lastActivityTimestamp;

      const lastActivityDate = new Date(lastTimestampFromState);
      const currentDate = new Date();
      const shiftAtLastActivity = getCurrentShiftKeyByTime(lastActivityDate);
      const shiftNow = getCurrentShiftKeyByTime(currentDate);

      const isAnythingToSave = Object.values(state.shifts).some(
        (s: ShiftData) =>
          s.concierges > 0 ||
          s.ratings > 0 ||
          s.maps > 0 ||
          s.mod > 0 ||
          (s.countries && s.countries.length > 0)
      );

      // --- Startup "Catch-up" Logic ---
      if (isStartupCheck) {
        // Avoid running on a simple page refresh (if last activity was < 1 min ago).
        if (currentDate.getTime() - lastActivityDate.getTime() < 60000) {
          return;
        }

        const isNewDay =
          lastActivityDate.toDateString() !== currentDate.toDateString();

        // If a new day has started since the last activity...
        if (isNewDay) {
          if (isAnythingToSave) {
            showNotification(
              "حيّاك من جديد — نحفظ بيانات أمس الآن…",
              "info"
            );
            await dispatch(
              saveCurrentShiftsToHistory({ dateToSave: lastTimestampFromState })
            );
          }
          await dispatch(clearAllShifts());
          dispatch(updateCurrentShift(shiftNow));
          showNotification("بدأنا يومًا جديدًا.", "success");
          return; // End startup check here
        }

        // If it's the same day, but the shift has changed...
        if (shiftAtLastActivity !== shiftNow && isAnythingToSave) {
          showNotification(
            `حيّاك من جديد — نحفظ بيانات مناوبة «${CONFIG.SHIFT_NAMES_AR[shiftAtLastActivity]}» الآن…`,
            "info"
          );
          await dispatch(
            saveCurrentShiftsToHistory({ dateToSave: lastTimestampFromState })
          );
          dispatch(updateCurrentShift(shiftNow));
          showNotification(
            "انتقلنا إلى المناوبة الجديدة.",
            "success"
          );
          return; // End startup check here
        }
      }

      // --- Ongoing Interval Check Logic (for when the app is left open) ---
      if (!isStartupCheck && shiftNow !== lastShiftFromState) {
        // Save the data of the shift that just ended.
        await dispatch(
          saveCurrentShiftsToHistory({ dateToSave: lastTimestampFromState })
        );

        // If the day changed (evening -> night), clear all shift data for the new day.
        if (
          lastShiftFromState === CONFIG.SHIFT_KEYS.EVENING &&
          shiftNow === CONFIG.SHIFT_KEYS.NIGHT
        ) {
          await dispatch(clearAllShifts());
        }

        // Update the current shift in the UI.
        dispatch(updateCurrentShift(shiftNow));
        showNotification(
          `تغيّرت المناوبة تلقائيًا إلى «${CONFIG.SHIFT_NAMES_AR[shiftNow]}»`,
          "info"
        );
      }
    };

    handleAutomaticShiftChange(true); // Run the check once on startup.
    const intervalId = setInterval(
      () => handleAutomaticShiftChange(false),
      60000
    ); // Then check every minute.

    // Cleanup interval on component unmount.
    return () => clearInterval(intervalId);
  }, [status, dispatch, showNotification]);

  /**
   * Effect to toggle the 'dark' class on the HTML element when the theme changes.
   */
  useEffect(() => {
    if (theme) {
      document.documentElement.classList.toggle("dark", theme === "dark");
      localStorage.setItem("theme", theme);
    }
  }, [theme]);

  /**
   * Effect to persist the clock visibility setting to localStorage.
   */
  useEffect(() => {
    localStorage.setItem("isClockVisible", String(isClockVisible));
  }, [isClockVisible]);

  /**
   * Effect to persist the current page so a reload stays on the same page.
   */
  useEffect(() => {
    localStorage.setItem("currentPage", currentPage);
  }, [currentPage]);

  // --- Derived State (Memoized for performance) ---

  /**
   * Memoizes the data for the currently active shift.
   * It only recalculates when `shifts` or `currentShiftKey` changes.
   */
  const currentShiftData = useMemo(
    () => shifts?.[currentShiftKey],
    [shifts, currentShiftKey]
  );

  /**
   * Memoizes the total number of visitors for the current shift.
   * It only recalculates when `currentShiftData` changes.
   */
  const currentShiftTotalVisitors = useMemo(() => {
    if (!currentShiftData) return 0;
    return (currentShiftData.countries || []).reduce(
      (sum: number, c: CountryStat) => sum + c.visitors,
      0
    );
  }, [currentShiftData]);

  /**
   * Memoizes the list of available years from the session history for filtering.
   */
  const availableYears = useMemo(
    () =>
      Array.from(
        new Set(
          Object.keys(sessionHistory).map((k) => new Date(k).getFullYear())
        )
      ).sort((a, b) => b - a),
    [sessionHistory]
  );

  // --- Event Handlers (wrapped in useCallback for performance) ---

  const handleThemeToggle = useCallback(() => {
    const newTheme = theme === "light" ? "dark" : "light";
    dispatch(updateTheme(newTheme));
  }, [theme, dispatch]);

  const handleDateFormatToggle = useCallback(() => {
    const newFormat = dateFormat === "gregorian" ? "hijri" : "gregorian";
    dispatch(updateDateFormat(newFormat));
  }, [dateFormat, dispatch]);

  const handleCounterChange = useCallback(
    async (
      key: CounterKey,
      op: "increment" | "decrement" | "set",
      value?: number
    ) => {
      if (!currentShiftData || !currentShiftKey) return;
      dispatch(
        updateCounter({
          shiftKey: currentShiftKey,
          counterKey: key,
          operation: op,
          value,
        })
      );
    },
    [currentShiftData, currentShiftKey, dispatch]
  );

  const handleAddOrUpdateCountry = useCallback(
    async (name: string, visitors: number) => {
      if (!currentShiftData || !currentShiftKey) return;
      dispatch(
        addOrUpdateCountry({
          shiftKey: currentShiftKey,
          countryName: name,
          visitors,
        })
      );
    },
    [currentShiftData, currentShiftKey, dispatch]
  );

  const handleUpdateCountryVisitors = useCallback(
    async (
      index: number,
      op: "increment" | "decrement" | "set",
      value?: number
    ) => {
      if (!currentShiftData || !currentShiftKey) return;
      dispatch(
        updateCountryVisitors({
          shiftKey: currentShiftKey,
          countryIndex: index,
          operation: op,
          value,
        })
      );
    },
    [currentShiftData, currentShiftKey, dispatch]
  );

  const handleDeleteCountry = useCallback(
    async (index: number) => {
      if (!currentShiftData || !currentShiftKey) return;
      dispatch(
        deleteCountry({ shiftKey: currentShiftKey, countryIndex: index })
      );
    },
    [currentShiftData, currentShiftKey, dispatch]
  );

  const handleExportExcel = useCallback(async () => {
    showNotification("بدء تصدير Excel...", "info");
    try {
      await exportService.exportFullDayLiveToXLSX(shifts, allCountries);
      showNotification("أُنشئ ملف Excel", "success");
    } catch (_error) {
      showNotification("تعذّر إنشاء ملف Excel — أعد المحاولة", "error");
    }
  }, [shifts, allCountries, showNotification]);

  const handleExportPdf = useCallback(async () => {
    showNotification("بدء تصدير PDF...", "info");
    try {
      await exportService.exportFullDayLiveToPDF(shifts, allCountries);
      showNotification("أُنشئ ملف PDF", "success");
    } catch (_error) {
      showNotification("تعذّر إنشاء ملف PDF — أعد المحاولة", "error");
    }
  }, [shifts, allCountries, showNotification]);

  const handleSaveToHistory = useCallback(async () => {
    dispatch(saveCurrentShiftsToHistory());
  }, [dispatch]);

  const handleDeleteHistoryShift = useCallback(
    (dateKey: string, shiftKey: ShiftKey) => {
      setModalState({
        type: "confirm",
        confirmLabel: "حذف المناوبة",
        message: `حذف هذه المناوبة نهائيًا؟`,
        onConfirm: async () => {
          dispatch(deleteShiftFromHistory({ dateKey, shiftKey }));
        },
      });
    },
    [dispatch]
  );

  const handleDeleteHistoryDay = useCallback(
    (dateKey: string) => {
      setModalState({
        type: "confirm",
        confirmLabel: "حذف اليوم",
        message: `حذف بيانات هذا اليوم نهائيًا؟`,
        onConfirm: async () => {
          dispatch(deleteDayFromHistory(dateKey));
        },
      });
    },
    [dispatch]
  );

  const handleDeleteSelectedHistoryDays = useCallback(
    (dateKeys: string[]) => {
      if (dateKeys.length === 0) return;
      setModalState({
        type: "confirm",
        confirmLabel: "حذف الأيام",
        message: `حذف ${dateKeys.length} من الأيام نهائيًا؟ لا يمكن التراجع.`,
        onConfirm: () => {
          dispatch(deleteMultipleDaysFromHistory(dateKeys));
        },
      });
    },
    [dispatch]
  );

  const handleDeleteHistoryByMonth = (year: number, month: number) => {
    const keysToDelete = Object.keys(sessionHistory).filter((key) => {
      const date = new Date(key);
      return date.getFullYear() === year && date.getMonth() === month - 1;
    });

    if (keysToDelete.length > 0) {
      handleDeleteSelectedHistoryDays(keysToDelete);
    } else {
      showNotification("لا بيانات مسجلة في هذا الشهر.", "info");
      setModalState({ type: null });
    }
  };

  // --- Modal Opening Handlers ---
  const handleShowDeleteByMonthModal = useCallback(() => {
    setModalState({ type: "deleteMonth", data: { availableYears } });
  }, [availableYears]);

  const handleShowAddCountryModal = useCallback((searchedName: string = "") => {
    setModalState({ type: "addCountry", data: { searchedName } });
  }, []);

  const handleShowAddReviewerModal = useCallback(
    (searchedName: string = "") => {
      setModalState({ type: "addReviewer", data: { searchedName } });
    },
    []
  );

  const handleAddNewCountry = async (
    arabicName: string,
    englishName: string
  ) => {
    const resultAction = await dispatch(
      addNewCountryDefinition({ arabicName, englishName })
    );
    if (addNewCountryDefinition.fulfilled.match(resultAction)) {
      return resultAction.payload;
    }
    return null;
  };

  const handleAddNewReviewer = async (
    arabicName: string,
    englishName: string
  ) => {
    const resultAction = await dispatch(
      addNewReviewerDefinition({ arabicName, englishName })
    );
    if (addNewReviewerDefinition.fulfilled.match(resultAction)) {
      return resultAction.payload;
    }
    return null;
  };

  const handleShowCountriesModal = (
    countries: CountryStat[],
    title: string
  ) => {
    setModalState({ type: "showCountries", data: { countries, title } });
  };

  const handleRequestAdvancedDelete = () => {
    setModalState({
      type: "passwordPrompt",
      onConfirm: (password) => {
        if (password === CONFIG.ADMIN_PASSWORD) {
          setIsAdvancedDeleteEnabled(true);
          showNotification("فعّلنا وضع الحذف المتقدم.", "success");
        } else {
          showNotification("كلمة المرور غير صحيحة.", "error");
        }
      },
    });
  };

  // --- Link Management Handlers ---
  const handleShowAddEditLinkModal = (link?: LinkItem) => {
    setModalState({ type: "addEditLink", data: { link } });
  };
  const handleShowManageCategoriesModal = () => {
    setModalState({ type: "manageCategories" });
  };

  const handleSaveLink = async (
    linkData: Omit<LinkItem, "id" | "imagePublicId"> & {
      id?: string;
      imageToUpload?: string;
      imagePublicId?: string;
    }
  ): Promise<void> => {
    const result = await dispatch(addOrUpdateLink(linkData));
    if (addOrUpdateLink.fulfilled.match(result)) {
      setModalState({ type: null });
    }
  };

  const handleDeleteLink = (id: string) => {
    setModalState({
      type: "confirm",
      confirmLabel: "حذف الرابط",
      message: "حذف هذا الرابط نهائيًا؟",
      onConfirm: () => {
        dispatch(deleteLink(id));
      },
    });
  };

  const handleAddCategory = (name: string) => {
    dispatch(addLinkCategory(name));
  };
  const handleUpdateCategory = (id: string, name: string) => {
    dispatch(updateLinkCategory({ id, name }));
  };
  const handleDeleteCategory = (id: string) => {
    dispatch(deleteLinkCategory(id));
  };
  const handleUpdateCategoryOrder = (categories: LinkCategory[]) => {
    dispatch(updateLinkCategoryOrder(categories));
  };

  // --- Conditional Rendering ---

  // Loading State (first visit: branded loader)
  if ((status === "loading" || status === "idle") && !HAS_VISITED_BEFORE) {
    return (
      <div className="loading-screen">
        <h1 className="loading-screen__title">مرصد</h1>
        <div className="loading-dots" dir="ltr" aria-label="loading">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    );
  }

  // Repeat visit: keep the real header, skeleton only the reloading page content
  // (rendering real pages pre-load would flash empty states like "no links match").
  if (status === "loading" || status === "idle") {
    return (
      <div className="app">
        <div className="container">
          <Header
            theme={theme}
            onThemeToggle={handleThemeToggle}
            onClockToggle={() => setIsClockVisible((prev) => !prev)}
            currentPage={currentPage}
            onNavigate={(page: Page) => dispatch(setReduxCurrentPage(page))}
          />
          <PageSkeleton page={currentPage} />
        </div>
      </div>
    );
  }

  // Failed State
  if (status === "failed") {
    return (
      <div className="loading-screen">
        <p>تعذّر تحميل البيانات — أعد تحميل الصفحة</p>
      </div>
    );
  }

  // --- Main Render ---
  return (
    <div className="app">
      <div className="container">
      <Header
        theme={theme}
        onThemeToggle={handleThemeToggle}
        onClockToggle={() => setIsClockVisible((prev) => !prev)}
        currentPage={currentPage}
        onNavigate={(page: Page) => dispatch(setReduxCurrentPage(page))}
      />

      {currentPage === "dashboard" && isClockVisible && (
        <Clock
          dateFormat={dateFormat}
          onDateFormatToggle={handleDateFormatToggle}
        />
      )}

      {currentPage === "dashboard" && currentShiftData && (
        <div className="animate-fade-in-down">
          <ShiftTabs currentShiftKey={currentShiftKey} />

          <div className="dashboard-grid">
            <DashboardCard
              title="عدد الزوار"
              className="card--center"
            >
              <p className="big-number">
                {currentShiftTotalVisitors}
              </p>
            </DashboardCard>

            <DashboardCard title="الإحصائيات المساندة">
              <div className="counters-grid">
                {CONFIG.COUNTER_KEYS.map((key) => (
                  <Counter
                    key={key}
                    label={CONFIG.COUNTER_NAMES_AR[key]}
                    value={currentShiftData[key]}
                    onUpdate={(op, val) => handleCounterChange(key, op, val)}
                  />
                ))}
              </div>
            </DashboardCard>

            <div className="dashboard-grid__full">
              <VisitorRegistration
                shiftData={currentShiftData}
                allCountries={allCountries}
                onAddOrUpdateCountry={handleAddOrUpdateCountry}
                onDeleteCountry={handleDeleteCountry}
                onUpdateVisitors={handleUpdateCountryVisitors}
                onShowAddCountryModal={handleShowAddCountryModal}
                showNotification={showNotification}
              />
            </div>

            <div className="dashboard-grid__full">
              <SessionSummary
                shifts={shifts}
                currentShiftKey={currentShiftKey}
              />
            </div>
          </div>

          <Controls
            onExportExcel={handleExportExcel}
            onExportPdf={handleExportPdf}
            onSaveToHistory={handleSaveToHistory}
          />

          <SessionHistoryView
            history={sessionHistory}
            onDeleteShift={handleDeleteHistoryShift}
            onDeleteDay={handleDeleteHistoryDay}
            onDeleteSelectedDays={handleDeleteSelectedHistoryDays}
            onShowDeleteByMonthModal={handleShowDeleteByMonthModal}
            onExportShift={async (dateKey, shiftKey) => {
              try {
                await exportService.exportHistoricalShiftToPDF(
                  dateKey,
                  shiftKey,
                  sessionHistory[dateKey],
                  allCountries
                );
              } catch (_error) {
                showNotification("تعذّر إنشاء ملف PDF — أعد المحاولة", "error");
              }
            }}
            onExportDay={async (dateKey) => {
              try {
                await exportService.exportHistoricalDayToPDF(
                  dateKey,
                  sessionHistory[dateKey],
                  allCountries
                );
              } catch (_error) {
                showNotification("تعذّر إنشاء ملف PDF — أعد المحاولة", "error");
              }
            }}
            onShowCountriesModal={handleShowCountriesModal}
            isAdvancedDeleteEnabled={isAdvancedDeleteEnabled}
            onRequestAdvancedDelete={handleRequestAdvancedDelete}
            dateFormat={dateFormat}
          />
        </div>
      )}

      {currentPage === "reports" && currentShiftData && (
        <DailyReport
          currentShiftKey={currentShiftKey}
          currentShiftName={CONFIG.SHIFT_NAMES_AR[currentShiftKey]}
          shiftDataForReport={currentShiftData}
          allReviewers={allReviewers}
          onShowAddReviewerModal={handleShowAddReviewerModal}
          theme={theme}
          onNavigate={(page) => dispatch(setReduxCurrentPage(page))}
        />
      )}

      {currentPage === "links" && (
        <LinksPage
          links={links}
          categories={linkCategories}
          onAddLink={() => handleShowAddEditLinkModal()}
          onEditLink={(link: LinkItem) => handleShowAddEditLinkModal(link)}
          onDeleteLink={handleDeleteLink}
          onManageCategories={handleShowManageCategoriesModal}
        />
      )}

      {/* The Modal component is rendered here and its visibility is controlled by modalState */}
      <Modal
        modalState={modalState}
        setModalState={setModalState}
        onAddNewCountry={handleAddNewCountry}
        onAddNewReviewer={handleAddNewReviewer}
        onDeleteByMonth={handleDeleteHistoryByMonth}
        onSaveLink={handleSaveLink}
        linkCategories={linkCategories}
        onAddCategory={handleAddCategory}
        onUpdateCategory={handleUpdateCategory}
        onDeleteCategory={handleDeleteCategory}
        onUpdateCategoryOrder={handleUpdateCategoryOrder}
      />

      {/* ToastContainer for displaying notifications throughout the app */}
      <ToastContainer
        position="top-left"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={true}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme={theme}
      />
      </div>
    </div>
  );
}
