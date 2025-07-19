import React, { useState, useEffect, useRef } from "react";
import {
  FiDownload,
  FiArchive,
  FiTrash2,
  FiFileText,
  FiGrid,
} from "react-icons/fi";

interface ControlsProps {
  onExportExcel: () => void;
  onExportPdf: () => void;
  onSaveToHistory: () => void;
  onResetShifts: () => void;
}

const Controls: React.FC<ControlsProps> = ({
  onExportExcel,
  onExportPdf,
  onSaveToHistory,
  onResetShifts,
}) => {
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        exportMenuRef.current &&
        !exportMenuRef.current.contains(event.target as Node)
      ) {
        setIsExportMenuOpen(false);
      }
    };

    if (isExportMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isExportMenuOpen]);

  return (
    <div className="my-8 flex flex-wrap justify-center items-center gap-4">
      <div className="relative" ref={exportMenuRef}>
        <button
          onClick={() => setIsExportMenuOpen((prev) => !prev)}
          className="flex items-center gap-3 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white rounded-lg font-bold transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
          aria-haspopup="true"
          aria-expanded={isExportMenuOpen}
        >
          <FiDownload className="w-6 h-6" strokeWidth={1.5} />
          <span>تصدير البيانات</span>
        </button>
        {isExportMenuOpen && (
          <div
            className="absolute bottom-full mb-2 w-56 bg-light-card dark:bg-dark-card rounded-md shadow-lg border border-border z-20 animate-fade-in-down"
            style={{ right: "50%", transform: "translateX(50%)" }}
          >
            <ul className="py-1">
              <li>
                <button
                  onClick={() => {
                    onExportExcel();
                    setIsExportMenuOpen(false);
                  }}
                  className="w-full text-right flex items-center gap-3 px-4 py-3 text-sm text-light-text dark:text-dark-text hover:bg-primary/10 transition-colors"
                >
                  <FiGrid className="w-5 h-5" strokeWidth={1.5} />
                  <span>تصدير كـ Excel (XLSX)</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    onExportPdf();
                    setIsExportMenuOpen(false);
                  }}
                  className="w-full text-right flex items-center gap-3 px-4 py-3 text-sm text-light-text dark:text-dark-text hover:bg-primary/10 transition-colors"
                >
                  <FiFileText className="w-5 h-5" strokeWidth={1.5} />
                  <span>تصدير كـ PDF</span>
                </button>
              </li>
            </ul>
          </div>
        )}
      </div>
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
};

export default React.memo(Controls);
