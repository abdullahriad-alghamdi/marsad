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
  <div className="controls">
    <button
      onClick={onExportPdf}
      className="btn-action btn-action--pdf"
    >
      <FiDownload strokeWidth={1.5} />
      <span>تصدير PDF</span>
    </button>
    <button
      onClick={onExportExcel}
      className="btn-action btn-action--excel"
    >
      <FiDownload strokeWidth={1.5} />
      <span>تصدير Excel</span>
    </button>
    <button
      onClick={onSaveToHistory}
      className="btn-action btn-action--save"
    >
      <FiArchive strokeWidth={1.5} />
      <span>حفظ للسجل</span>
    </button>
  </div>
);

export default React.memo(Controls);
