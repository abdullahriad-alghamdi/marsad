import React, { useState, useMemo, useEffect } from "react";
import type { SessionHistory, ShiftKey, HistoryDay, CountryStat } from "../types/types.ts";
import { CONFIG } from "../constants.ts";
import * as exportService from "../services/exportService.ts";
import DashboardCard from "./DashboardCard.tsx";
import DatePicker from "./DatePicker.tsx";
import { FiDownload, FiTrash2, FiChevronDown, FiLock } from "react-icons/fi";
import { BsCalendarX } from "react-icons/bs";

const HistoryDayItem: React.FC<{
  dateKey: string; sessionData: HistoryDay; isExpanded: boolean; isSelected: boolean;
  onToggle: () => void; onToggleSelection: () => void;
  onDeleteShift: (dateKey: string, shiftKey: ShiftKey) => void; onDeleteDay: (dateKey: string) => void;
  onExportShift: (dateKey: string, shiftKey: ShiftKey) => void; onExportDay: (dateKey: string) => void;
  onShowCountriesModal: (countries: CountryStat[], title: string) => void; isSelectionEnabled: boolean; dateFormat: "gregorian" | "hijri";
}> = ({ dateKey, sessionData, isExpanded, isSelected, onToggle, onToggleSelection, onDeleteShift, onDeleteDay, onExportShift, onExportDay, onShowCountriesModal, isSelectionEnabled, dateFormat }) => {
  if (!sessionData) return null;
  const renderShiftRow = (sKey: ShiftKey) => {
    const shift = sessionData.shifts[sKey];
    if (!shift) return null;
    const safeCountries = shift.countries || [];
    const countriesList = safeCountries.slice(0, 5).map((c) => `${c.name}: ${c.visitors}`).join("? ");
    const countriesText = safeCountries.length > 5 ? `${countriesList}...` : countriesList || "—";
    return (
      <tr key={sKey}>
        <td>{CONFIG.SHIFT_NAMES_AR[sKey]}</td>
        <td className="data-table__num">{shift.totalVisitors}</td>
        <td className="data-table__num">{shift.concierges}</td>
        <td className="data-table__num">{shift.ratings}</td>
        <td className="data-table__num">{shift.maps}</td>
        <td className="data-table__num">{shift.mod}</td>
        <td title={safeCountries.length > 0 ? `انقر لعرض القائمة الكاملة (${safeCountries.length} دولة)` : "لا دول مسجلة"}>
          <span className={`truncate ${safeCountries.length > 0 ? "table-link" : ""}`} onClick={(e) => { if (safeCountries.length > 0) { e.stopPropagation(); onShowCountriesModal(safeCountries, `قائمة الدول الكاملة - ${CONFIG.SHIFT_NAMES_AR[sKey]}`); } }}>{countriesText}</span>
        </td>
        <td className="details-table__actions">
          <button onClick={(e) => { e.stopPropagation(); onExportShift(dateKey, sKey); }} className="icon-btn" title="تصدير المناوبة"><FiDownload /></button>
          <button onClick={(e) => { e.stopPropagation(); onDeleteShift(dateKey, sKey); }} className="icon-btn" title="حذف المناوبة" style={{ color: "var(--c-danger)" }}><FiTrash2 /></button>
        </td>
      </tr>
    );
  };
  const totalCountries = sessionData.total.countries || [];
  const totalCountriesList = totalCountries.slice(0, 5).map((c) => `${c.name}: ${c.visitors}`).join("? ");
  const totalCountriesText = totalCountries.length > 5 ? `${totalCountriesList}...` : totalCountriesList || "—";
  return (
    <div className="history-day">
      <div className={`history-day__header ${isExpanded ? "is-expanded" : ""} ${isSelected ? "is-selected" : ""}`} onClick={onToggle}>
        <div className="history-day__title-wrap">
          {isSelectionEnabled && <input type="checkbox" checked={isSelected} onChange={onToggleSelection} onClick={(e) => e.stopPropagation()} aria-label={`Select day ${dateKey}`} />}
          <span className="history-day__title">{exportService.getFormattedDateAr(dateKey, dateFormat)}</span>
        </div>
        {!isExpanded && (
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <div className="history-day__meta">
              <span>الزوار: <strong>{sessionData.total.visitors}</strong></span>
              <span>كونسيرج: <strong>{sessionData.total.concierges}</strong></span>
              <span>تقييمات: <strong>{sessionData.total.ratings}</strong></span>
              <span>خرائط: <strong>{sessionData.total.maps}</strong></span>
              <span>مود: <strong>{sessionData.total.mod}</strong></span>
            </div>
            <span className={`history-day__chevron ${isExpanded ? "is-open" : ""}`}><FiChevronDown strokeWidth={2.5} /></span>
          </div>
        )}
      </div>
      {isExpanded && (
        <div className="table-wrap animate-fade-in-down">
          <table className="details-table">
            <thead><tr><th>المناوبة</th><th>الزوار</th><th>الكونسيرج</th><th>التقييمات</th><th>الخرائط</th><th>لحظة اليوم</th><th>الدول</th><th>إجراءات</th></tr></thead>
            <tbody>
              {CONFIG.SHIFT_ORDER.map((sKey) => renderShiftRow(sKey))}
              <tr className="details-table__total">
                <td>المجموع</td>
                <td className="data-table__num">{sessionData.total.visitors}</td>
                <td className="data-table__num">{sessionData.total.concierges}</td>
                <td className="data-table__num">{sessionData.total.ratings}</td>
                <td className="data-table__num">{sessionData.total.maps}</td>
                <td className="data-table__num">{sessionData.total.mod}</td>
                <td title={totalCountries.length > 0 ? `—? —? ——? ——? (${totalCountries.length} —?)` : "?? —? —"}>
                  <span className={`truncate ${totalCountries.length > 0 ? "table-link" : ""}`} onClick={(e) => { if (totalCountries.length > 0) { e.stopPropagation(); onShowCountriesModal(totalCountries, `قائمة الدول الكاملة - المجموع اليومي`); } }}>{totalCountriesText}</span>
                </td>
                <td className="details-table__actions">
                  <button onClick={(e) => { e.stopPropagation(); onExportDay(dateKey); }} className="icon-btn" title="تصدير اليوم"><FiDownload /></button>
                  <button onClick={(e) => { e.stopPropagation(); onDeleteDay(dateKey); }} className="icon-btn" title="حذف اليوم" style={{ color: "var(--c-danger)" }}><FiTrash2 /></button>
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
  history: SessionHistory; onDeleteShift: (dateKey: string, shiftKey: ShiftKey) => void; onDeleteDay: (dateKey: string) => void;
  onDeleteSelectedDays: (dateKeys: string[]) => void; onShowDeleteByMonthModal: () => void;
  onExportShift: (dateKey: string, shiftKey: ShiftKey) => void; onExportDay: (dateKey: string) => void;
  onShowCountriesModal: (countries: CountryStat[], title: string) => void; isAdvancedDeleteEnabled: boolean; onRequestAdvancedDelete: () => void; dateFormat: "gregorian" | "hijri";
}

const SessionHistoryView: React.FC<SessionHistoryViewProps> = ({ history, onDeleteShift, onDeleteDay, onDeleteSelectedDays, onShowDeleteByMonthModal, onExportShift, onExportDay, onShowCountriesModal, isAdvancedDeleteEnabled, onRequestAdvancedDelete, dateFormat }) => {
  const [filterDate, setFilterDate] = useState(""); const [searchTerm, setSearchTerm] = useState(""); const [currentPage, setCurrentPage] = useState(1);
  const [expandedDateKey, setExpandedDateKey] = useState<string | null>(null); const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const sortedHistoryKeys = useMemo(() => Object.keys(history).sort((a, b) => new Date(b).getTime() - new Date(a).getTime()), [history]);
  const filteredHistoryKeys = useMemo(() => {
    let keys = sortedHistoryKeys;
    if (filterDate) keys = keys.filter((key) => key === filterDate);
    if (searchTerm.trim() !== "") { const q = searchTerm.trim().toLowerCase(); keys = keys.filter((key) => { const d = history[key]; if (!d || !d.total || !d.total.countries) return false; return d.total.countries.some((c) => c.name.toLowerCase().includes(q)); }); }
    return keys;
  }, [filterDate, searchTerm, sortedHistoryKeys, history]);
  const paginatedKeys = useMemo(() => { const start = (currentPage - 1) * CONFIG.ITEMS_PER_PAGE_HISTORY; return filteredHistoryKeys.slice(start, start + CONFIG.ITEMS_PER_PAGE_HISTORY); }, [currentPage, filteredHistoryKeys]);
  const totalPages = Math.ceil(filteredHistoryKeys.length / CONFIG.ITEMS_PER_PAGE_HISTORY);
  useEffect(() => { if (currentPage > totalPages && totalPages > 0) setCurrentPage(totalPages); }, [currentPage, totalPages]);
  useEffect(() => { setSelectedKeys((prev) => prev.filter((key) => filteredHistoryKeys.includes(key))); }, [filterDate, searchTerm, currentPage, filteredHistoryKeys]);
  useEffect(() => { if (!isAdvancedDeleteEnabled) setSelectedKeys([]); }, [isAdvancedDeleteEnabled]);
  const handleToggleDay = (dateKey: string) => setExpandedDateKey((prev) => (prev === dateKey ? null : dateKey));
  const handleToggleSelection = (dateKey: string) => setSelectedKeys((prev) => (prev.includes(dateKey) ? prev.filter((k) => k !== dateKey) : [...prev, dateKey]));
  const handleSelectAllOnPage = (e: React.ChangeEvent<HTMLInputElement>) => { if (e.target.checked) setSelectedKeys((prev) => [...new Set([...prev, ...paginatedKeys])]); else { const s = new Set(paginatedKeys); setSelectedKeys((prev) => prev.filter((k) => !s.has(k))); } };
  const areAllOnPageSelected = useMemo(() => paginatedKeys.length > 0 && paginatedKeys.every((k) => selectedKeys.includes(k)), [paginatedKeys, selectedKeys]);

  return (
    <DashboardCard title="سجل الجلسات المحفوظة">
      <div className="history-toolbar">
        <div className="history-filters">
          <DatePicker value={filterDate} onChange={(v) => { setFilterDate(v); setCurrentPage(1); }} ariaLabel="فلترة حسب التاريخ" />
          <input type="search" placeholder="ابحث عن دولة..." value={searchTerm} onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }} className="input" style={{ width: "auto", minWidth: "12rem" }} />
          <button onClick={() => { setFilterDate(""); setSearchTerm(""); setCurrentPage(1); }} className="btn-secondary">مسح الفلاتر</button>
        </div>
        <div className="history-pagination">
          <button onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1} className="btn-primary btn-sm">السابق</button>
          <span>صفحة {currentPage} من {totalPages || 1}</span>
          <button onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage >= totalPages} className="btn-primary btn-sm">التالي</button>
        </div>
      </div>
      <div className="history-actions-bar">
        <div className="history-actions">
          {isAdvancedDeleteEnabled ? (<>
            <button onClick={onShowDeleteByMonthModal} className="btn-danger btn-sm"><BsCalendarX /> <span>حذف حسب الشهر</span></button>
            {selectedKeys.length > 0 && <button onClick={() => { onDeleteSelectedDays(selectedKeys); setSelectedKeys([]); }} className="btn-danger btn-sm"><FiTrash2 /> <span>حذف المحدد ({selectedKeys.length})</span></button>}
          </>) : (<button onClick={onRequestAdvancedDelete} className="btn-secondary btn-sm"><FiLock /> <span>خيارات متقدمة</span></button>)}
        </div>
        <div className={`history-select-all ${!isAdvancedDeleteEnabled ? "is-disabled" : ""}`}>
          <label htmlFor="selectAllOnPage">تحديد الكل في هذه الصفحة</label>
          <input type="checkbox" id="selectAllOnPage" checked={areAllOnPageSelected} onChange={handleSelectAllOnPage} disabled={paginatedKeys.length === 0 || !isAdvancedDeleteEnabled} />
        </div>
      </div>
      <div className="history-list">
        {paginatedKeys.map((key) => (
          <MemoizedHistoryDayItem key={key} dateKey={key} sessionData={history[key]} isExpanded={expandedDateKey === key} isSelected={selectedKeys.includes(key)} onToggle={() => handleToggleDay(key)} onToggleSelection={() => handleToggleSelection(key)} onDeleteShift={onDeleteShift} onDeleteDay={onDeleteDay} onExportShift={onExportShift} onExportDay={onExportDay} onShowCountriesModal={onShowCountriesModal} isSelectionEnabled={isAdvancedDeleteEnabled} dateFormat={dateFormat} />
        ))}
      </div>
      {paginatedKeys.length === 0 && <p className="history-empty">لا جلسات تطابق الفلتر الحالي — امسح الفلاتر لعرض الكل.</p>}
    </DashboardCard>
  );
};

export default React.memo(SessionHistoryView);
