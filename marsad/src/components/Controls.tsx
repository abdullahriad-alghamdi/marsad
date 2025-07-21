import React from "react";
import { FiDownload, FiArchive } from "react-icons/fi";

interface ControlsProps {
  onExportPdf: () => void;
  onExportExcel: () => void;
  onSaveToHistory: () => void;
}

const Controls: React.FC<ControlsProps> = ({
  onExportPdf,
  onExportExcel,
  onSaveToHistory,
}) => (
  <div className="my-8 flex flex-wrap justify-center items-center gap-4">
    <button
      onClick={onExportPdf}
      className="flex items-center gap-3 px-6 py-3 bg-red-600 hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-600 text-white rounded-lg font-bold transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
    >
      <FiDownload className="w-6 h-6" strokeWidth={1.5} />
      <span>تصدير PDF</span>
    </button>
    <button
      onClick={onExportExcel}
      className="flex items-center gap-3 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white rounded-lg font-bold transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
    >
      <FiDownload className="w-6 h-6" strokeWidth={1.5} />
      <span>تصدير Excel</span>
    </button>
    <button
      onClick={onSaveToHistory}
      className="flex items-center gap-3 px-6 py-3 bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-600 text-white rounded-lg font-bold transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
    >
      <FiArchive className="w-6 h-6" strokeWidth={1.5} />
      <span>حفظ للسجل</span>
    </button>
  </div>
);

export default React.memo(Controls);
