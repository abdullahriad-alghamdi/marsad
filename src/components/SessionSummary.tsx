import React, { useMemo, useState } from 'react';
import { Shifts, ShiftKey, CounterKey } from '../types.ts';
import { CONFIG } from '../constants.ts';
import DashboardCard from './DashboardCard.tsx';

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
        concierges: <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0h18" />
        </svg>,
        ratings: <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.563.563 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.563.563 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z" /></svg>,
        maps: <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.874L5.999 12zm0 0h7.5" />
        </svg>,
        mod: <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.776 48.776 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0Z" />
        </svg>,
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
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5 opacity-70">
                          <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                        </svg>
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