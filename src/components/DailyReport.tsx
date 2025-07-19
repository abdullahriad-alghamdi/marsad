import React, {
  useState,
  useEffect,
  useRef,
  forwardRef,
  useCallback,
  ForwardRefRenderFunction,
} from "react";
import { toast } from "react-toastify";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import DailyReportStyles from "./DailyReportStyles";
import SignaturePadAdvanced from "./SignaturePadAdvanced";
import type { ShiftData, ReviewerDefinition, Theme } from "../types";
import { FiArrowLeft } from "react-icons/fi";

// --- Constants and Type Definitions ---

const checklistItems = [
  "Check announcement on Email & WhatsApp group",
  "KIOSK Cleaning",
  "Uniform Status",
  "TV Screen Video",
  "TV status",
  "Electricity status",
  "Lights Status",
  "Coffee machine Status",
  "Hospitality (Date)",
  "Hospitality (Sweets)",
  "Hospitality (Coffee)",
  "Coffee readiness (Made)",
  "Tissue availability",
  "Materials (Maps & other)",
  "Materials stock (Maps & other)",
  "Internet availability",
  "CRM account Readiness",
  "Survey App Readiness",
  "Tablet Status",
];

const checklistItemsArabic = {
  "Check announcement on Email & WhatsApp group":
    "التحقق من الإعلانات في البريد الإلكتروني ومجموعة الواتساب",
  "KIOSK Cleaning": "تنظيف البوث",
  "Uniform Status": "حالة الزي الرسمي",
  "TV Screen Video": "فيديو شاشة التلفزيون",
  "TV status": "حالة التلفزيون",
  "Electricity status": "حالة الكهرباء",
  "Lights Status": "حالة الإضاءة",
  "Coffee machine Status": "حالة آلة القهوة",
  "Hospitality (Date)": "الضيافة (تمر)",
  "Hospitality (Sweets)": "الضيافة (حلويات)",
  "Hospitality (Coffee)": "الضيافة (قهوة)",
  "Coffee readiness (Made)": "جاهزية القهوة (تم التحضير)",
  "Tissue availability": "توفر المناديل",
  "Materials (Maps & other)": "المواد (خرائط وغيرها)",
  "Materials stock (Maps & other)": "مخزون المواد (خرائط وغيرها)",
  "Internet availability": "توفر الإنترنت",
  "CRM account Readiness": "جاهزية حساب CRM",
  "Survey App Readiness": "جاهزية تطبيق الاستبيان",
  "Tablet Status": "حالة الجهاز اللوحي",
};

const initialChecklistState = checklistItems.reduce((acc, item) => {
  acc[item] = { status: "working", actionTaken: false, details: "" };
  return acc;
}, {} as { [key: string]: { status: string | null; actionTaken: boolean; details: string } });

interface DailyReportProps {
  currentShiftName: string;
  shiftDataForReport: ShiftData;
  allReviewers: ReviewerDefinition[];
  onShowAddReviewerModal: (searchedName?: string) => void;
  theme: Theme;
  onNavigate: (page: "dashboard" | "reports") => void;
}

interface FormState {
  headerData: { [key: string]: string };
  checklist: {
    [key: string]: {
      status: string | null;
      actionTaken: boolean;
      details: string;
    };
  };
  numericalData: { [key: string]: string };
  remarks: string;
  selectedReviewers: ReviewerDefinition[];
  signatures: { pad1: string; pad2: string; pad3: string };
}

const shiftTimeMap: { [key: string]: string } = {
  "آخر الليل": "12 - 8",
  الصباح: "8 - 4",
  "أول الليل": "4 - 12",
};

// --- Helper Functions ---

const drawScaledImage = (
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  canvas: HTMLCanvasElement
) => {
  const canvasAspectRatio = canvas.width / canvas.height;
  const imgAspectRatio = img.width / img.height;
  let renderWidth, renderHeight, xStart, yStart;

  const margin = 0.95;

  if (imgAspectRatio > canvasAspectRatio) {
    renderWidth = canvas.width * margin;
    renderHeight = renderWidth / imgAspectRatio;
  } else {
    renderHeight = canvas.height * margin;
    renderWidth = renderHeight * imgAspectRatio;
  }

  xStart = (canvas.width - renderWidth) / 2;
  yStart = (canvas.height - renderHeight) / 2;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, xStart, yStart, renderWidth, renderHeight);
};

// --- Sub-Components ---

const FormSection = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <section className="form-section">
    <h2>{title}</h2>
    <div className="card">{children}</div>
  </section>
);

const InputGroup = ({
  label,
  name,
  value,
  onChange,
  children,
}: {
  label: string;
  name?: string;
  value?: string;
  onChange?: any;
  children?: React.ReactNode;
}) => (
  <div className="input-group">
    <label htmlFor={name}>{label}</label>
    {children || (
      <input
        type="text"
        id={name}
        name={name}
        value={value}
        onChange={onChange}
      />
    )}
  </div>
);

const ChecklistItemAccordion = ({
  item,
  data,
  onChange,
  isOpen,
  onToggle,
}: {
  item: string;
  data: any;
  onChange: any;
  isOpen: boolean;
  onToggle: () => void;
}) => {
  const statuses = [
    { id: "working", label: "يعمل/متوفر" },
    { id: "not-working", label: "لا يعمل/غير متوفر" },
    { id: "needs-repair", label: "يحتاج إصلاح/إعادة تعبئة" },
    { id: "na", label: "لا ينطبق" },
  ];
  return (
    <div className={`checklist-item-accordion ${isOpen ? "open" : ""}`}>
      <button className="accordion-header" onClick={onToggle}>
        <span className="item-title">
          {checklistItemsArabic[item as keyof typeof checklistItemsArabic] ||
            item}
        </span>
        <div className="status-indicators">
          {data.status && (
            <span className={`indicator indicator-${data.status}`}></span>
          )}
          {data.actionTaken && (
            <span className="indicator indicator-action-taken"></span>
          )}
        </div>
        <span className="accordion-icon">{isOpen ? "−" : "+"}</span>
      </button>
      {isOpen && (
        <div className="accordion-body">
          <div className="status-selector">
            <span className="status-selector-label">الحالة:</span>
            <div className="segmented-control">
              {statuses.map((s) => (
                <button
                  key={s.id}
                  onClick={() => onChange(item, "status", s.id)}
                  className={`status-btn status-${s.id} ${
                    data.status === s.id ? "active" : ""
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
          <button
            onClick={() => onChange(item, "actionTaken", !data.actionTaken)}
            className={`action-btn ${data.actionTaken ? "active" : ""}`}
          >
            تم اتخاذ إجراء
          </button>
          <InputGroup label="تفاصيل / ملاحظات" name="details">
            <textarea
              name="details"
              value={data.details}
              onChange={(e) => onChange(item, "details", e.target.value)}
              rows={2}
            ></textarea>
          </InputGroup>
        </div>
      )}
    </div>
  );
};

const ReviewerSelector: React.FC<{
  allReviewers: ReviewerDefinition[];
  selectedReviewers: ReviewerDefinition[];
  setSelectedReviewers: (reviewers: ReviewerDefinition[]) => void;
  onShowAddReviewerModal: (searchedName?: string) => void;
}> = ({
  allReviewers,
  selectedReviewers,
  setSelectedReviewers,
  onShowAddReviewerModal,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const filteredReviewers = searchTerm
    ? allReviewers.filter(
        (r) =>
          (r.arabicName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.englishName.toLowerCase().includes(searchTerm.toLowerCase())) &&
          !selectedReviewers.some((sr) => sr.id === r.id)
      )
    : [];
  const addReviewer = (reviewer: ReviewerDefinition) => {
    if (selectedReviewers.length < 3)
      setSelectedReviewers([...selectedReviewers, reviewer]);
    setSearchTerm("");
  };
  const removeReviewer = (reviewerId: string) =>
    setSelectedReviewers(selectedReviewers.filter((r) => r.id !== reviewerId));
  return (
    <div className="input-group">
      <label>اسم المراجع</label>
      <div className="reviewer-selector-container">
        <div className="selected-reviewers-tags">
          {selectedReviewers.map((r) => (
            <span key={r.id} className="reviewer-tag">
              {r.arabicName}
              <button onClick={() => removeReviewer(r.id)}>&times;</button>
            </span>
          ))}
        </div>
        {selectedReviewers.length < 3 && (
          <div className="search-input-wrapper">
            <input
              type="text"
              placeholder="ابحث عن اسم مراجع..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setTimeout(() => setIsFocused(false), 150)}
              className="reviewer-search-input"
            />
            {isFocused && searchTerm && (
              <div className="search-results-dropdown">
                {filteredReviewers.map((r) => (
                  <div
                    key={r.id}
                    className="search-result-item"
                    onMouseDown={() => addReviewer(r)}
                  >
                    {r.arabicName} ({r.englishName})
                  </div>
                ))}
                {filteredReviewers.length === 0 && (
                  <div
                    className="search-result-item add-new"
                    onMouseDown={() => onShowAddReviewerModal(searchTerm)}
                  >
                    المراجع "<strong>{searchTerm}</strong>" غير موجود.{" "}
                    <strong>هل تريد إضافته؟</strong>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const InteractiveForm: React.FC<any> = (props) => {
  const {
    state,
    generatePdf,
    handleInputChange,
    handleChecklistChange,
    handleSelectedReviewersChange,
    handleSignatureChange,
    onNavigate,
  } = props;
  const [openChecklistItem, setOpenChecklistItem] = useState<string | null>(
    null
  );
  const [activeTab, setActiveTab] = useState("basics");

  const TABS = {
    BASICS: { id: "basics", label: "الأساسيات" },
    CHECKLIST: { id: "checklist", label: "قائمة التحقق" },
    STATS: { id: "stats", label: "الإحصائيات" },
    FINAL: { id: "final", label: "التفاصيل النهائية" },
  };

  return (
    <div className="interactive-form" dir="rtl">
      <header className="app-header">
        <h1>التقرير اليومي</h1>
      </header>

      <div className="tabs-container">
        {Object.values(TABS).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`tab-button ${activeTab === tab.id ? "active" : ""}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="tab-content-wrapper">
        {activeTab === TABS.BASICS.id && (
          <FormSection title="تفاصيل التقرير">
            <div className="grid-2-col">
              <InputGroup
                label="التاريخ"
                name="date"
                value={state.headerData.date}
                onChange={(e: any) =>
                  handleInputChange("headerData", e.target.name, e.target.value)
                }
              />
              <InputGroup
                label="وقت المناوبة"
                name="shiftTime"
                value={state.headerData.shiftTime}
                onChange={(e: any) =>
                  handleInputChange("headerData", e.target.name, e.target.value)
                }
              />
            </div>
            <InputGroup
              label="المدينة/الموقع"
              name="cityAr"
              value={state.headerData.cityAr}
              onChange={(e: any) =>
                handleInputChange("headerData", e.target.name, e.target.value)
              }
            />
            <InputGroup
              label="الصالة"
              name="terminal"
              value={state.headerData.terminal}
              onChange={(e: any) =>
                handleInputChange("headerData", e.target.name, e.target.value)
              }
            />
            <ReviewerSelector
              allReviewers={props.allReviewers}
              selectedReviewers={state.selectedReviewers}
              setSelectedReviewers={handleSelectedReviewersChange}
              onShowAddReviewerModal={props.onShowAddReviewerModal}
            />
            <InputGroup
              label="المنصب"
              name="positionAr"
              value={state.headerData.positionAr}
              onChange={(e: any) =>
                handleInputChange("headerData", e.target.name, e.target.value)
              }
            />
          </FormSection>
        )}

        {activeTab === TABS.CHECKLIST.id && (
          <FormSection title="قائمة التحقق">
            <div className="accordion-container">
              {checklistItems.map((item) => (
                <ChecklistItemAccordion
                  key={item}
                  item={item}
                  data={state.checklist[item]}
                  onChange={handleChecklistChange}
                  isOpen={openChecklistItem === item}
                  onToggle={() =>
                    setOpenChecklistItem(
                      openChecklistItem === item ? null : item
                    )
                  }
                />
              ))}
            </div>
          </FormSection>
        )}

        {activeTab === TABS.STATS.id && (
          <FormSection title="الإحصائيات اليومية">
            <div className="grid-2-col">
              <InputGroup
                label="خرائط مع شرح"
                name="mapsWithExplain"
                value={state.numericalData.mapsWithExplain}
                onChange={(e: any) =>
                  handleInputChange(
                    "numericalData",
                    e.target.name,
                    e.target.value
                  )
                }
              />
              <InputGroup
                label="خرائط بدون شرح"
                name="mapsWithoutExplanation"
                value={state.numericalData.mapsWithoutExplanation}
                onChange={(e: any) =>
                  handleInputChange(
                    "numericalData",
                    e.target.name,
                    e.target.value
                  )
                }
              />
            </div>
            <div className="grid-responsive-5-col">
              <InputGroup
                label="عدد الزوار"
                name="visitorsCount"
                value={state.numericalData.visitorsCount}
                onChange={(e: any) =>
                  handleInputChange(
                    "numericalData",
                    e.target.name,
                    e.target.value
                  )
                }
              />
              <InputGroup
                label="خرائط"
                name="mapsDistribution"
                value={state.numericalData.mapsDistribution}
                onChange={(e: any) =>
                  handleInputChange(
                    "numericalData",
                    e.target.name,
                    e.target.value
                  )
                }
              />
              <InputGroup
                label="باقات"
                name="packages"
                value={state.numericalData.packages}
                onChange={(e: any) =>
                  handleInputChange(
                    "numericalData",
                    e.target.name,
                    e.target.value
                  )
                }
              />
              <InputGroup
                label="CRM"
                name="crm"
                value={state.numericalData.crm}
                onChange={(e: any) =>
                  handleInputChange(
                    "numericalData",
                    e.target.name,
                    e.target.value
                  )
                }
              />
              <InputGroup
                label="لحظة اليوم"
                name="mod"
                value={state.numericalData.mod}
                onChange={(e: any) =>
                  handleInputChange(
                    "numericalData",
                    e.target.name,
                    e.target.value
                  )
                }
              />
            </div>
          </FormSection>
        )}

        {activeTab === TABS.FINAL.id && (
          <FormSection title="التفاصيل النهائية">
            <InputGroup label="ملاحظات" name="remarks">
              <textarea
                name="remarks"
                value={state.remarks}
                onChange={(e: any) =>
                  handleInputChange("remarks", "remarks", e.target.value)
                }
                rows={4}
              ></textarea>
            </InputGroup>
            <InputGroup label="التوقيعات">
              <div className="signatures-grid-interactive">
                <SignaturePadAdvanced
                  ref={props.signaturePadRef1}
                  value={state.signatures.pad1}
                  onChange={(dataUrl: string) =>
                    handleSignatureChange(1, dataUrl)
                  }
                />
                <SignaturePadAdvanced
                  ref={props.signaturePadRef2}
                  value={state.signatures.pad2}
                  onChange={(dataUrl: string) =>
                    handleSignatureChange(2, dataUrl)
                  }
                />
                <SignaturePadAdvanced
                  ref={props.signaturePadRef3}
                  value={state.signatures.pad3}
                  onChange={(dataUrl: string) =>
                    handleSignatureChange(3, dataUrl)
                  }
                />
              </div>
            </InputGroup>
          </FormSection>
        )}
      </div>

      <div className="controls-bar">
        <button
          className="btn-secondary-report"
          onClick={() => onNavigate("dashboard")}
        >
          <FiArrowLeft strokeWidth={2} />
          <span>العودة للوحة التحكم</span>
        </button>
        <button className="btn-generate-pdf" onClick={generatePdf}>
          حفظ الملف
        </button>
      </div>
    </div>
  );
};

const PdfTemplateComponent: ForwardRefRenderFunction<HTMLDivElement, any> = (
  { state },
  ref
) => (
  <div
    className="pdf-template-container"
    ref={ref}
    dir="rtl"
    style={{
      width: "210mm",
      minHeight: "297mm",
      padding: "10mm",
      boxSizing: "border-box",
      backgroundColor: "#fff", // Ensure white background
      color: "#000", // Ensure black text color
      fontFamily: "Arial, sans-serif", // Consistent font
      fontSize: "10pt", // Consistent font size
      display: "none", // Initially hidden, made visible only for PDF generation
    }}
  >
    <div id="report-form">
      <table
        className="header-table"
        style={{
          width: "100%",
          borderCollapse: "collapse",
          marginBottom: "10mm",
          textAlign: "right",
        }}
      >
        <tbody>
          <tr>
            <td
              className="label"
              style={{
                fontWeight: "bold",
                padding: "2mm",
                border: "1px solid #ccc",
              }}
            >
              التاريخ
            </td>
            <td style={{ padding: "2mm", border: "1px solid #ccc" }}>
              {state.headerData.date}
            </td>
            <td
              className="label"
              style={{
                fontWeight: "bold",
                padding: "2mm",
                border: "1px solid #ccc",
              }}
            >
              وقت المناوبة:
            </td>
            <td style={{ padding: "2mm", border: "1px solid #ccc" }}>
              {state.headerData.shiftTime}
            </td>
          </tr>
          <tr>
            <td
              className="label"
              style={{
                fontWeight: "bold",
                padding: "2mm",
                border: "1px solid #ccc",
              }}
            >
              المدينة/الموقع:
            </td>
            <td style={{ padding: "2mm", border: "1px solid #ccc" }}>
              {state.headerData.cityEn}
            </td>
            <td
              className="label"
              style={{
                fontWeight: "bold",
                padding: "2mm",
                border: "1px solid #ccc",
              }}
            >
              الصالة:
            </td>
            <td style={{ padding: "2mm", border: "1px solid #ccc" }}>
              {state.headerData.terminal}
            </td>
          </tr>
          <tr>
            <td
              className="label"
              style={{
                fontWeight: "bold",
                padding: "2mm",
                border: "1px solid #ccc",
              }}
            >
              اسم المراجع:
            </td>
            <td
              colSpan={3}
              style={{ padding: "2mm", border: "1px solid #ccc" }}
            >
              {state.headerData.reviewerNameEn}
            </td>
          </tr>
          <tr>
            <td
              className="label"
              style={{
                fontWeight: "bold",
                padding: "2mm",
                border: "1px solid #ccc",
              }}
            >
              المنصب:
            </td>
            <td
              colSpan={3}
              style={{ padding: "2mm", border: "1px solid #ccc" }}
            >
              {state.headerData.positionEn}
            </td>
          </tr>
        </tbody>
      </table>
      <table
        className="main-table"
        style={{
          width: "100%",
          borderCollapse: "collapse",
          marginBottom: "10mm",
          textAlign: "right",
        }}
      >
        <thead>
          <tr>
            <th
              className="item-col"
              rowSpan={2}
              style={{
                border: "1px solid #ccc",
                padding: "2mm",
                textAlign: "center",
                backgroundColor: "#f2f2f2",
              }}
            >
              العنصر
            </th>
            <th
              colSpan={5}
              style={{
                border: "1px solid #ccc",
                padding: "2mm",
                textAlign: "center",
                backgroundColor: "#f2f2f2",
              }}
            >
              الحالة
            </th>
            <th
              rowSpan={2}
              className="details-col"
              style={{
                border: "1px solid #ccc",
                padding: "2mm",
                textAlign: "center",
                backgroundColor: "#f2f2f2",
              }}
            >
              التفاصيل / ملاحظات
            </th>
          </tr>
          <tr>
            <th
              className="status-col h-working"
              style={{
                border: "1px solid #ccc",
                padding: "1mm",
                textAlign: "center",

                fontSize: "8pt",
              }}
            >
              يعمل/
              <br />
              متوفر
            </th>
            <th
              className="status-col h-not-working"
              style={{
                border: "1px solid #ccc",
                padding: "1mm",
                textAlign: "center",
                fontSize: "8pt",
              }}
            >
              لا يعمل/
              <br />
              غير متوفر
            </th>
            <th
              className="status-col h-needs-repair"
              style={{
                border: "1px solid #ccc",
                padding: "1mm",
                textAlign: "center",
                fontSize: "8pt",
              }}
            >
              يحتاج إصلاح/
              <br />
              إعادة تعبئة
            </th>
            <th
              className="status-col h-na"
              style={{
                border: "1px solid #ccc",
                padding: "1mm",
                textAlign: "center",
                fontSize: "8pt",
              }}
            >
              لا
              <br />
              ينطبق
            </th>
            <th
              className="status-col h-action-taken"
              style={{
                border: "1px solid #ccc",
                padding: "1mm",
                textAlign: "center",
                fontSize: "8pt",
              }}
            >
              تم اتخاذ إجراء
            </th>
          </tr>
        </thead>
        <tbody>
          {checklistItems.map((item) => (
            <tr key={item}>
              <td
                className="item-name"
                style={{
                  border: "1px solid #ccc",
                  padding: "2mm",
                  textAlign: "right",
                }}
              >
                {checklistItemsArabic[
                  item as keyof typeof checklistItemsArabic
                ] || item}
              </td>
              <td
                className="status-col"
                style={{
                  border: "1px solid #ccc",
                  padding: "2mm",
                  textAlign: "center",
                }}
              >
                {state.checklist[item].status === "working" ? "✓" : ""}
              </td>
              <td
                className="status-col"
                style={{
                  border: "1px solid #ccc",
                  padding: "2mm",
                  textAlign: "center",
                }}
              >
                {state.checklist[item].status === "not-working" ? "✓" : ""}
              </td>
              <td
                className="status-col"
                style={{
                  border: "1px solid #ccc",
                  padding: "2mm",
                  textAlign: "center",
                }}
              >
                {state.checklist[item].status === "needs-repair" ? "✓" : ""}
              </td>
              <td
                className="status-col"
                style={{
                  border: "1px solid #ccc",
                  padding: "2mm",
                  textAlign: "center",
                }}
              >
                {state.checklist[item].status === "na" ? "✓" : ""}
              </td>
              <td
                className="status-col"
                style={{
                  border: "1px solid #ccc",
                  padding: "2mm",
                  textAlign: "center",
                }}
              >
                {state.checklist[item].actionTaken ? "✓" : ""}
              </td>
              <td
                className="details-col"
                style={{
                  border: "1px solid #ccc",
                  padding: "2mm",
                  textAlign: "right",
                }}
              >
                {state.checklist[item].details}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <table
        className="data-table-main"
        style={{
          width: "100%",
          borderCollapse: "collapse",
          marginBottom: "10mm",
          textAlign: "center",
        }}
      >
        <tbody>
          <tr>
            <th
              style={{
                border: "1px solid #ccc",
                padding: "3mm",
                textAlign: "center",
                backgroundColor: "#f2f2f2",
              }}
            >
              عدد الزوار
            </th>
            <th
              style={{
                border: "1px solid #ccc",
                padding: "3mm",
                textAlign: "center",
                backgroundColor: "#f2f2f2",
              }}
            >
              توزيع الخرائط
            </th>
            <th
              style={{
                border: "1px solid #ccc",
                padding: "3mm",
                textAlign: "center",
                backgroundColor: "#f2f2f2",
              }}
            >
              الباقات
            </th>
            <th
              style={{
                border: "1px solid #ccc",
                padding: "3mm",
                textAlign: "center",
                backgroundColor: "#f2f2f2",
              }}
            >
              CRM
            </th>
            <th
              style={{
                border: "1px solid #ccc",
                padding: "3mm",
                textAlign: "center",
                backgroundColor: "#f2f2f2",
              }}
            >
              لحظة اليوم
            </th>
          </tr>
          <tr>
            <td style={{ border: "1px solid #ccc", padding: "2mm" }}>
              {state.numericalData.visitorsCount}
            </td>
            <td style={{ border: "1px solid #ccc", padding: "2mm" }}>
              {state.numericalData.mapsDistribution}
            </td>
            <td style={{ border: "1px solid #ccc", padding: "2mm" }}>
              {state.numericalData.packages}
            </td>
            <td style={{ border: "1px solid #ccc", padding: "2mm" }}>
              {state.numericalData.crm}
            </td>
            <td style={{ border: "1px solid #ccc", padding: "2mm" }}>
              {state.numericalData.mod}
            </td>
          </tr>
        </tbody>
      </table>
      <table
        className="remarks-signature-table"
        style={{
          width: "100%",
          borderCollapse: "collapse",
          textAlign: "right",
        }}
      >
        <tbody>
          <tr>
            <td
              className="label"
              style={{
                fontWeight: "bold",
                padding: "2mm",
                border: "1px solid #ccc",
                verticalAlign: "top",
                width: "15%",
              }}
            >
              ملاحظات:
            </td>
            <td style={{ padding: "2mm", border: "1px solid #ccc" }}>
              <div className="remarks-box" style={{ minHeight: "30mm" }}>
                {state.remarks}
              </div>
            </td>
          </tr>
          <tr>
            <td
              className="label"
              style={{
                fontWeight: "bold",
                padding: "2mm",
                border: "1px solid #ccc",
                verticalAlign: "top",
              }}
            >
              التوقيع:
            </td>
            <td style={{ padding: "2mm", border: "1px solid #ccc" }}>
              <div
                className="signatures-grid-pdf"
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: "5mm",
                }}
              >
                <div
                  className="signature-area-pdf"
                  style={{
                    minHeight: "30mm",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <canvas className="signature-canvas-1" />
                </div>
                <div
                  className="signature-area-pdf"
                  style={{
                    minHeight: "30mm",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <canvas className="signature-canvas-2" />
                </div>
                <div
                  className="signature-area-pdf"
                  style={{
                    minHeight: "30mm",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <canvas className="signature-canvas-3" />
                </div>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
);
const PdfTemplate = forwardRef(PdfTemplateComponent);

// --- Main Component Definition ---

function DailyReport({
  currentShiftName,
  shiftDataForReport,
  allReviewers,
  onShowAddReviewerModal,
  theme,
  onNavigate,
}: DailyReportProps) {
  const getInitialState = useCallback((): FormState => {
    const initialVisitors = (shiftDataForReport?.countries || []).reduce(
      (sum, c) => sum + c.visitors,
      0
    );
    return {
      headerData: {
        date: new Date()
          .toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
          })
          .replace(/\//g, " / "),
        cityAr: "Dammam",
        cityEn: "Dammam",
        reviewerNameAr: "",
        reviewerNameEn: "",
        positionAr: "Employees",
        positionEn: "Employees",
        shiftTime: shiftTimeMap[currentShiftName] || currentShiftName,
        terminal: "International Arrival",
      },
      checklist: initialChecklistState,
      numericalData: {
        mapsWithExplain: "0",
        mapsWithoutExplanation: "0",
        visitorsCount: String(initialVisitors),
        mapsDistribution: String(shiftDataForReport?.maps || "0"),
        packages: String(shiftDataForReport?.concierges || "0"),
        crm: "0",
        mod: String(shiftDataForReport?.mod || "0"),
      },
      remarks: "",
      selectedReviewers: [],
      signatures: { pad1: "", pad2: "", pad3: "" },
    };
  }, [currentShiftName, shiftDataForReport]);

  const [formState, setFormState] = useState<FormState>(getInitialState());

  const signaturePadRef1 = useRef<any>(null);
  const signaturePadRef2 = useRef<any>(null);
  const signaturePadRef3 = useRef<any>(null);
  const pdfTemplateRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setFormState(getInitialState());
  }, [currentShiftName, shiftDataForReport, getInitialState]);

  const handleInputChange = (
    section: keyof FormState,
    name: string,
    value: string
  ) => {
    setFormState((prevState) => {
      if (section === "remarks") {
        return { ...prevState, remarks: value };
      }
      const newSectionData = { ...(prevState as any)[section], [name]: value };
      if (section === "headerData") {
        if (name === "cityAr") newSectionData.cityEn = value;
        if (name === "positionAr") newSectionData.positionEn = value;
      }
      return { ...prevState, [section]: newSectionData };
    });
  };

  const handleChecklistChange = (
    item: string,
    field: "status" | "details" | "actionTaken",
    value: string | boolean
  ) => {
    setFormState((prevState) => {
      const newItemState = { ...prevState.checklist[item] };
      if (field === "status") {
        newItemState.status =
          newItemState.status === value ? null : (value as string);
      } else {
        (newItemState as any)[field] = value;
      }
      return {
        ...prevState,
        checklist: {
          ...prevState.checklist,
          [item]: newItemState,
        },
      };
    });
  };

  const handleSelectedReviewersChange = (
    newReviewers: ReviewerDefinition[]
  ) => {
    setFormState((prevState) => ({
      ...prevState,
      selectedReviewers: newReviewers,
      headerData: {
        ...prevState.headerData,
        reviewerNameAr: newReviewers.map((r) => r.arabicName).join(" ـــ "),
        reviewerNameEn: newReviewers.map((r) => r.englishName).join(" ـــ "),
      },
    }));
  };

  const handleSignatureChange = (padIndex: number, dataUrl: string) => {
    setFormState((prevState) => ({
      ...prevState,
      signatures: {
        ...prevState.signatures,
        [`pad${padIndex}`]: dataUrl,
      },
    }));
  };

  const generatePdf = async () => {
    const form = pdfTemplateRef.current;
    if (!form) return;

    const loadingToastId = toast.info("جاري إنشاء ملف PDF، يرجى الانتظار...", {
      autoClose: false,
      closeButton: false,
      draggable: false,
      closeOnClick: false,
    });

    const sigPadsInteractive = [
      signaturePadRef1.current,
      signaturePadRef2.current,
      signaturePadRef3.current,
    ];
    const signatureImagePromises = sigPadsInteractive.map((pad) => {
      if (pad && !pad.isEmpty()) {
        return new Promise<HTMLImageElement | null>((resolve) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = () => resolve(null);
          img.src = pad.toDataURL("image/png", 1.0); // Increased quality for signatures
        });
      }
      return Promise.resolve(null);
    });

    const originalStyle = {
      position: form.style.position,
      left: form.style.left,
      top: form.style.top,
      zIndex: form.style.zIndex,
      display: form.style.display, // Save original display
    };

    try {
      const loadedImages = await Promise.all(signatureImagePromises);
      loadedImages.forEach((img, i) => {
        const pdfCanvas = form.querySelector(
          `.signature-canvas-${i + 1}`
        ) as HTMLCanvasElement;
        const ctx = pdfCanvas?.getContext("2d");
        if (ctx && pdfCanvas) {
          pdfCanvas.width = 600; // Increased signature canvas width
          pdfCanvas.height = 300; // Increased signature canvas height
          ctx.clearRect(0, 0, pdfCanvas.width, pdfCanvas.height);
          if (img) drawScaledImage(ctx, img, pdfCanvas);
        }
      });

      // Pre-capture DOM manipulation
      form.style.position = "absolute"; // Use absolute to keep it in flow but off-screen
      form.style.left = "-9999px";
      form.style.top = "0"; // Ensure it's at the top
      form.style.zIndex = "-1";
      form.style.display = "block"; // Ensure it's displayed for html2canvas

      await new Promise((resolve) => setTimeout(resolve, 50)); // Brief delay for DOM to render

      const canvas = await html2canvas(form, {
        scale: 3, // Increased scale for sharper output
        useCORS: true,
        scrollX: -window.scrollX, // Account for page scroll
        scrollY: -window.scrollY, // Account for page scroll
        windowWidth: form.scrollWidth,
        windowHeight: form.scrollHeight,
      });

      const pdf = new jsPDF({ orientation: "p", unit: "mm", format: "a4" });
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      const canvasAspectRatio = canvas.width / canvas.height;
      const margin = 10; // Increased margin
      const contentWidth = pdfWidth - margin * 2;
      const contentHeight = pdfHeight - margin * 2;

      let imgWidth = contentWidth;
      let imgHeight = imgWidth / canvasAspectRatio;

      if (imgHeight > contentHeight) {
        imgHeight = contentHeight;
        imgWidth = imgHeight * canvasAspectRatio;
      }

      const xOffset = (pdfWidth - imgWidth) / 2;
      const yOffset = (pdfHeight - imgHeight) / 2;

      pdf.addImage(
        canvas.toDataURL("image/jpeg", 0.95),
        "JPEG",
        xOffset,
        yOffset,
        imgWidth,
        imgHeight
      ); // Increased JPEG quality
      pdf.save(
        `daily-report-${formState.headerData.date.replace(/[/ ]/g, "-")}.pdf`
      );

      toast.dismiss(loadingToastId);
      toast.success("تم إنشاء ملف PDF بنجاح! 🎉");
    } catch (error) {
      console.error("PDF Generation Error:", error);
      toast.dismiss(loadingToastId);
      toast.error(
        "فشل إنشاء ملف PDF. يرجى المحاولة مرة أخرى. إذا استمرت المشكلة، اتصل بالدعم."
      );
    } finally {
      // Restore original styles
      form.style.position = originalStyle.position;
      form.style.left = originalStyle.left;
      form.style.top = originalStyle.top;
      form.style.zIndex = originalStyle.zIndex;
      form.style.display = originalStyle.display;
    }
  };

  const commonProps = {
    state: formState,
    generatePdf,
    handleInputChange,
    handleChecklistChange,
    handleSelectedReviewersChange,
    handleSignatureChange,
    allReviewers,
    onShowAddReviewerModal,
    signaturePadRef1,
    signaturePadRef2,
    signaturePadRef3,
    theme,
    onNavigate,
  };

  return (
    <>
      <DailyReportStyles />
      <InteractiveForm {...commonProps} />
      <PdfTemplate ref={pdfTemplateRef} state={formState} />
    </>
  );
}

export default DailyReport;
