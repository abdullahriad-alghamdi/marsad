import React from 'react';
import { FiDownload, FiArchive, FiTrash2 } from 'react-icons/fi';

interface ControlsProps {
    onExport: () => void;
    onSaveToHistory: () => void;
    onResetShifts: () => void;
}

const Controls: React.FC<ControlsProps> = ({ onExport, onSaveToHistory, onResetShifts }) => (
    <div className="my-8 flex flex-wrap justify-center items-center gap-4">
        <button 
            onClick={onExport} 
            className="flex items-center gap-3 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white rounded-lg font-bold transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
        >
            <FiDownload className="w-6 h-6" strokeWidth={1.5} />
            <span>تصدير البيانات</span>
        </button>
        <button 
            onClick={onSaveToHistory} 
            className="flex items-center gap-3 px-6 py-3 bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-600 text-white rounded-lg font-bold transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
        >
            <FiArchive className="w-6 h-6" strokeWidth={1.5} />
            <span>حفظ للسجل</span>
        </button>
        <button 
            onClick={onResetShifts} 
            className="flex items-center gap-3 px-6 py-3 bg-rose-600 hover:bg-rose-700 dark:bg-rose-500 dark:hover:bg-rose-600 text-white rounded-lg font-bold transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
        >
            <FiTrash2 className="w-6 h-6" strokeWidth={1.5} />
            <span>مسح بيانات المناوبات</span>
        </button>
    </div>
);

export default React.memo(Controls);