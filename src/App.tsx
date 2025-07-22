import { useState, useEffect, useCallback, useMemo } from "react";
import { ToastContainer, toast } from "react-toastify";

// Redux Imports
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

import type {
  ModalState,
  ShiftKey,
  CounterKey,
  CountryStat,
  LinkItem,
  LinkCategory,
  ShiftData,
} from "./types/types.ts";
import { CONFIG } from "./constants.ts";
import * as exportService from "./services/exportService.ts";

// Import View Components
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
 * Determines the current shift key based on the time of day for a given date.
 * - Morning: 8:00 AM - 3:59 PM
 * - Evening: 4:00 PM - 11:59 PM
 * - Night: 12:00 AM - 7:59 AM
 * @param {Date} date - The date to check the shift for. Defaults to now.
 * @returns {ShiftKey} The calculated shift key.
 */
const getCurrentShiftKeyByTime = (date: Date = new Date()): ShiftKey => {
  const hour = date.getHours();
  // 8am to 4pm (15:59)
  if (hour >= 8 && hour < 16) {
    return CONFIG.SHIFT_KEYS.MORNING;
  }
  // 4pm to 12am (23:59)
  if (hour >= 16) {
    return CONFIG.SHIFT_KEYS.EVENING;
  }
  // 12am to 8am (07:59)
  return CONFIG.SHIFT_KEYS.NIGHT;
};

export default function App() {
  const dispatch = useAppDispatch();
  const {
    status,
    currentPage,
    currentShiftKey,
    theme,
    dateFormat,
    shifts,
    sessionHistory,
    allCountries,
    allReviewers,
    links,
    linkCategories,
  } = useAppSelector((state) => state.app);

  const [isClockVisible, setIsClockVisible] = useState(
    localStorage.getItem("isClockVisible") !== "false"
  );
  const [modalState, setModalState] = useState<ModalState>({ type: null });
  const [isAdvancedDeleteEnabled, setIsAdvancedDeleteEnabled] = useState(false);

  // --- Notification Handler ---
  const showNotification = useCallback(
    (message: string, type: "success" | "error" | "info" = "info") => {
      toast(message, { type });
    },
    []
  );

  // --- Effects ---
  useEffect(() => {
    dispatch(initializeAppState());
  }, [dispatch]);

  // This effect handles both startup "catch-up" and ongoing automatic shift changes.
  useEffect(() => {
    if (status !== "succeeded") {
      return;
    }

    const handleAutomaticShiftChange = async (isStartupCheck: boolean) => {
      const state = store.getState().app;
      const lastShiftFromState = state.currentShiftKey;
      const lastTimestampFromState = state.lastActivityTimestamp;

      const lastActivityDate = new Date(lastTimestampFromState);
      const currentDate = new Date();
      const shiftAtLastActivity = getCurrentShiftKeyByTime(lastActivityDate);
      const shiftNow = getCurrentShiftKeyByTime(currentDate);

      // Startup logic to "catch up" on changes that happened while the app was closed
      if (isStartupCheck) {
        // Don't run if the app was just used (e.g., a page refresh)
        if (currentDate.getTime() - lastActivityDate.getTime() < 60000) {
          return;
        }

        const isNewDay =
          lastActivityDate.toDateString() !== currentDate.toDateString();
        const isAnythingToSave = Object.values(state.shifts).some(
          (s: ShiftData) =>
            s.concierges > 0 ||
            s.ratings > 0 ||
            s.maps > 0 ||
            s.mod > 0 ||
            (s.countries && s.countries.length > 0)
        );

        if (isNewDay) {
          if (isAnythingToSave) {
            showNotification(
              "مرحباً بعودتك! جاري حفظ بيانات اليوم السابق...",
              "info"
            );
            await dispatch(saveCurrentShiftsToHistory());
          }
          await dispatch(clearAllShifts());
          dispatch(updateCurrentShift(shiftNow));
          showNotification("تم بدء يوم جديد بنجاح.", "success");
          return; // End startup check here
        }

        if (shiftAtLastActivity !== shiftNow && isAnythingToSave) {
          showNotification(
            `مرحباً بعودتك! جاري حفظ بيانات مناوبة "${CONFIG.SHIFT_NAMES_AR[shiftAtLastActivity]}"...`,
            "info"
          );
          await dispatch(saveCurrentShiftsToHistory());
          dispatch(updateCurrentShift(shiftNow));
          showNotification(
            "تم الانتقال إلى المناوبة الجديدة بنجاح.",
            "success"
          );
          return; // End startup check here
        }
      }

      // Interval check logic for when the app is left open
      if (!isStartupCheck && shiftNow !== lastShiftFromState) {
        await dispatch(saveCurrentShiftsToHistory());

        if (
          lastShiftFromState === CONFIG.SHIFT_KEYS.EVENING &&
          shiftNow === CONFIG.SHIFT_KEYS.NIGHT
        ) {
          await dispatch(clearAllShifts());
        }

        dispatch(updateCurrentShift(shiftNow));
        showNotification(
          `تم التغيير إلى مناوبة "${CONFIG.SHIFT_NAMES_AR[shiftNow]}" تلقائياً`,
          "info"
        );
      }
    };

    handleAutomaticShiftChange(true); // Run the check once on startup.
    const intervalId = setInterval(
      () => handleAutomaticShiftChange(false),
      60000
    ); // Then check every minute.

    return () => clearInterval(intervalId);
  }, [status, dispatch, showNotification]);

  useEffect(() => {
    if (theme) {
      document.documentElement.classList.toggle("dark", theme === "dark");
    }
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("isClockVisible", String(isClockVisible));
  }, [isClockVisible]);

  // --- Derived State ---
  const currentShiftData = useMemo(
    () => shifts?.[currentShiftKey],
    [shifts, currentShiftKey]
  );

  const currentShiftTotalVisitors = useMemo(() => {
    if (!currentShiftData) return 0;
    return (currentShiftData.countries || []).reduce(
      (sum: number, c: CountryStat) => sum + c.visitors,
      0
    );
  }, [currentShiftData]);

  const availableYears = useMemo(
    () =>
      Array.from(
        new Set(
          Object.keys(sessionHistory).map((k) => new Date(k).getFullYear())
        )
      ).sort((a, b) => b - a),
    [sessionHistory]
  );

  // --- Event Handlers ---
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
      showNotification("اكتمل تصدير Excel بنجاح", "success");
    } catch (error) {
      console.error("Excel Export failed:", error);
      showNotification("فشل تصدير Excel. تحقق من الكونسول.", "error");
    }
  }, [shifts, allCountries, showNotification]);

  const handleExportPdf = useCallback(async () => {
    showNotification("بدء تصدير PDF...", "info");
    try {
      exportService.exportFullDayLiveToPDF(shifts, allCountries);
      showNotification("اكتمل تصدير PDF بنجاح", "success");
    } catch (error) {
      console.error("PDF Export failed:", error);
      showNotification("فشل تصدير PDF. تحقق من الكونسول.", "error");
    }
  }, [shifts, allCountries, showNotification]);

  const handleSaveToHistory = useCallback(async () => {
    dispatch(saveCurrentShiftsToHistory());
  }, [dispatch]);

  const handleDeleteHistoryShift = useCallback(
    (dateKey: string, shiftKey: ShiftKey) => {
      setModalState({
        type: "confirm",
        message: `هل أنت متأكد من حذف هذه المناوبة؟`,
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
        message: `هل أنت متأكد من حذف بيانات هذا اليوم بالكامل؟`,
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
        message: `هل أنت متأكد من حذف ${dateKeys.length} يوم/أيام من السجل؟ لا يمكن التراجع عن هذا الإجراء.`,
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
      // This will set a 'confirm' modal, effectively replacing the 'deleteMonth' modal
      handleDeleteSelectedHistoryDays(keysToDelete);
    } else {
      // If no data, show info and close the 'deleteMonth' modal
      showNotification("لا توجد بيانات مسجلة لهذا الشهر.", "info");
      setModalState({ type: null });
    }
  };

  const handleShowDeleteByMonthModal = useCallback(() => {
    setModalState({
      type: "deleteMonth",
      data: { availableYears },
    });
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
          showNotification("تم تفعيل وضع الحذف المتقدم.", "success");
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

  const handleSaveLink = (
    linkData: Omit<LinkItem, "id" | "imagePublicId"> & {
      id?: string;
      imageToUpload?: string;
      imagePublicId?: string;
    }
  ) => {
    dispatch(addOrUpdateLink(linkData)).then((result) => {
      if (addOrUpdateLink.fulfilled.match(result)) {
        setModalState({ type: null });
      }
    });
  };

  const handleDeleteLink = (id: string) => {
    setModalState({
      type: "confirm",
      message: "هل أنت متأكد من حذف هذا الرابط؟",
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

  // --- Render Logic ---
  if (status === "loading" || status === "idle") {
    return (
      <div className="flex flex-col justify-center items-center h-screen bg-light-bg dark:bg-dark-bg text-light-text dark:text-dark-text">
        <h1 className="text-6xl font-bold text-primary mb-4">مرصد</h1>
        <div className="flex items-center justify-center space-x-2" dir="ltr">
          <div
            className="w-3 h-3 bg-primary rounded-full animate-bounce"
            style={{ animationDelay: "0.0s" }}
          ></div>
          <div
            className="w-3 h-3 bg-primary rounded-full animate-bounce"
            style={{ animationDelay: "0.15s" }}
          ></div>
          <div
            className="w-3 h-3 bg-primary rounded-full animate-bounce"
            style={{ animationDelay: "0.3s" }}
          ></div>
        </div>
      </div>
    );
  }

  if (status === "failed") {
    return (
      <div className="flex justify-center items-center h-screen">
        <p>فشل تحميل التطبيق. يرجى المحاولة مرة أخرى لاحقًا.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-6 text-light-text dark:text-dark-text min-h-screen">
      <Header
        theme={theme}
        onThemeToggle={handleThemeToggle}
        onClockToggle={() => setIsClockVisible((prev) => !prev)}
        currentPage={currentPage}
        onNavigate={(page) => dispatch(setReduxCurrentPage(page))}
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

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <DashboardCard
              title="عدد الزوار"
              className="flex flex-col items-center justify-center min-h-[15rem]"
            >
              <p className="text-8xl font-bold text-light-text dark:text-dark-text">
                {currentShiftTotalVisitors}
              </p>
            </DashboardCard>

            <DashboardCard title="الإحصائيات المساندة">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

            <div className="lg:col-span-2">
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

            <div className="lg:col-span-2">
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
            onExportShift={(dateKey, shiftKey) =>
              exportService.exportHistoricalShiftToPDF(
                dateKey,
                shiftKey,
                sessionHistory[dateKey],
                allCountries
              )
            }
            onExportDay={(dateKey) =>
              exportService.exportHistoricalDayToPDF(
                dateKey,
                sessionHistory[dateKey],
                allCountries
              )
            }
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
  );
}
