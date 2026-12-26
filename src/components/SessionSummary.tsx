import React, { useMemo, useState } from "react";
import type { Shifts, ShiftKey, CounterKey } from "../types/types.ts";
import { CONFIG } from "../constants.ts";
import DashboardCard from "./DashboardCard.tsx";
import { FiCalendar, FiSend, FiCamera, FiChevronDown, FiStar } from "react-icons/fi";

interface SessionSummaryProps { shifts: Shifts; currentShiftKey: ShiftKey; }
interface SummaryData { totalVisitors: number; concierges: number; ratings: number; maps: number; mod: number; }

const StatIcon: React.FC<{ icon: CounterKey; className?: string }> = ({ icon, className = "w-8 h-8" }) => {
  const icons: Record<CounterKey, React.ReactNode> = {
    concierges: <FiCalendar className={className} />,
    ratings: <FiStar className={className} />,
    maps: <FiSend className={className} />,
    mod: <FiCamera className={className} />,
  };
  return icons[icon];
};

const DISPLAY_STATS_ORDER: CounterKey[] = ["ratings", "concierges", "mod", "maps"];

const StatDisplayCard: React.FC<{ value: number; label: string; icon: React.ReactNode; }> = ({ value, label, icon }) => (
  <div className="stat-card">
    <div>
      <p className={`stat-card__value ${value > 0 ? "" : "is-zero"}`}>{value}</p>
      <p className="stat-card__label">{label}</p>
    </div>
    <div className="stat-card__icon">{icon}</div>
  </div>
);

const CollapsibleSummary: React.FC<{ title: string; data: SummaryData; isExpanded: boolean; onToggle: () => void; isTotal?: boolean; }> = ({ title, data, isExpanded, onToggle, isTotal = false }) => {
  const hasData = data.totalVisitors > 0 || data.concierges > 0 || data.ratings > 0 || data.maps > 0 || data.mod > 0;
  if (!hasData) return null;
  const handleKeyDown = (e: React.KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onToggle(); } };
  return (
    <div className="summary-block">
      <button type="button" onClick={onToggle} onKeyDown={handleKeyDown} className="summary-block__header" aria-expanded={isExpanded}>
        <h3 className={`summary-block__title ${isTotal ? "summary-block__title--success" : ""}`}>{title}</h3>
        <div className="summary-block__total">
          <p className={`summary-block__count ${isTotal ? "summary-block__count--lg" : ""}`}>
            {data.totalVisitors}
            <span className="summary-block__label">زائر</span>
          </p>
          <span className={`summary-block__chevron ${isExpanded ? "is-open" : ""}`}><FiChevronDown strokeWidth={2.5} /></span>
        </div>
      </button>
      {isExpanded && (
        <div className="summary-stats">
          <div className="summary-stats__grid">
            {DISPLAY_STATS_ORDER.map((key) => (
              <StatDisplayCard key={key} value={data[key]} label={CONFIG.COUNTER_NAMES_AR[key]} icon={<StatIcon icon={key} className="w-7 h-7" />} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const SessionSummary: React.FC<SessionSummaryProps> = ({ shifts, currentShiftKey }) => {
  const [expandedSection, setExpandedSection] = useState<"current" | "total" | null>("current");
  const { currentShiftSummary, dayTotal } = useMemo(() => {
    const dayTotal: SummaryData = { totalVisitors: 0, concierges: 0, ratings: 0, maps: 0, mod: 0 };
    const currentShiftData = shifts[currentShiftKey];
    const currentShiftVisitors = (currentShiftData.countries || []).reduce((sum, c) => sum + c.visitors, 0);
    const currentShiftSummary: SummaryData = { totalVisitors: currentShiftVisitors, concierges: currentShiftData.concierges, ratings: currentShiftData.ratings, maps: currentShiftData.maps, mod: currentShiftData.mod };
    CONFIG.SHIFT_ORDER.forEach((key) => {
      const shiftData = shifts[key];
      dayTotal.totalVisitors += (shiftData.countries || []).reduce((sum, c) => sum + c.visitors, 0);
      dayTotal.concierges += shiftData.concierges;
      dayTotal.ratings += shiftData.ratings;
      dayTotal.maps += shiftData.maps;
      dayTotal.mod += shiftData.mod;
    });
    return { currentShiftSummary, dayTotal };
  }, [shifts, currentShiftKey]);

  const hasAnyData = dayTotal.totalVisitors > 0 || dayTotal.concierges > 0 || dayTotal.ratings > 0 || dayTotal.maps > 0 || dayTotal.mod > 0;
  if (!hasAnyData) return null;

  return (
    <DashboardCard title="ملخص اليوم">
      <div className="summary">
        <CollapsibleSummary title={CONFIG.SHIFT_NAMES_AR[currentShiftKey]} data={currentShiftSummary} isExpanded={expandedSection === "current"} onToggle={() => setExpandedSection((prev) => (prev === "current" ? null : "current"))} />
        <hr className="summary-divider" />
        <CollapsibleSummary title="المجموع الكلي لليوم" data={dayTotal} isTotal isExpanded={expandedSection === "total"} onToggle={() => setExpandedSection((prev) => (prev === "total" ? null : "total"))} />
      </div>
    </DashboardCard>
  );
};

export default React.memo(SessionSummary);
