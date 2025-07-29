import React, {
  useState,
  useEffect,
  useRef,
  forwardRef,
  useCallback,
  type ForwardRefRenderFunction,
} from "react";
import { toast } from "react-toastify";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import DailyReportStyles from "./DailyReportStyles";
import SignaturePadAdvanced from "./SignaturePadAdvanced";
import type {
  ShiftData,
  ReviewerDefinition,
  Theme,
  ShiftKey,
  SignaturePadAdvancedRef,
} from "../types/types";
import { FiArrowRight, FiChevronsLeft, FiChevronsRight } from "react-icons/fi";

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
  currentShiftKey: ShiftKey;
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

const shiftTimeRangesEn: { [key in ShiftKey]: string } = {
  night: "12:00 AM - 07:59 AM",
  morning: "08:00 AM - 03:59 PM",
  evening: "04:00 PM - 11:59 PM",
};

// --- Helper Functions ---

const drawScaledImage = (
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  canvas: HTMLCanvasElement
) => {
  const canvasAspectRatio = canvas.width / canvas.height;
  const imgAspectRatio = img.width / img.height;
  let renderWidth: number, renderHeight: number;

  const margin = 0.95;

  if (imgAspectRatio > canvasAspectRatio) {
    renderWidth = canvas.width * margin;
    renderHeight = renderWidth / imgAspectRatio;
  } else {
    renderHeight = canvas.height * margin;
    renderWidth = renderHeight * imgAspectRatio;
  }

  const xStart = (canvas.width - renderWidth) / 2;
  const yStart = (canvas.height - renderHeight) / 2;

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
  type = "text",
  children,
}: {
  label: string;
  name?: string;
  value?: string;
  onChange?: (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => void;
  type?: string;
  children?: React.ReactNode;
}) => (
  <div className="input-group">
    <label htmlFor={name}>{label}</label>
    {children || (
      <input
        type={type}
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
  data: { status: string | null; actionTaken: boolean; details: string };
  onChange: (
    item: string,
    field: "status" | "details" | "actionTaken",
    value: string | boolean
  ) => void;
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

interface InteractiveFormProps {
  state: FormState;
  generatePdf: () => Promise<void>;
  handleInputChange: (
    section: keyof FormState,
    name: string,
    value: string
  ) => void;
  handleChecklistChange: (
    item: string,
    field: "status" | "details" | "actionTaken",
    value: string | boolean
  ) => void;
  handleSelectedReviewersChange: (reviewers: ReviewerDefinition[]) => void;
  handleSignatureChange: (padIndex: number, dataUrl: string) => void;
  onNavigate: (page: "dashboard" | "reports") => void;
  allReviewers: ReviewerDefinition[];
  onShowAddReviewerModal: (searchedName?: string) => void;
  signaturePadRef1: React.RefObject<SignaturePadAdvancedRef | null>;
  signaturePadRef2: React.RefObject<SignaturePadAdvancedRef | null>;
  signaturePadRef3: React.RefObject<SignaturePadAdvancedRef | null>;
}

const InteractiveForm: React.FC<InteractiveFormProps> = (props) => {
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
  const [currentStep, setCurrentStep] = useState(0);

  const WIZARD_STEPS = [
    { id: "basics", label: "المعلومات الأساسية" },
    { id: "checklist", label: "قائمة الفحص اليومي" },
    { id: "stats", label: "الإحصائيات الرقمية" },
    { id: "final", label: "الملاحظات والتواقيع" },
  ];

  const handleNext = () =>
    setCurrentStep((prev) => Math.min(prev + 1, WIZARD_STEPS.length - 1));
  const handlePrev = () => setCurrentStep((prev) => Math.max(prev - 1, 0));
  const isLastStep = currentStep === WIZARD_STEPS.length - 1;

  return (
    <div className="interactive-form" dir="rtl">
      <header className="app-header">
        <h1 className="hidden md:block">التقرير اليومي</h1>
        <h2 className="md:hidden text-2xl font-bold text-center text-primary mb-4">
          {WIZARD_STEPS[currentStep].label}
        </h2>
      </header>

      <div className="tabs-container">
        {WIZARD_STEPS.map((step, index) => (
          <button
            key={step.id}
            onClick={() => setCurrentStep(index)}
            className={`tab-button ${currentStep === index ? "active" : ""}`}
          >
            {step.label}
          </button>
        ))}
      </div>

      <div className="tab-content-wrapper">
        {currentStep === 0 && (
          <FormSection title="تفاصيل التقرير">
            <div className="grid-2-col">
              <InputGroup
                label="التاريخ"
                name="date"
                value={state.headerData.date}
                onChange={(e) =>
                  handleInputChange("headerData", e.target.name, e.target.value)
                }
              />
              <InputGroup
                label="وقت المناوبة"
                name="shiftTime"
                value={state.headerData.shiftTime}
                onChange={(e) =>
                  handleInputChange("headerData", e.target.name, e.target.value)
                }
              />
            </div>
            <InputGroup
              label="المدينة/الموقع"
              name="cityAr"
              value={state.headerData.cityAr}
              onChange={(e) =>
                handleInputChange("headerData", e.target.name, e.target.value)
              }
            />
            <InputGroup
              label="الصالة"
              name="terminal"
              value={state.headerData.terminal}
              onChange={(e) =>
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
              onChange={(e) =>
                handleInputChange("headerData", e.target.name, e.target.value)
              }
            />
          </FormSection>
        )}

        {currentStep === 1 && (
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

        {currentStep === 2 && (
          <FormSection title="الإحصائيات اليومية">
            <div className="grid-2-col">
              <InputGroup
                label="خرائط مع شرح"
                name="mapsWithExplain"
                type="number"
                value={state.numericalData.mapsWithExplain}
                onChange={(e) =>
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
                type="number"
                value={state.numericalData.mapsWithoutExplanation}
                onChange={(e) =>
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
                type="number"
                value={state.numericalData.visitorsCount}
                onChange={(e) =>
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
                type="number"
                value={state.numericalData.mapsDistribution}
                onChange={(e) =>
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
                type="number"
                value={state.numericalData.packages}
                onChange={(e) =>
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
                type="number"
                value={state.numericalData.crm}
                onChange={(e) =>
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
                type="number"
                value={state.numericalData.mod}
                onChange={(e) =>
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

        {currentStep === 3 && (
          <FormSection title="الملاحظات والتواقيع">
            <InputGroup label="ملاحظات" name="remarks">
              <textarea
                name="remarks"
                value={state.remarks}
                onChange={(e) =>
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
          <FiArrowRight strokeWidth={2} />
          <span className="hidden sm:inline">العودة للوحة التحكم</span>
        </button>

        <div className="flex items-center gap-4">
          {currentStep > 0 && (
            <button className="btn-secondary-report" onClick={handlePrev}>
              <FiChevronsRight strokeWidth={2} />
              <span>السابق</span>
            </button>
          )}

          {isLastStep ? (
            <button className="btn-generate-pdf" onClick={generatePdf}>
              حفظ الملف
            </button>
          ) : (
            <button className="btn-generate-pdf" onClick={handleNext}>
              <span>التالي</span>
              <FiChevronsLeft strokeWidth={2} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const PdfTemplateComponent: ForwardRefRenderFunction<
  HTMLDivElement,
  { state: FormState }
> = ({ state }, ref) => (
  <div
    className="pdf-template-container"
    ref={ref}
    dir="ltr"
    style={{
      width: "210mm",
      minHeight: "297mm",
      boxSizing: "border-box",
      backgroundColor: "#fff",
      color: "#000",
      fontFamily: "Arial, sans-serif",
      fontSize: "10pt",
      display: "none",
    }}
  >
    <div id="report-form">
      <table
        className="header-table"
        style={{
          width: "100%",
          borderCollapse: "collapse",
          marginBottom: "10mm",
          textAlign: "left",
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
              Date:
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
              Shift Time:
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
              City/Location:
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
              Terminal:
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
              Reviewer Name:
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
              Position:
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
          textAlign: "left",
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
              Item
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
              Status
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
              Details / Remarks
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
              Working or Available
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
              Neither Working or available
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
              Needs Repair or Refill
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
              N/A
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
              Action Taken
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
                  textAlign: "left",
                }}
              >
                {item}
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
                  textAlign: "left",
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
              Maps with explain
            </th>
            <th
              style={{
                border: "1px solid #ccc",
                padding: "3mm",
                textAlign: "center",
                backgroundColor: "#f2f2f2",
              }}
            >
              Maps without explanation
            </th>
          </tr>
          <tr>
            <td
              style={{
                border: "1px solid #ccc",
                padding: "2mm",
                fontSize: "16px",
                fontWeight: "bold",
              }}
            >
              {state.numericalData.mapsWithExplain}
            </td>
            <td
              style={{
                border: "1px solid #ccc",
                padding: "2mm",
                fontSize: "16px",
                fontWeight: "bold",
              }}
            >
              {state.numericalData.mapsWithoutExplanation}
            </td>
          </tr>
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
              Visitors
            </th>
            <th
              style={{
                border: "1px solid #ccc",
                padding: "3mm",
                textAlign: "center",
                backgroundColor: "#f2f2f2",
              }}
            >
              Maps Distributed
            </th>
            <th
              style={{
                border: "1px solid #ccc",
                padding: "3mm",
                textAlign: "center",
                backgroundColor: "#f2f2f2",
              }}
            >
              Packages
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
              Moment of the Day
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
        style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}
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
              Remarks:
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
              Signatures:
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
  currentShiftKey,
  currentShiftName,
  shiftDataForReport,
  allReviewers,
  onShowAddReviewerModal,
  onNavigate,
}: DailyReportProps) {
  const getInitialState = useCallback((): FormState => {
    const initialVisitors = (shiftDataForReport?.countries || []).reduce(
      (sum, c) => sum + c.visitors,
      0
    );
    return {
      headerData: {
        date: new Date().toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        }),
        cityAr: "Dammam",
        cityEn: "Dammam",
        reviewerNameAr: "",
        reviewerNameEn: "",
        positionAr: "Employees",
        positionEn: "Employees",
        shiftTime: shiftTimeRangesEn[currentShiftKey] || currentShiftName,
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
  }, [currentShiftKey, currentShiftName, shiftDataForReport]);

  const [formState, setFormState] = useState<FormState>(getInitialState());

  const signaturePadRef1 = useRef<SignaturePadAdvancedRef | null>(null);
  const signaturePadRef2 = useRef<SignaturePadAdvancedRef | null>(null);
  const signaturePadRef3 = useRef<SignaturePadAdvancedRef | null>(null);
  const pdfTemplateRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setFormState(getInitialState());
  }, [currentShiftKey, currentShiftName, shiftDataForReport, getInitialState]);

  const handleInputChange = (
    section: keyof FormState,
    name: string,
    value: string
  ) => {
    setFormState((prevState) => {
      if (section === "remarks") {
        return { ...prevState, remarks: value };
      }

      if (section === "headerData") {
        const newHeaderData = { ...prevState.headerData, [name]: value };
        if (name === "cityAr") newHeaderData.cityEn = value;
        if (name === "positionAr") newHeaderData.positionEn = value;
        return { ...prevState, headerData: newHeaderData };
      } else if (section === "numericalData") {
        const newNumericalData = { ...prevState.numericalData, [name]: value };
        return { ...prevState, numericalData: newNumericalData };
      }

      return prevState;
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
      } else if (field === "actionTaken") {
        newItemState.actionTaken = value as boolean;
      } else if (field === "details") {
        newItemState.details = value as string;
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

  // Helper function to prepare signature images for PDF
  const prepareSignatureImages = async (): Promise<HTMLImageElement[]> => {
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
          img.src = pad.toDataURL("image/png", 1.0);
        });
      }
      return Promise.resolve(null);
    });

    const loadedImages = await Promise.all(signatureImagePromises);
    return loadedImages.filter((img): img is HTMLImageElement => img !== null);
  };

  // Helper function to setup PDF form for capture
  const setupFormForCapture = (form: HTMLDivElement) => {
    const originalStyle = {
      position: form.style.position,
      left: form.style.left,
      top: form.style.top,
      zIndex: form.style.zIndex,
      display: form.style.display,
    };

    const originalBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    form.style.position = "absolute";
    form.style.left = "-9999px";
    form.style.top = "0";
    form.style.zIndex = "-1";
    form.style.display = "block";

    return { originalStyle, originalBodyOverflow };
  };

  // Helper function to restore original form styles
  const restoreFormStyles = (
    form: HTMLDivElement,
    originalStyle: Partial<CSSStyleDeclaration>,
    originalBodyOverflow: string
  ) => {
    Object.assign(form.style, originalStyle);
    document.body.style.overflow = originalBodyOverflow;
  };

  // Helper function to render signatures to PDF canvas elements
  const renderSignaturesToCanvas = (
    form: HTMLDivElement,
    loadedImages: HTMLImageElement[]
  ) => {
    loadedImages.forEach((img, i) => {
      const pdfCanvas = form.querySelector(
        `.signature-canvas-${i + 1}`
      ) as HTMLCanvasElement;
      const ctx = pdfCanvas?.getContext("2d");
      if (ctx && pdfCanvas) {
        pdfCanvas.width = 600;
        pdfCanvas.height = 300;
        ctx.clearRect(0, 0, pdfCanvas.width, pdfCanvas.height);
        drawScaledImage(ctx, img, pdfCanvas);
      }
    });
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

    let originalStyle: Partial<CSSStyleDeclaration> = {};
    let originalBodyOverflow: string = "";

    try {
      const loadedImages = await prepareSignatureImages();
      const setupResult = setupFormForCapture(form);
      originalStyle = setupResult.originalStyle;
      originalBodyOverflow = setupResult.originalBodyOverflow;

      renderSignaturesToCanvas(form, loadedImages);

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
      const margin = 0; // No margin for wider content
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
    } catch (_error) {
      toast.dismiss(loadingToastId);
      toast.error(
        "فشل إنشاء ملف PDF. يرجى المحاولة مرة أخرى. إذا استمرت المشكلة، اتصل بالدعم."
      );
    } finally {
      // Restore original styles if they were captured
      if (originalStyle && originalBodyOverflow !== undefined) {
        restoreFormStyles(form, originalStyle, originalBodyOverflow);
      }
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
