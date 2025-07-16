import React, { useState, useMemo, useEffect } from "react";
import { SessionHistory, ShiftKey, HistoryDay, CountryStat } from "../types.ts";
import { CONFIG } from "../constants.ts";
import * as exportService from "../services/exportService.ts";
import DashboardCard from "./DashboardCard.tsx";

// Component for a single, collapsible day in the history view
const HistoryDayItem: React.FC<{
  dateKey: string;
  sessionData: HistoryDay;
  isExpanded: boolean;
  isSelected: boolean;
  onToggle: () => void;
  onToggleSelection: () => void;
  onDeleteShift: (dateKey: string, shiftKey: ShiftKey) => void;
  onDeleteDay: (dateKey: string) => void;
  onExportShift: (dateKey: string, shiftKey: ShiftKey) => void;
  onExportDay: (dateKey: string) => void;
  onShowCountriesModal: (countries: CountryStat[], title: string) => void;
  isSelectionEnabled: boolean;
}> = ({
  dateKey,
  sessionData,
  isExpanded,
  isSelected,
  onToggle,
  onToggleSelection,
  onDeleteShift,
  onDeleteDay,
  onExportShift,
  onExportDay,
  onShowCountriesModal,
  isSelectionEnabled,
}) => {
  if (!sessionData) return null;

  const renderShiftRow = (sKey: ShiftKey) => {
    const shift = sessionData.shifts[sKey];

    // If a shift has no recorded data, don't render its row at all.
    if (!shift) {
      return null;
    }

    const countriesList = shift.countries
      .slice(0, 5)
      .map((c) => `${c.name}: ${c.visitors}`)
      .join("، ");
    const fullCountriesList = shift.countries
      .map((c) => `${c.name}: ${c.visitors}`)
      .join("\n");
    const countriesText =
      shift.countries.length > 5
        ? `${countriesList}...`
        : countriesList || "لا يوجد";

    return (
      <tr key={sKey} className="border-b border-border">
        <td className="p-3 font-semibold">{CONFIG.SHIFT_NAMES_AR[sKey]}</td>
        <td className="p-3">{shift.totalVisitors}</td>
        <td className="p-3">{shift.concierges}</td>
        <td className="p-3">{shift.ratings}</td>
        <td className="p-3">{shift.maps}</td>
        <td className="p-3">{shift.mod}</td>
        <td
          className="p-3 max-w-xs"
          title={
            shift.countries.length > 0
              ? `انقر لعرض القائمة الكاملة (${shift.countries.length} دولة)`
              : "لا يوجد دول"
          }
        >
          <p
            className={`truncate ${
              shift.countries.length > 0
                ? "cursor-pointer hover:text-primary hover:underline"
                : ""
            }`}
            onClick={(e) => {
              if (shift.countries.length > 0) {
                e.stopPropagation();
                onShowCountriesModal(
                  shift.countries,
                  `قائمة الدول الكاملة - ${CONFIG.SHIFT_NAMES_AR[sKey]}`
                );
              }
            }}
          >
            {countriesText}
          </p>
        </td>
        <td className="p-3 text-left">
          <div className="flex items-center justify-end gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onExportShift(dateKey, sKey);
              }}
              className="p-1 rounded-full text-primary hover:bg-primary/10 transition-colors"
              title="تصدير المناوبة"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-5 h-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3"
                />
              </svg>
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDeleteShift(dateKey, sKey);
              }}
              className="p-1 rounded-full text-danger hover:bg-danger/10 transition-colors"
              title="حذف المناوبة"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-5 h-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.134-2.036-2.134H8.716c-1.126 0-2.037.955-2.037 2.134v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"
                />
              </svg>
            </button>
          </div>
        </td>
      </tr>
    );
  };

  return (
    <div className="bg-light-card dark:bg-dark-card rounded-lg shadow-md mb-4 overflow-hidden border border-border">
      <div
        className={`flex items-center font-bold cursor-pointer hover:bg-primary/20 transition-colors p-4 ${
          isExpanded ? "text-2xl justify-center" : "text-lg justify-between"
        } ${isSelected ? "bg-primary/30 dark:bg-primary/40" : "bg-primary/10"}`}
        onClick={onToggle}
      >
        <div className="flex items-center gap-4">
          {isSelectionEnabled && (
            <input
              type="checkbox"
              checked={isSelected}
              onChange={onToggleSelection}
              onClick={(e) => e.stopPropagation()}
              aria-label={`Select day ${dateKey}`}
            />
          )}
          <span className={isExpanded ? "font-bold text-3xl" : ""}>
            {exportService.getFormattedDateAr(dateKey)}
          </span>
        </div>
        {!isExpanded && (
          <div className="flex items-center gap-x-4">
            <div className="flex gap-x-3 gap-y-1 text-sm opacity-90 flex-wrap justify-end font-normal">
              <span>
                الزوار: <strong>{sessionData.total.visitors}</strong>
              </span>
              <span>
                كونسيرج: <strong>{sessionData.total.concierges}</strong>
              </span>
              <span>
                تقييمات: <strong>{sessionData.total.ratings}</strong>
              </span>
              <span>
                خرائط: <strong>{sessionData.total.maps}</strong>
              </span>
              <span>
                مود: <strong>{sessionData.total.mod}</strong>
              </span>
            </div>
            <span
              className={`transform transition-transform duration-300 ${
                isExpanded ? "rotate-180" : ""
              }`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2.5}
                stroke="currentColor"
                className="w-5 h-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m19.5 8.25-7.5 7.5-7.5-7.5"
                />
              </svg>
            </span>
          </div>
        )}
      </div>

      {isExpanded && (
        <div className="overflow-x-auto animate-fade-in-down">
          <table className="w-full text-right text-sm">
            <thead className="bg-gray-100 dark:bg-gray-800">
              <tr>
                <th className="p-3">المناوبة</th>
                <th className="p-3">الزوار</th>
                <th className="p-3">الكونسيرج</th>
                <th className="p-3">التقييمات</th>
                <th className="p-3">الخرائط</th>
                <th className="p-3">لحظة اليوم</th>
                <th className="p-3">الدول (أعلى 5)</th>
                <th className="p-3 text-left">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {CONFIG.SHIFT_ORDER.map((sKey) => renderShiftRow(sKey))}
              <tr className="font-bold bg-gray-100 dark:bg-gray-800">
                <td className="p-3">المجموع</td>
                <td className="p-3">{sessionData.total.visitors}</td>
                <td className="p-3">{sessionData.total.concierges}</td>
                <td className="p-3">{sessionData.total.ratings}</td>
                <td className="p-3">{sessionData.total.maps}</td>
                <td className="p-3">{sessionData.total.mod}</td>
                <td className="p-3"></td>
                <td className="p-3 text-left">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onExportDay(dateKey);
                      }}
                      className="p-1 rounded-full text-primary hover:bg-primary/10 transition-colors"
                      title="تصدير اليوم"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.5}
                        stroke="currentColor"
                        className="w-5 h-5"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3"
                        />
                      </svg>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteDay(dateKey);
                      }}
                      className="p-1 rounded-full text-danger hover:bg-danger/10 transition-colors"
                      title="حذف اليوم"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.5}
                        stroke="currentColor"
                        className="w-5 h-5"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.134-2.036-2.134H8.716c-1.126 0-2.037.955-2.037 2.134v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"
                        />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

const MemoizedHistoryDayItem = React.memo(HistoryDayItem);

interface SessionHistoryViewProps {
  history: SessionHistory;
  onDeleteShift: (dateKey: string, shiftKey: ShiftKey) => void;
  onDeleteDay: (dateKey: string) => void;
  onDeleteSelectedDays: (dateKeys: string[]) => void;
  onShowDeleteByMonthModal: () => void;
  onExportShift: (dateKey: string, shiftKey: ShiftKey) => void;
  onExportDay: (dateKey: string) => void;
  onShowCountriesModal: (countries: CountryStat[], title: string) => void;
  isAdvancedDeleteEnabled: boolean;
  onRequestAdvancedDelete: () => void;
}

const SessionHistoryView: React.FC<SessionHistoryViewProps> = ({
  history,
  onDeleteShift,
  onDeleteDay,
  onDeleteSelectedDays,
  onShowDeleteByMonthModal,
  onExportShift,
  onExportDay,
  onShowCountriesModal,
  isAdvancedDeleteEnabled,
  onRequestAdvancedDelete,
}) => {
  const [filterDate, setFilterDate] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedDateKey, setExpandedDateKey] = useState<string | null>(null);
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);

  const sortedHistoryKeys = useMemo(
    () =>
      Object.keys(history).sort(
        (a, b) => new Date(b).getTime() - new Date(a).getTime()
      ),
    [history]
  );

  const filteredHistoryKeys = useMemo(() => {
    let keys = sortedHistoryKeys;

    if (filterDate) {
      keys = keys.filter((key) => key === filterDate);
    }

    if (searchTerm.trim() !== "") {
      const lowercasedSearchTerm = searchTerm.trim().toLowerCase();
      keys = keys.filter((key) => {
        const dayData = history[key];
        if (!dayData || !dayData.total || !dayData.total.countries)
          return false;

        return dayData.total.countries.some((country) =>
          country.name.toLowerCase().includes(lowercasedSearchTerm)
        );
      });
    }

    return keys;
  }, [filterDate, searchTerm, sortedHistoryKeys, history]);

  const paginatedKeys = useMemo(() => {
    const start = (currentPage - 1) * CONFIG.ITEMS_PER_PAGE_HISTORY;
    return filteredHistoryKeys.slice(
      start,
      start + CONFIG.ITEMS_PER_PAGE_HISTORY
    );
  }, [currentPage, filteredHistoryKeys]);

  const totalPages = Math.ceil(
    filteredHistoryKeys.length / CONFIG.ITEMS_PER_PAGE_HISTORY
  );

  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  useEffect(() => {
    // Clear selection if filters or page change
    setSelectedKeys((prev) =>
      prev.filter((key) => filteredHistoryKeys.includes(key))
    );
  }, [filterDate, searchTerm, currentPage, filteredHistoryKeys]);

  useEffect(() => {
    if (!isAdvancedDeleteEnabled) {
      setSelectedKeys([]);
    }
  }, [isAdvancedDeleteEnabled]);

  const handleToggleDay = (dateKey: string) => {
    setExpandedDateKey((prev) => (prev === dateKey ? null : dateKey));
  };

  const handleToggleSelection = (dateKey: string) => {
    setSelectedKeys((prev) =>
      prev.includes(dateKey)
        ? prev.filter((k) => k !== dateKey)
        : [...prev, dateKey]
    );
  };

  const handleSelectAllOnPage = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      const keysOnPage = paginatedKeys;
      setSelectedKeys((prev) => [...new Set([...prev, ...keysOnPage])]);
    } else {
      const keysOnPageSet = new Set(paginatedKeys);
      setSelectedKeys((prev) => prev.filter((k) => !keysOnPageSet.has(k)));
    }
  };

  const areAllOnPageSelected = useMemo(() => {
    if (paginatedKeys.length === 0) return false;
    return paginatedKeys.every((k) => selectedKeys.includes(k));
  }, [paginatedKeys, selectedKeys]);

  return (
    <DashboardCard title="سجل الجلسات المحفوظة" className="mt-6">
      <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
        <div className="flex gap-2 items-center flex-wrap">
          <input
            type="date"
            value={filterDate}
            onChange={(e) => {
              setFilterDate(e.target.value);
              setCurrentPage(1);
            }}
            className="p-2 rounded-lg border bg-light-bg dark:bg-dark-bg border-border"
          />
          <input
            type="search"
            placeholder="ابحث عن دولة..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="p-2 rounded-lg border bg-light-bg dark:bg-dark-bg border-border"
          />
          <button
            onClick={() => {
              setFilterDate("");
              setSearchTerm("");
              setCurrentPage(1);
            }}
            className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 dark:bg-gray-600 dark:hover:bg-gray-500 dark:text-white rounded-lg font-bold transition-colors"
          >
            مسح الفلاتر
          </button>
        </div>
        <div className="flex gap-2 items-center">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg font-bold disabled:opacity-50 transition-colors"
          >
            السابق
          </button>
          <span>
            صفحة {currentPage} من {totalPages || 1}
          </span>
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage >= totalPages}
            className="px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg font-bold disabled:opacity-50 transition-colors"
          >
            التالي
          </button>
        </div>
      </div>

      <div className="flex justify-between items-center mb-4 flex-wrap gap-4 p-3 rounded-lg bg-gray-100 dark:bg-gray-800 border border-border">
        {/* Action Buttons (Right in RTL) */}
        <div className="flex items-center gap-3">
          {isAdvancedDeleteEnabled ? (
            <>
              <button
                onClick={onShowDeleteByMonthModal}
                className="flex items-center gap-2 px-4 py-2 bg-rose-700 hover:bg-rose-800 text-white rounded-lg font-bold transition-transform hover:scale-105 animate-fade-in-down"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="1.5"
                  stroke="currentColor"
                  className="w-5 h-5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0h18M14.25 10.5l-4.5 4.5m0-4.5l4.5 4.5"
                  />
                </svg>
                <span>حذف حسب الشهر</span>
              </button>
              {selectedKeys.length > 0 && (
                <button
                  onClick={() => {
                    onDeleteSelectedDays(selectedKeys);
                    setSelectedKeys([]);
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-danger text-white rounded-lg font-bold transition-transform hover:scale-105 animate-fade-in-down"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                    className="w-5 h-5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.134-2.036-2.134H8.716c-1.126 0-2.037.955-2.037 2.134v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"
                    />
                  </svg>
                  <span>حذف المحدد ({selectedKeys.length})</span>
                </button>
              )}
            </>
          ) : (
            <button
              onClick={onRequestAdvancedDelete}
              className="flex items-center gap-2 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-bold transition-transform hover:scale-105"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
                className="w-5 h-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z"
                />
              </svg>
              <span>خيارات متقدمة</span>
            </button>
          )}
        </div>

        {/* Select All Checkbox (Left in RTL) */}
        <div className="flex items-center gap-3">
          <label
            htmlFor="selectAllOnPage"
            className={`font-semibold transition-opacity ${
              !isAdvancedDeleteEnabled ? "opacity-50" : ""
            }`}
          >
            تحديد الكل في هذه الصفحة
          </label>
          <input
            type="checkbox"
            id="selectAllOnPage"
            checked={areAllOnPageSelected}
            onChange={handleSelectAllOnPage}
            disabled={paginatedKeys.length === 0 || !isAdvancedDeleteEnabled}
            className="disabled:opacity-50 disabled:cursor-not-allowed"
          />
        </div>
      </div>

      <div className="mt-6">
        {paginatedKeys.map((key) => (
          <MemoizedHistoryDayItem
            key={key}
            dateKey={key}
            sessionData={history[key]}
            isExpanded={expandedDateKey === key}
            isSelected={selectedKeys.includes(key)}
            onToggle={() => handleToggleDay(key)}
            onToggleSelection={() => handleToggleSelection(key)}
            onDeleteShift={onDeleteShift}
            onDeleteDay={onDeleteDay}
            onExportShift={onExportShift}
            onExportDay={onExportDay}
            onShowCountriesModal={onShowCountriesModal}
            isSelectionEnabled={isAdvancedDeleteEnabled}
          />
        ))}
      </div>

      {paginatedKeys.length === 0 && (
        <p className="text-center p-8 opacity-70">
          لا توجد جلسات محفوظة تطابق الفلتر.
        </p>
      )}
    </DashboardCard>
  );
};

export default React.memo(SessionHistoryView);
