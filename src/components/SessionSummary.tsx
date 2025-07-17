import React, { useMemo, useState } from 'react';
import { Shifts, ShiftKey, CounterKey } from '../types.ts';
import { CONFIG } from '../constants.ts';
import DashboardCard from './DashboardCard.tsx';
import { FiCalendar, FiSend, FiCamera, FiChevronDown, FiStar } from 'react-icons/fi';


interface SessionSummaryProps {
    shifts: Shifts;
    currentShiftKey: ShiftKey;
}

interface SummaryData {
    totalVisitors: number;
    concierges: number;
    ratings: number;
    maps: number;
    mod: number;
}

const StatIcon: React.FC<{ icon: CounterKey, className?: string }> = ({ icon, className = "w-8 h-8" }) => {
    const icons: Record<CounterKey, React.ReactNode> = {
        concierges: <FiCalendar className={className} />,
        ratings: <FiStar className={className} />,
        maps: <FiSend className={className} />,
        mod: <FiCamera className={className} />,
    };
    return icons[icon];
}

const DISPLAY_STATS_ORDER: CounterKey[] = ['ratings', 'concierges', 'mod', 'maps'];

const StatDisplayCard: React.FC<{ value: number; label: string; icon: React.ReactNode; }> = ({ value, label, icon }) => {
    return (
        <div className="bg-slate-100/80 dark:bg-slate-800/60 p-3 rounded-xl shadow-md flex justify-between items-center text-right">
            <div>
                <p className={`text-3xl font-bold ${value > 0 ? 'text-slate-700 dark:text-slate-200' : 'text-slate-400 dark:text-slate-500'}`}>{value}</p>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
            </div>
            <div className="text-primary">
                {icon}
            </div>
        </div>
    );
};

const CollapsibleSummary: React.FC<{
    title: string;
    data: SummaryData;
    isExpanded: boolean;
    onToggle: () => void;
    isTotal?: boolean;
}> = ({ title, data, isExpanded, onToggle, isTotal = false }) => {
    
    const hasData = data.totalVisitors > 0 || data.concierges > 0 || data.ratings > 0 || data.maps > 0 || data.mod > 0;
    if (!hasData) return null;

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggle();
        }
    };

    return (
        <div className="flex flex-col items-center w-full">
            <div
                onClick={onToggle}
                onKeyDown={handleKeyDown}
                className="w-full text-center py-3 cursor-pointer hover:bg-primary/10 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-primary"
                role="button"
                tabIndex={0}
                aria-expanded={isExpanded}
            >
                <h3 className={`text-2xl font-bold mb-2 ${isTotal ? 'text-success' : 'text-primary'}`}>{title}</h3>
                <div className="flex items-center justify-center gap-2">
                    <p className={`${isTotal ? 'text-4xl' : 'text-3xl'} font-bold text-light-text dark:text-dark-text`}>
                        {data.totalVisitors}
                        <span className={`${isTotal ? 'text-2xl' : 'text-xl'} font-medium align-middle mr-2`}>زائر</span>
                    </p>
                    <span className={`transform transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}>
                        <FiChevronDown className="w-5 h-5 opacity-70" strokeWidth={2.5} />
                    </span>
                </div>
            </div>

            {isExpanded && (
                <div className="mt-6 w-full max-w-lg animate-fade-in-down">
                    <div className="grid grid-cols-2 gap-3 w-full">
                        {DISPLAY_STATS_ORDER.map(key => (
                             <StatDisplayCard 
                                 key={key} 
                                 value={data[key]} 
                                 label={CONFIG.COUNTER_NAMES_AR[key]}
                                 icon={<StatIcon icon={key} className="w-7 h-7" />}
                             />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};


const SessionSummary: React.FC<SessionSummaryProps> = ({ shifts, currentShiftKey }) => {
    const [expandedSection, setExpandedSection] = useState<'current' | 'total' | null>('current');

    const { currentShiftSummary, dayTotal } = useMemo(() => {
        const dayTotal: SummaryData = { totalVisitors: 0, concierges: 0, ratings: 0, maps: 0, mod: 0 };
        
        const currentShiftData = shifts[currentShiftKey];
        const currentShiftVisitors = currentShiftData.countries.reduce((sum, c) => sum + c.visitors, 0);
        const currentShiftSummary: SummaryData = {
            totalVisitors: currentShiftVisitors,
            concierges: currentShiftData.concierges,
            ratings: currentShiftData.ratings,
            maps: currentShiftData.maps,
            mod: currentShiftData.mod,
        };
        
        CONFIG.SHIFT_ORDER.forEach(key => {
            const shiftData = shifts[key];
            dayTotal.totalVisitors += shiftData.countries.reduce((sum, c) => sum + c.visitors, 0);
            dayTotal.concierges += shiftData.concierges;
            dayTotal.ratings += shiftData.ratings;
            dayTotal.maps += shiftData.maps;
            dayTotal.mod += shiftData.mod;
        });

        return { currentShiftSummary, dayTotal };
    }, [shifts, currentShiftKey]);
    
    const hasAnyData = dayTotal.totalVisitors > 0 || dayTotal.concierges > 0 || dayTotal.ratings > 0 || dayTotal.maps > 0 || dayTotal.mod > 0;

    if (!hasAnyData) {
        return null;
    }

    return (
        <DashboardCard title="ملخص اليوم" className="my-6">
             <div className="flex flex-col items-center gap-y-6 pt-4">
                <CollapsibleSummary 
                    title={CONFIG.SHIFT_NAMES_AR[currentShiftKey]}
                    data={currentShiftSummary}
                    isExpanded={expandedSection === 'current'}
                    onToggle={() => setExpandedSection(prev => prev === 'current' ? null : 'current')}
                />

                <div className="border-t border-border w-full max-w-lg"></div>

                <CollapsibleSummary 
                    title="المجموع الكلي لليوم"
                    data={dayTotal}
                    isTotal
                    isExpanded={expandedSection === 'total'}
                    onToggle={() => setExpandedSection(prev => prev === 'total' ? null : 'total')}
                />
            </div>
        </DashboardCard>
    );
};

export default React.memo(SessionSummary);