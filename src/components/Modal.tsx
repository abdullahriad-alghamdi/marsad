

import React, { useState, useEffect } from 'react';
import { ModalState, CountryDefinition, CountryStat, ReviewerDefinition } from '../types.ts';

interface ModalProps {
    modalState: ModalState;
    setModalState: React.Dispatch<React.SetStateAction<ModalState>>;
    onAddNewCountry: (arabicName: string, englishName: string) => Promise<CountryDefinition | null>;
    onAddNewReviewer: (arabicName: string, englishName: string) => Promise<ReviewerDefinition | null>;
    onDeleteByMonth: (year: number, month: number) => void;
}

const Modal: React.FC<ModalProps> = ({ modalState, setModalState, onAddNewCountry, onAddNewReviewer, onDeleteByMonth }) => {
    const [newItemAr, setNewItemAr] = useState('');
    const [newItemEn, setNewItemEn] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [password, setPassword] = useState('');
    
    // State for Delete by Month modal
    const [selectedYear, setSelectedYear] = useState<number>(0);
    const [selectedMonth, setSelectedMonth] = useState<number>(0);
    const availableYears = modalState.data?.availableYears || [];

    useEffect(() => {
        if (modalState.type === 'deleteMonth' && availableYears.length > 0) {
            setSelectedYear(availableYears[0]);
            setSelectedMonth(new Date().getMonth() + 1); // Default to current month
        }
    }, [modalState.type, availableYears]);


    const closeModal = () => {
        if (isSubmitting) return;
        setModalState({ type: null });
        setNewItemAr('');
        setNewItemEn('');
        setPassword('');
        setSelectedYear(0);
        setSelectedMonth(0);
    };

    const handleConfirm = () => {
        if (modalState.onConfirm) {
            modalState.onConfirm();
        }
        closeModal();
    };
    
    const handleAddItem = async () => {
        setIsSubmitting(true);
        let addedItem = null;
        if (modalState.type === 'addCountry') {
            addedItem = await onAddNewCountry(newItemAr, newItemEn);
        } else if (modalState.type === 'addReviewer') {
            addedItem = await onAddNewReviewer(newItemAr, newItemEn);
        }
        setIsSubmitting(false);
        if (addedItem) {
            closeModal();
        }
    };
    
    const handleDeleteByMonth = () => {
        if (selectedYear > 0 && selectedMonth > 0) {
            onDeleteByMonth(selectedYear, selectedMonth);
        }
        closeModal();
    };

    const renderContent = () => {
        switch (modalState.type) {
            case 'alert':
                return (
                    <>
                        <p className="mb-6 text-lg">{modalState.message}</p>
                        <button onClick={closeModal} className="px-6 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg font-bold transition-colors">موافق</button>
                    </>
                );
            case 'confirm':
                return (
                    <>
                        <p className="mb-6 text-lg">{modalState.message}</p>
                        <div className="flex justify-center gap-4">
                            <button onClick={handleConfirm} className="px-6 py-2 bg-danger text-white rounded-lg font-bold">تأكيد</button>
                            <button onClick={closeModal} className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 dark:bg-gray-600 dark:hover:bg-gray-500 dark:text-white rounded-lg font-bold transition-colors">إلغاء</button>
                        </div>
                    </>
                );
            case 'addCountry':
            case 'addReviewer': {
                 const isCountry = modalState.type === 'addCountry';
                 const title = isCountry ? 'إضافة دولة جديدة' : 'إضافة مراجع جديد';
                 const placeholderAr = isCountry ? 'اسم الدولة (العربية)' : 'اسم المراجع (العربية)';
                 const placeholderEn = isCountry ? 'اسم الدولة (الإنجليزية)' : 'اسم المراجع (الإنجليزية)';

                 return (
                    <>
                        <h3 className="text-2xl font-bold mb-6 text-primary">{title}</h3>
                        <div className="flex flex-col gap-4">
                            <input 
                                type="text" 
                                value={newItemAr} 
                                onChange={(e) => setNewItemAr(e.target.value)} 
                                placeholder={placeholderAr} 
                                className="w-full p-3 rounded-lg border border-border bg-gray-50 dark:bg-slate-700 text-light-text dark:text-dark-text focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition"
                            />
                            <input 
                                type="text" 
                                value={newItemEn} 
                                onChange={(e) => setNewItemEn(e.target.value)} 
                                placeholder={placeholderEn} 
                                className="w-full p-3 rounded-lg border border-border bg-gray-50 dark:bg-slate-700 text-light-text dark:text-dark-text focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition"
                            />
                        </div>
                        <div className="flex justify-center gap-4 mt-8">
                            <button onClick={handleAddItem} disabled={isSubmitting} className="px-6 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg font-bold disabled:opacity-50 transition-colors">
                                {isSubmitting ? 'جاري الإضافة...' : 'إضافة'}
                            </button>
                            <button onClick={closeModal} disabled={isSubmitting} className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 dark:bg-gray-600 dark:hover:bg-gray-500 dark:text-white rounded-lg font-bold disabled:opacity-50 transition-colors">إلغاء</button>
                        </div>
                    </>
                );
            }
            case 'deleteMonth': {
                const months = [
                    { value: 1, name: "يناير" }, { value: 2, name: "فبراير" }, { value: 3, name: "مارس" },
                    { value: 4, name: "أبريل" }, { value: 5, name: "مايو" }, { value: 6, name: "يونيو" },
                    { value: 7, name: "يوليو" }, { value: 8, name: "أغسطس" }, { value: 9, name: "سبتمبر" },
                    { value: 10, name: "أكتوبر" }, { value: 11, name: "نوفمبر" }, { value: 12, name: "ديسمبر" }
                ];

                return (
                    <>
                        <h3 className="text-xl font-bold mb-6 text-primary">حذف بيانات شهر كامل</h3>
                        <p className="mb-4">اختر السنة والشهر لحذف جميع البيانات المسجلة فيه. <strong>لا يمكن التراجع عن هذا الإجراء.</strong></p>
                        <div className="flex justify-center items-center gap-4">
                            <select
                                value={selectedMonth}
                                onChange={e => setSelectedMonth(Number(e.target.value))}
                                className="p-2 rounded-lg border bg-light-bg dark:bg-dark-bg text-light-text dark:text-dark-text border-border"
                            >
                                <option value={0} disabled>اختر الشهر</option>
                                {months.map(m => <option key={m.value} value={m.value}>{m.name}</option>)}
                            </select>
                            <select
                                value={selectedYear}
                                onChange={e => setSelectedYear(Number(e.target.value))}
                                className="p-2 rounded-lg border bg-light-bg dark:bg-dark-bg text-light-text dark:text-dark-text border-border"
                            >
                                <option value={0} disabled>اختر السنة</option>
                                {availableYears.map((y: number) => <option key={y} value={y}>{y}</option>)}
                            </select>
                        </div>
                         <div className="flex justify-center gap-4 mt-8">
                            <button onClick={handleDeleteByMonth} disabled={!selectedMonth || !selectedYear || availableYears.length === 0} className="px-6 py-2 bg-danger text-white rounded-lg font-bold disabled:opacity-50">
                                حذف
                            </button>
                            <button onClick={closeModal} className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 dark:bg-gray-600 dark:hover:bg-gray-500 dark:text-white rounded-lg font-bold transition-colors">إلغاء</button>
                        </div>
                    </>
                );
            }
            case 'passwordPrompt': {
                const handlePasswordConfirm = () => {
                    modalState.onConfirm?.(password);
                    closeModal();
                };
                return (
                    <>
                        <h3 className="text-xl font-bold mb-4 text-primary">الوصول مطلوب</h3>
                        <p className="mb-6 text-lg">الرجاء إدخال كلمة المرور للمتابعة.</p>
                        <input 
                            type="password" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter') handlePasswordConfirm() }}
                            placeholder="كلمة المرور"
                            className="w-full p-2 rounded-lg border bg-light-bg dark:bg-dark-bg text-light-text dark:text-dark-text border-border text-center"
                            dir="ltr"
                            autoFocus
                        />
                        <div className="flex justify-center gap-4 mt-8">
                            <button onClick={handlePasswordConfirm} className="px-6 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg font-bold transition-colors">تأكيد</button>
                            <button onClick={closeModal} className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 dark:bg-gray-600 dark:hover:bg-gray-500 dark:text-white rounded-lg font-bold transition-colors">إلغاء</button>
                        </div>
                    </>
                );
            }
            case 'showCountries': {
                const { title, countries } = modalState.data as { title: string; countries: CountryStat[] };
                return (
                    <>
                        <h3 className="text-2xl font-bold mb-4 text-primary">{title}</h3>
                        <div className="max-h-[60vh] overflow-y-auto pr-4 -mr-4 text-right border-t border-b border-border py-4">
                            <ul className="space-y-2">
                                {countries.map((country, index) => (
                                    <li key={index} className="flex justify-between items-center p-2 bg-light-bg dark:bg-dark-bg rounded-md">
                                        <span className="font-semibold">{country.name}</span>
                                        <span className="font-mono text-lg font-bold text-primary bg-primary/10 px-2 rounded-md">{country.visitors}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="flex justify-center mt-6">
                            <button onClick={closeModal} className="px-8 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 dark:bg-gray-600 dark:hover:bg-gray-500 dark:text-white rounded-lg font-bold transition-colors">إغلاق</button>
                        </div>
                    </>
                );
            }
            default:
                return null;
        }
    };
    
    if (!modalState.type) {
        return null;
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50" onClick={closeModal}>
            <div className="relative bg-light-card dark:bg-dark-card text-light-text dark:text-dark-text p-6 md:p-8 rounded-lg shadow-xl w-full max-w-md text-center" onClick={e => e.stopPropagation()}>
                <button
                    onClick={closeModal}
                    className="absolute top-2 right-2 p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                    aria-label="Close"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
                {renderContent()}
            </div>
        </div>
    );
};

export default React.memo(Modal);