import React, { useState, useEffect, useMemo } from 'react';
import { CountryDefinition, ShiftData } from '../types.ts';
import DashboardCard from './DashboardCard';

interface VisitorRegistrationProps {
    shiftData: ShiftData;
    allCountries: CountryDefinition[];
    onAddOrUpdateCountry: (name: string, visitors: number) => void;
    onDeleteCountry: (index: number) => void;
    onUpdateVisitors: (index: number, op: 'increment' | 'decrement' | 'set', value?: number) => void;
    onShowAddCountryModal: (searchedName?: string) => void;
    showNotification: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const VisitorRegistration: React.FC<VisitorRegistrationProps> = ({
    shiftData,
    allCountries,
    onAddOrUpdateCountry,
    onDeleteCountry,
    onUpdateVisitors,
    onShowAddCountryModal,
    showNotification,
}) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [visitorCount, setVisitorCount] = useState<number | ''>('');
    const [searchResults, setSearchResults] = useState<CountryDefinition[]>([]);
    const [isSearchFocused, setIsSearchFocused] = useState(false);
    
    // State for inline editing
    const [editingIndex, setEditingIndex] = useState<number | null>(null);
    const [editingValue, setEditingValue] = useState<string>('');


    useEffect(() => {
        if (searchTerm) {
            setSearchResults(allCountries.filter(c => 
                c.arabicName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                c.englishName.toLowerCase().includes(searchTerm.toLowerCase())
            ));
        } else {
            setSearchResults([]);
        }
    }, [searchTerm, allCountries]);

    const handleAdd = () => {
        if (!searchTerm || !visitorCount || visitorCount <= 0) {
            showNotification("الرجاء اختيار دولة وإدخال عدد زوار صالح.", 'error');
            return;
        }
        if (!allCountries.some(c => c.arabicName === searchTerm)) {
             showNotification(`الدولة "${searchTerm}" غير موجودة. يمكنك إضافتها من خلال البحث.`, 'error');
            return;
        }
        onAddOrUpdateCountry(searchTerm, visitorCount);
        setSearchTerm('');
        setVisitorCount('');
    };
    
    const totalVisitors = useMemo(() => shiftData.countries.reduce((sum, c) => sum + c.visitors, 0), [shiftData.countries]);

    // --- Inline Editing Handlers ---
    const handleStartEditing = (index: number, currentValue: number) => {
        setEditingIndex(index);
        setEditingValue(String(currentValue));
    };

    const handleFinishEditing = () => {
        if (editingIndex !== null) {
            const newValue = parseInt(editingValue, 10);
            if (!isNaN(newValue)) {
                onUpdateVisitors(editingIndex, 'set', newValue);
            }
            setEditingIndex(null);
        }
    };

    const handleCancelEditing = () => {
        setEditingIndex(null);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleFinishEditing();
        } else if (e.key === 'Escape') {
            handleCancelEditing();
        }
    };


    return (
        <DashboardCard title="تسجيل الزوار حسب الدولة" className="mb-6">
            {/* Form */}
            <div className="flex flex-col md:flex-row gap-4 mb-6 items-start">
                <div className="relative flex-1 w-full">
                    <input 
                        type="text" 
                        placeholder="ابحث عن دولة (عربي أو انجليزي)..." 
                        value={searchTerm} 
                        onChange={e => setSearchTerm(e.target.value)} 
                        onFocus={() => setIsSearchFocused(true)}
                        onBlur={() => setTimeout(() => setIsSearchFocused(false), 150)} // Delay to allow click on results
                        className="w-full p-3 rounded-lg border bg-light-bg dark:bg-dark-bg text-light-text dark:text-dark-text border-border"
                    />
                    {isSearchFocused && searchTerm && (
                        <div className="absolute top-full left-0 right-0 bg-light-card dark:bg-dark-card border border-border rounded-b-lg z-10 max-h-60 overflow-y-auto shadow-lg">
                            {searchResults.map(c => (
                                <div key={c.id} className="p-3 hover:bg-primary/20 cursor-pointer" onMouseDown={() => { setSearchTerm(c.arabicName); setSearchResults([]); }}>
                                    {c.arabicName} ({c.englishName})
                                </div>
                            ))}
                            {searchResults.length === 0 && (
                                <div className="p-3 text-center cursor-pointer text-primary hover:underline" onMouseDown={() => onShowAddCountryModal(searchTerm)}>
                                    الدولة "<strong>{searchTerm}</strong>" غير موجودة. <strong>هل تريد إضافتها؟</strong>
                                </div>
                            )}
                        </div>
                    )}
                </div>
                <input 
                    type="number" 
                    placeholder="العدد" 
                    value={visitorCount} 
                    onChange={e => setVisitorCount(e.target.value === '' ? '' : parseInt(e.target.value))} 
                    min="1" 
                    className="p-3 w-full md:w-28 rounded-lg border bg-light-bg dark:bg-dark-bg text-light-text dark:text-dark-text border-border"
                />
                <button onClick={handleAdd} className="w-full md:w-auto px-6 py-3 bg-primary hover:bg-primary/90 text-white rounded-lg font-bold transition-colors">إضافة</button>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="w-full text-right">
                    <thead className="border-b-2 border-border">
                        <tr>
                            <th className="p-3 font-semibold">الدولة</th>
                            <th className="p-3 font-semibold">عدد الزوار</th>
                            <th className="p-3 font-semibold text-right">الإجراءات</th>
                        </tr>
                    </thead>
                    <tbody>
                        {shiftData.countries.map((country, index) => (
                            <tr key={index} className="border-b border-border hover:bg-primary/5">
                                <td className="p-3 align-middle text-lg">{country.name}</td>
                                <td className="p-3 font-mono text-lg align-middle">
                                    {editingIndex === index ? (
                                        <input
                                            type="number"
                                            value={editingValue}
                                            onChange={(e) => setEditingValue(e.target.value)}
                                            onBlur={handleFinishEditing}
                                            onKeyDown={handleKeyDown}
                                            autoFocus
                                            className="w-24 text-center p-1 rounded-md bg-light-bg dark:bg-dark-bg border-2 border-primary text-lg"
                                        />
                                    ) : (
                                        <span
                                            className="cursor-pointer p-2 hover:bg-primary/20 rounded-md transition-colors"
                                            onClick={() => handleStartEditing(index, country.visitors)}
                                            title="اضغط للتعديل"
                                        >
                                            {country.visitors}
                                        </span>
                                    )}
                                </td>
                                <td className="p-3 text-right align-middle">
                                    <div className="flex items-center justify-start gap-3">
                                        <button
                                            onClick={() => onUpdateVisitors(index, 'increment')}
                                            className="p-2 rounded-full text-success hover:bg-success/10 hover:scale-110 transition-all"
                                            title="زيادة"
                                            aria-label="Increase visitor count"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-7 h-7">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                                            </svg>
                                        </button>
                                        <button
                                            onClick={() => onUpdateVisitors(index, 'decrement')}
                                            className="p-2 rounded-full text-warning hover:bg-warning/10 hover:scale-110 transition-all"
                                            title="نقصان"
                                            aria-label="Decrease visitor count"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-7 h-7">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12H9m12 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                                            </svg>
                                        </button>
                                        <button
                                            onClick={() => onDeleteCountry(index)}
                                            className="p-2 rounded-full text-danger hover:bg-danger/10 hover:scale-110 transition-all"
                                            title="حذف"
                                            aria-label="Delete country"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-7 h-7">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.134-2.036-2.134H8.716c-1.126 0-2.037.955-2.037 2.134v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                                            </svg>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot>
                        <tr className="font-bold text-lg bg-gray-100 dark:bg-gray-800">
                            <td className="p-3 rounded-r-lg align-middle">المجموع</td>
                            <td className="p-3 font-mono align-middle">{totalVisitors}</td>
                            <td className="rounded-l-lg align-middle"></td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        </DashboardCard>
    );
};

export default React.memo(VisitorRegistration);