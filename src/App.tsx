import { useState, useEffect, useCallback, useMemo } from "react";
import { ToastContainer, toast } from "react-toastify";

// Redux Imports
import { useAppSelector, useAppDispatch } from "./store/hooks";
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
} from "./store/appSlice";

import { ModalState, ShiftKey, CounterKey, CountryStat, LinkItem, LinkCategory } from "./types";
import { CONFIG } from "./constants";
import * as exportService from "./services/exportService";

// Import View Components
import Header from "./components/Header";
import Clock from "./components/Clock";
import ShiftTabs from "./components/ShiftTabs";
import DashboardCard from "./components/DashboardCard";
import Counter from "./components/Counter";
import VisitorRegistration from "./components/VisitorRegistration";
import SessionSummary from "./components/SessionSummary";
import Controls from "./components/Controls";
import SessionHistoryView from "./components/SessionHistory";
import Modal from "./components/Modal";
import DailyReport from "./components/DailyReport";
import LinksPage from "./components/LinksPage";

/**
 * Determines the current shift key based on the time of day.
 * - Morning: 8:00 AM - 3:59 PM
 * - Evening: 4:00 PM - 11:59 PM
 * - Night: 12:00 AM - 7:59 AM
 * @returns {ShiftKey} The calculated shift key.
 */
const getCurrentShiftKeyByTime = (): ShiftKey => {
  const hour = new Date().getHours();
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
    currentShiftKey,
    theme,
    shifts,
    sessionHistory,
    allCountries,
    allReviewers,
    links,
    linkCategories,
    currentPage,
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

  // This effect handles the automatic shift change based on time.
  useEffect(() => {
    if (status !== "succeeded") {
      return;
    }

    const checkAndSetShift = () => {
      const timeBasedShift = getCurrentShiftKeyByTime();
      if (timeBasedShift !== currentShiftKey) {
        dispatch(updateCurrentShift(timeBasedShift));
        showNotification(
          `تم التغيير إلى مناوبة "${CONFIG.SHIFT_NAMES_AR[timeBasedShift]}" تلقائياً`,
          "info"
        );
      }
    };

    checkAndSetShift();
    const intervalId = setInterval(checkAndSetShift, 60000); // Check every minute
    return () => clearInterval(intervalId);
  }, [status, currentShiftKey, dispatch, showNotification]);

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
  const currentShiftTotalVisitors = useMemo(
    () =>
      currentShiftData?.countries.reduce((sum, c) => sum + c.visitors, 0) ?? 0,
    [currentShiftData]
  );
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

  const handleShiftChange = useCallback(
    (shiftKey: ShiftKey) => {
      dispatch(updateCurrentShift(shiftKey));
    },
    [dispatch]
  );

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

  const handleSaveToHistory = useCallback(async () => {
    dispatch(saveCurrentShiftsToHistory());
  }, [dispatch]);

  const handleClearAllShifts = useCallback(async () => {
    dispatch(clearAllShifts());
  }, [dispatch]);

  const handleRequestClearAllShifts = useCallback(() => {
    setModalState({
      type: "confirm",
      message:
        "هل أنت متأكد من أنك تريد مسح جميع بيانات المناوبات الحالية؟ لا يمكن التراجع عن هذا الإجراء.",
      onConfirm: handleClearAllShifts,
    });
  }, [handleClearAllShifts]);

  const handleDeleteHistoryShift = useCallback(
    (dateKey: string, shiftKey: ShiftKey) => {
      setModalState({
        type: "confirm",
        message: `هل أنت متأكد من حذف هذه المناوبة وكل المناوبات التالية لها في هذا اليوم؟`,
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

  const handleDeleteHistoryByMonth = useCallback(
    (year: number, month: number) => {
      const keysToDelete = Object.keys(sessionHistory).filter((key) => {
        const d = new Date(key);
        return d.getFullYear() === year && d.getMonth() === month - 1;
      });

      if (keysToDelete.length > 0) {
        handleDeleteSelectedHistoryDays(keysToDelete);
      } else {
        showNotification(`لا توجد بيانات مسجلة لشهر ${month}/${year}.`, "info");
      }
    },
    [sessionHistory, handleDeleteSelectedHistoryDays, showNotification]
  );

  const handleAddNewCountry = useCallback(
    async (arabicName: string, englishName: string) => {
      const resultAction = await dispatch(
        addNewCountryDefinition({ arabicName, englishName })
      );
      if (addNewCountryDefinition.fulfilled.match(resultAction)) {
        return resultAction.payload;
      }
      return null;
    },
    [dispatch]
  );

  const handleAddNewReviewer = useCallback(
    async (arabicName: string, englishName: string) => {
      const resultAction = await dispatch(
        addNewReviewerDefinition({ arabicName, englishName })
      );
      if (addNewReviewerDefinition.fulfilled.match(resultAction)) {
        return resultAction.payload;
      }
      return null;
    },
    [dispatch]
  );
  
  // --- Links Feature Handlers ---
  const handleAddCategory = useCallback((name: string) => {
      dispatch(addLinkCategory(name));
  }, [dispatch]);

  const handleUpdateCategory = useCallback((id: string, name: string) => {
      dispatch(updateLinkCategory({ id, name }));
  }, [dispatch]);
  
  const handleDeleteCategory = useCallback((id: string) => {
      dispatch(deleteLinkCategory(id));
  }, [dispatch]);
  
  const handleUpdateCategoryOrder = useCallback((orderedCategories: LinkCategory[]) => {
      dispatch(updateLinkCategoryOrder(orderedCategories));
  }, [dispatch]);

  const handleSaveLink = useCallback((linkData: Omit<LinkItem, 'id' | 'imagePublicId'> & {id?:string, imageToUpload?: string, imagePublicId?: string}) => {
      dispatch(addOrUpdateLink(linkData));
      setModalState({ type: null }); // Close modal from parent after dispatching
  }, [dispatch]);

  const handleDeleteLink = useCallback((id: string) => {
      setModalState({
          type: 'confirm',
          message: 'هل أنت متأكد من حذف هذا الرابط؟',
          onConfirm: () => dispatch(deleteLink(id))
      });
  }, [dispatch]);


  const handleCheckPassword = useCallback(
    (password: string) => {
      if (password === CONFIG.ADMIN_PASSWORD) {
        setIsAdvancedDeleteEnabled(true);
        showNotification("تم تفعيل خيارات الحذف المتقدمة.", "success");
      } else {
        showNotification("كلمة المرور غير صحيحة.", "error");
      }
    },
    [showNotification]
  );

  const handleRequestAdvancedDelete = useCallback(() => {
    setModalState({
      type: "passwordPrompt",
      onConfirm: handleCheckPassword,
    });
  }, [handleCheckPassword]);

  const handleShowCountriesModal = useCallback(
    (countries: CountryStat[], title: string) => {
      setModalState({ type: "showCountries", data: { countries, title } });
    },
    []
  );

  // --- Render Logic ---
  const renderPage = () => {
    switch(currentPage) {
        case 'dashboard':
            return (
                 <main>
                    {isClockVisible && <Clock />}

                    <ShiftTabs
                      currentShiftKey={currentShiftKey}
                      onShiftChange={handleShiftChange}
                    />

                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-6">
                      <div className="lg:col-span-2">
                        <DashboardCard
                          title="عدد الزوار"
                          className="h-full flex flex-col"
                        >
                          <div className="flex-grow flex items-center justify-center">
                            <div className="text-9xl font-bold text-center text-primary">
                              {currentShiftTotalVisitors}
                            </div>
                          </div>
                        </DashboardCard>
                      </div>
                      <div className="lg:col-span-3">
                        <DashboardCard title="الإحصائيات المساندة" className="h-full">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
                            {CONFIG.COUNTER_KEYS.map((key) => (
                              <Counter
                                key={key}
                                label={CONFIG.COUNTER_NAMES_AR[key]}
                                value={currentShiftData[key]}
                                onUpdate={(op, val) =>
                                  handleCounterChange(key, op, val)
                                }
                              />
                            ))}
                          </div>
                        </DashboardCard>
                      </div>
                    </div>

                    <VisitorRegistration
                      shiftData={currentShiftData}
                      allCountries={allCountries}
                      onAddOrUpdateCountry={handleAddOrUpdateCountry}
                      onDeleteCountry={handleDeleteCountry}
                      onUpdateVisitors={handleUpdateCountryVisitors}
                      onShowAddCountryModal={() =>
                        setModalState({ type: "addCountry" })
                      }
                      showNotification={showNotification}
                    />

                    <SessionSummary shifts={shifts} currentShiftKey={currentShiftKey} />

                    <Controls
                      onExport={async () => {
                        showNotification("بدء تصدير البيانات...", "info");
                        try {
                          await exportService.exportFullDayLiveToXLSX(
                            shifts,
                            allCountries
                          );
                          exportService.exportFullDayLiveToPDF(shifts, allCountries);
                          showNotification("اكتمل تصدير البيانات بنجاح", "success");
                        } catch (error) {
                          console.error("Export failed:", error);
                          showNotification(
                            "فشل تصدير البيانات. تحقق من الكونسول.",
                            "error"
                          );
                        }
                      }}
                      onSaveToHistory={handleSaveToHistory}
                      onResetShifts={handleRequestClearAllShifts}
                    />

                    <SessionHistoryView
                      history={sessionHistory}
                      onDeleteShift={handleDeleteHistoryShift}
                      onDeleteDay={handleDeleteHistoryDay}
                      onDeleteSelectedDays={handleDeleteSelectedHistoryDays}
                      onShowDeleteByMonthModal={() =>
                        setModalState({ type: "deleteMonth", data: { availableYears } })
                      }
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
                    />
                  </main>
            );
        case 'reports':
            return (
                <DailyReport
                    currentShiftName={CONFIG.SHIFT_NAMES_AR[currentShiftKey]}
                    shiftDataForReport={currentShiftData}
                    allReviewers={allReviewers}
                    onShowAddReviewerModal={() =>
                    setModalState({ type: "addReviewer" })
                    }
                    onNavigate={(page) => dispatch(setReduxCurrentPage(page))}
                    theme={theme}
                />
            );
        case 'links':
            return (
                <LinksPage
                    links={links}
                    categories={linkCategories}
                    onAddLink={() => setModalState({ type: 'addEditLink' })}
                    onEditLink={(link) => setModalState({ type: 'addEditLink', data: { link } })}
                    onDeleteLink={handleDeleteLink}
                    onManageCategories={() => setModalState({ type: 'manageCategories' })}
                />
            );
        default:
            return null;
    }
  }


  if (status === "loading" || status === "idle") {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center bg-light-bg dark:bg-dark-bg">
        <div className="relative flex justify-center items-center h-40 w-40 md:h-48 md:w-48">
          <div className="animate-spin-slow absolute h-full w-full border-4 border-primary/20 border-t-primary rounded-full"></div>
          <h1 className="text-5xl md:text-6xl font-bold text-primary">مرصد</h1>
        </div>
        <p className="mt-8 text-xl font-semibold text-primary animate-pulse">
          جار التحميل...
        </p>
      </div>
    );
  }

  if (status === "failed" || !shifts || !currentShiftData) {
    return (
      <div className="min-h-screen flex justify-center items-center text-danger text-xl">
        حدث خطأ فادح أثناء تحميل التطبيق.
      </div>
    );
  }

  return (
    <>
      <ToastContainer
        position="top-left"
        autoClose={3500}
        hideProgressBar={false}
        newestOnTop={true}
        closeOnClick
        rtl={true}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme={theme}
      />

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

      <div className="container mx-auto p-4 md:p-6 max-w-screen-xl">
        <Header
          theme={theme}
          onThemeToggle={handleThemeToggle}
          onClockToggle={() => setIsClockVisible((v) => !v)}
          currentPage={currentPage}
          onNavigate={(page) => dispatch(setReduxCurrentPage(page))}
        />
        {renderPage()}
      </div>
    </>
  );
}