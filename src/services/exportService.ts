import type {
  CountryDefinition,
  HistoryDay,
  ShiftKey,
  Shifts,
  ExcelCell,
  ShiftDataForExport,
  CountryDataForExport,
  ShiftForPDF,
} from "../types/types.ts";
import { CONFIG } from "../constants.ts";

const loadExcelJS = () => import("exceljs");
const loadPdfLibs = async () => {
  const [jspdfMod, autoTableMod] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);
  const jsPDF = (jspdfMod as any).jsPDF;
  const autoTable = (autoTableMod as any).default ?? autoTableMod;
  return { jsPDF, autoTable: autoTable as any };
};

// --- Constants for PDF Styling ---
const PDF_COLORS = {
  PRIMARY: "#1da1f2",
  SECONDARY: "#14171a",
  LIGHT_GREY: "#f5f8fa",
  GREY: "#e1e8ed",
  WHITE: "#ffffff",
};

// --- Helper Functions ---

const getEnglishCountryName = (
  arabicName: string,
  allCountries: CountryDefinition[]
): string => {
  const country = allCountries.find((c) => c.arabicName === arabicName);
  return country ? country.englishName : arabicName;
};

const getEnglishShiftName = (shiftKey: ShiftKey): string => {
  return CONFIG.SHIFT_NAMES_EN[shiftKey] || shiftKey;
};

export const getFormattedDateAr = (
  dateString: string,
  format: "gregorian" | "hijri" = "gregorian"
) => {
  const options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "long",
    day: "numeric",
  };
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;

    if (format === "hijri") {
      return new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura-nu-latn", options).format(date);
    }
    return date.toLocaleDateString("ar-EG-u-nu-latn", options);
  } catch (_e) {
    return dateString;
  }
};

const getEnglishFormattedDate = (dateString: string): string => {
  const options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "long",
    day: "numeric",
  };
  try {
    let date = new Date(dateString);
    if (isNaN(date.getTime())) {
      date = new Date();
    }
    return date.toLocaleDateString("en-US", options);
  } catch (_e) {
    return new Date().toLocaleDateString("en-US", options);
  }
};

const getExcelFormattedDate = (dateString: string): string => {
  const date = new Date(dateString);
  const today = new Date();
  const d = isNaN(date.getTime())
    ? String(today.getDate()).padStart(2, "0")
    : String(date.getDate()).padStart(2, "0");
  const m = isNaN(date.getTime())
    ? today.toLocaleString("en-US", { month: "short" })
    : date.toLocaleString("en-US", { month: "short" });
  const y = isNaN(date.getTime())
    ? String(today.getFullYear()).slice(-2)
    : String(date.getFullYear()).slice(-2);
  return `${d}-${m}-${y}`;
};

// --- Data Preparation Functions (Unchanged) ---

const prepareFullDayLiveReportData = (
  shifts: Shifts,
  allCountries: CountryDefinition[]
) => {
  const report = {
    reportDateEn: getEnglishFormattedDate(
      new Date().toISOString().slice(0, 10)
    ),
    overallTotal: {
      visitors: 0,
      concierges: 0,
      ratings: 0,
      maps: 0,
      mod: 0,
      countriesAggregated: {} as Record<string, number>,
      countriesList: [] as { name: string; visitors: number }[],
    },
    shiftsDetailed: [] as ShiftForPDF[],
  };

  CONFIG.SHIFT_ORDER.forEach((shiftKey) => {
    const liveShiftData = shifts[shiftKey];
    if (liveShiftData) {
      const shiftTotalVisitors = (liveShiftData.countries || []).reduce(
        (sum, c) => sum + c.visitors,
        0
      );

      report.shiftsDetailed.push({
        nameEn: getEnglishShiftName(shiftKey),
        totalVisitors: shiftTotalVisitors,
        concierges: liveShiftData.concierges || 0,
        ratings: liveShiftData.ratings || 0,
        maps: liveShiftData.maps || 0,
        mod: liveShiftData.mod || 0,
        countries: (liveShiftData.countries || [])
          .map((c) => ({
            name: getEnglishCountryName(c.name, allCountries),
            visitors: c.visitors,
          }))
          .sort((a, b) => b.visitors - a.visitors),
      });

      report.overallTotal.visitors += shiftTotalVisitors;
      report.overallTotal.concierges += liveShiftData.concierges || 0;
      report.overallTotal.ratings += liveShiftData.ratings || 0;
      report.overallTotal.maps += liveShiftData.maps || 0;
      report.overallTotal.mod += liveShiftData.mod || 0;

      (liveShiftData.countries || []).forEach((country) => {
        const enCountryName = getEnglishCountryName(country.name, allCountries);
        report.overallTotal.countriesAggregated[enCountryName] =
          (report.overallTotal.countriesAggregated[enCountryName] || 0) +
          (country.visitors || 0);
      });
    }
  });

  report.overallTotal.countriesList = Object.entries(
    report.overallTotal.countriesAggregated
  )
    .map(([name, visitors]) => ({ name, visitors }))
    .sort((a, b) => b.visitors - a.visitors);

  return report;
};

const prepareHistoricalShiftDataForExport = (
  historyDay: HistoryDay,
  shiftKey: ShiftKey,
  allCountries: CountryDefinition[]
) => {
  const shiftData = historyDay.shifts[shiftKey];
  if (!shiftData) return null;
  return {
    shiftNameEn: getEnglishShiftName(shiftKey),
    concierges: shiftData.concierges || 0,
    ratings: shiftData.ratings || 0,
    maps: shiftData.maps || 0,
    mod: shiftData.mod || 0,
    countries: (shiftData.countries || [])
      .map((country) => ({
        name: getEnglishCountryName(country.name, allCountries),
        visitors: country.visitors || 0,
      }))
      .sort((a, b) => b.visitors - a.visitors),
    totalVisitors: shiftData.totalVisitors || 0,
  };
};

const prepareHistoricalDayDataForExport = (
  dateKey: string,
  historyDay: HistoryDay,
  allCountries: CountryDefinition[]
) => {
  if (!historyDay || !historyDay.total) return null;

  const englishShifts: { [key in ShiftKey]?: ShiftDataForExport } = {};
  CONFIG.SHIFT_ORDER.forEach((sKey) => {
    if (historyDay.shifts[sKey]) {
      const shiftData = prepareHistoricalShiftDataForExport(
        historyDay,
        sKey,
        allCountries
      );
      if (shiftData) {
        englishShifts[sKey] = shiftData;
      }
    }
  });

  return {
    dateEn: getEnglishFormattedDate(dateKey),
    total: {
      ...historyDay.total,
      countries: (historyDay.total.countries || [])
        .map((country) => ({
          name: getEnglishCountryName(country.name, allCountries),
          visitors: country.visitors || 0,
        }))
        .sort((a, b) => b.visitors - a.visitors),
    },
    shifts: englishShifts,
  };
};

// --- XLSX Export ---
export const exportFullDayLiveToXLSX = async (
  shifts: Shifts,
  allCountries: CountryDefinition[]
) => {
  const data = prepareFullDayLiveReportData(shifts, allCountries);
  const xlsxReportDate = getExcelFormattedDate(
    new Date().toISOString().slice(0, 10)
  );

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const ExcelJS = await loadExcelJS();
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Marsad Live Report");

  // --- Define Styles ---
  const headerStyle = {
    font: { name: "Arial", size: 11, bold: true, color: { argb: "FFFFFFFF" } },
    fill: {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF0070C0" },
    } as const,
    alignment: { horizontal: "center" as const, vertical: "middle" as const },
    border: {
      top: { style: "thin" as const },
      left: { style: "thin" as const },
      bottom: { style: "thin" as const },
      right: { style: "thin" as const },
    },
  };
  const cellStyle = {
    border: {
      top: { style: "thin" as const, color: { argb: "FFD3D3D3" } },
      left: { style: "thin" as const, color: { argb: "FFD3D3D3" } },
      bottom: { style: "thin" as const, color: { argb: "FFD3D3D3" } },
      right: { style: "thin" as const, color: { argb: "FFD3D3D3" } },
    },
    alignment: {
      vertical: "middle" as const,
      horizontal: "left" as const,
      indent: 1,
    },
  };
  const centerCellStyle = {
    ...cellStyle,
    alignment: {
      ...cellStyle.alignment,
      horizontal: "center" as const,
      indent: 0,
    },
  };
  const totalRowStyle = {
    font: { bold: true, size: 11 },
    fill: {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFF2F2F2" },
    } as const,
    border: {
      top: { style: "medium" as const },
      left: { style: "thin" as const },
      bottom: { style: "medium" as const },
      right: { style: "thin" as const },
    },
    alignment: {
      vertical: "middle" as const,
      horizontal: "left" as const,
      indent: 1,
    },
  };
  const centerTotalRowStyle = {
    ...totalRowStyle,
    alignment: {
      ...totalRowStyle.alignment,
      horizontal: "center" as const,
      indent: 0,
    },
  };

  // --- Add Content and Apply Styles ---

  // Title & Date
  const titleRow = worksheet.addRow(["Marsad - Full Day Live Report"]);
  worksheet.mergeCells("A1:F1");
  titleRow.getCell(1).style = {
    font: { name: "Arial", size: 18, bold: true },
    alignment: { horizontal: "left", vertical: "middle" },
  };
  titleRow.height = 30;

  const dateRow = worksheet.addRow([`Report Date: ${xlsxReportDate}`]);
  worksheet.mergeCells("A2:B2");
  dateRow.getCell(1).font = { bold: true };
  worksheet.addRow([]);

  // Visitor Totals by Country
  const countrySectionTitle = worksheet.addRow(["Visitor Totals by Country"]);
  countrySectionTitle.getCell(1).style = {
    font: { name: "Arial", size: 14, bold: true },
  };
  const countryHeader = worksheet.addRow(["Country", "Total Visitors"]);
  countryHeader.eachCell((cell: ExcelCell) => (cell.style = headerStyle));

  data.overallTotal.countriesList.forEach((c) => {
    const row = worksheet.addRow([c.name, c.visitors]);
    row.getCell(1).style = cellStyle;
    row.getCell(2).style = centerCellStyle;
  });
  worksheet.addRow([]);

  // Details by Shift
  const shiftSectionTitle = worksheet.addRow(["Details by Shift"]);
  shiftSectionTitle.getCell(1).style = {
    font: { name: "Arial", size: 14, bold: true },
  };
  const shiftHeader = worksheet.addRow([
    "Shift Name",
    "Visitors",
    "Concierge",
    "Ratings",
    "Maps",
    "Mod",
  ]);
  shiftHeader.eachCell((cell: ExcelCell) => (cell.style = headerStyle));

  data.shiftsDetailed.forEach((s) => {
    const row = worksheet.addRow([
      s.nameEn,
      s.totalVisitors,
      s.concierges,
      s.ratings,
      s.maps,
      s.mod,
    ]);
    row.getCell(1).style = cellStyle;
    for (let i = 2; i <= 6; i++) {
      row.getCell(i).style = centerCellStyle;
    }
  });

  const totalRow = worksheet.addRow([
    "Total",
    data.overallTotal.visitors,
    data.overallTotal.concierges,
    data.overallTotal.ratings,
    data.overallTotal.maps,
    data.overallTotal.mod,
  ]);
  totalRow.getCell(1).style = totalRowStyle;
  for (let i = 2; i <= 6; i++) {
    totalRow.getCell(i).style = centerTotalRowStyle;
  }

  // --- Finalize and Download ---
  worksheet.columns = [
    { width: 35 },
    { width: 15 },
    { width: 12 },
    { width: 12 },
    { width: 12 },
    { width: 12 },
  ];

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `Marsad_FullDayLive_${new Date()
    .toLocaleDateString("en-CA")
    .replace(/-/g, "")}.xlsx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// --- PDF Export ---

// --- PDF Helper Functions ---
const setupDoc = (jsPDF: any, autoTable: any) => {
  const doc = new jsPDF({ orientation: "p", unit: "mm", format: "a4" });
  // Properly bind autoTable to work with this document instance
  (doc as any).autoTable = (options: any) => autoTable(doc, options);
  return doc;
};

const drawHeader = (doc: any, title: string, reportDate: string) => {
  const pageWidth = doc.internal.pageSize.getWidth();
  doc.setFontSize(18);
  doc.setTextColor(PDF_COLORS.PRIMARY);
  doc.text("Marsad Report", 20, 18);
  doc.setFontSize(12);
  doc.setTextColor(PDF_COLORS.SECONDARY);
  doc.text(title, pageWidth - 20, 15, { align: "right" });
  doc.text(reportDate, pageWidth - 20, 22, { align: "right" });
  doc.setDrawColor(PDF_COLORS.GREY);
  doc.line(20, 28, pageWidth - 20, 28);
};

const addFooters = (doc: any) => {
  const pageCount = (doc as any).internal.getNumberOfPages();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(10);
    doc.setTextColor(PDF_COLORS.SECONDARY);
    const footerText = `Page ${i} of ${pageCount}`;
    doc.line(20, pageHeight - 18, pageWidth - 20, pageHeight - 18);
    doc.text(footerText, pageWidth / 2, pageHeight - 12, { align: "center" });
  }
};

const getStyledTableConfig = () => ({
  theme: "grid",
  styles: { cellPadding: 2.5, fontSize: 10 },
  headStyles: {
    fillColor: PDF_COLORS.PRIMARY,
    textColor: PDF_COLORS.WHITE,
    fontStyle: "bold",
    fontSize: 11,
    halign: "center",
  },
  alternateRowStyles: { fillColor: PDF_COLORS.LIGHT_GREY },
  margin: { left: 20, right: 20, top: 35 },
});

// --- PDF Generation Functions ---

export const exportFullDayLiveToPDF = async (
  shifts: Shifts,
  allCountries: CountryDefinition[]
) => {
  try {
    console.log("Starting PDF export...");
    const data = prepareFullDayLiveReportData(shifts, allCountries);
    console.log("Data prepared:", data);

    const { jsPDF, autoTable } = await loadPdfLibs();
    const doc = setupDoc(jsPDF, autoTable);
    console.log("PDF document created:", doc);
    console.log("autoTable available:", !!doc.autoTable);

    const reportTitle = "Full Day Live Report";
    const reportDateStr = `Date: ${data.reportDateEn}`;

    const didDrawPageHook = (_hookData: Record<string, unknown>) => {
      drawHeader(doc, reportTitle, reportDateStr);
    };

    // --- Page 1: Summary ---
    drawHeader(doc, reportTitle, reportDateStr);
    let yOffset = 40;

    doc.setFontSize(14);
    doc.setTextColor(PDF_COLORS.SECONDARY);
    doc.text("Day Totals", 20, yOffset);
    yOffset += 5;
    doc.setFillColor(PDF_COLORS.LIGHT_GREY);
    doc.roundedRect(
      20,
      yOffset,
      doc.internal.pageSize.getWidth() - 40,
      18,
      3,
      3,
      "F"
    );
    doc.setFontSize(11);
    const statsText = `Total Visitors: ${data.overallTotal.visitors}  |  Concierge: ${data.overallTotal.concierges}  |  Ratings: ${data.overallTotal.ratings}  |  Maps: ${data.overallTotal.maps}  |  Mod: ${data.overallTotal.mod}`;
    doc.text(statsText, doc.internal.pageSize.getWidth() / 2, yOffset + 10, {
      align: "center",
    });
    yOffset += 28;

    doc.setFontSize(14);
    doc.text("Visitor Breakdown by Country (Day Total)", 20, yOffset);
    yOffset += 8;
    if (data.overallTotal.countriesList.length > 0) {
      console.log("Adding autoTable for countries...");
      doc.autoTable({
        ...getStyledTableConfig(),
        startY: yOffset,
        head: [["Country", "Total Visitors"]],
        body: data.overallTotal.countriesList.map((c: CountryDataForExport) => [
          c.name,
          c.visitors,
        ]),
        columnStyles: { 0: { halign: "left" }, 1: { halign: "center" } },
        didDrawPage: didDrawPageHook,
      });
      console.log("AutoTable added successfully");
    } else {
      doc.text("No country data for the day.", 20, yOffset);
    }

    // --- Subsequent Pages: One for each shift ---
    data.shiftsDetailed.forEach((shift: ShiftForPDF) => {
      // Only generate a page for shifts that have data.
      if (
        shift.totalVisitors === 0 &&
        shift.concierges === 0 &&
        shift.ratings === 0 &&
        shift.maps === 0 &&
        shift.mod === 0
      ) {
        return;
      }

      doc.addPage();
      didDrawPageHook({}); // This calls drawHeader for the new page.
      yOffset = 40; // Reset yOffset for the new page.

      doc.setFontSize(14);
      doc.setTextColor(PDF_COLORS.PRIMARY);
      doc.text(shift.nameEn, 20, yOffset);
      yOffset += 7;

      doc.setFillColor(PDF_COLORS.LIGHT_GREY);
      doc.roundedRect(
        22,
        yOffset,
        doc.internal.pageSize.getWidth() - 44,
        14,
        3,
        3,
        "F"
      );
      doc.setFontSize(11);
      doc.setTextColor(PDF_COLORS.SECONDARY);
      const shiftStatsText = `Visitors: ${shift.totalVisitors} | Concierge: ${shift.concierges} | Ratings: ${shift.ratings} | Maps: ${shift.maps} | Mod: ${shift.mod}`;
      doc.text(
        shiftStatsText,
        doc.internal.pageSize.getWidth() / 2,
        yOffset + 8,
        { align: "center" }
      );
      yOffset += 24;

      if (shift.countries.length > 0) {
        console.log("Adding autoTable for shift countries...");
        doc.autoTable({
          ...getStyledTableConfig(),
          startY: yOffset,
          head: [["Country", "Visitors"]],
          body: shift.countries.map((c: CountryDataForExport) => [
            c.name,
            c.visitors,
          ]),
          columnStyles: { 0: { halign: "left" }, 1: { halign: "center" } },
          margin: { ...getStyledTableConfig().margin, left: 22, right: 22 },
          didDrawPage: didDrawPageHook,
        });
      } else {
        doc.text("No country data for this shift.", 22, yOffset);
      }
    });

    addFooters(doc);
    console.log("Adding footers and saving...");
    doc.save(
      `Marsad_FullDayLive_${new Date()
        .toLocaleDateString("en-CA")
        .replace(/-/g, "")}.pdf`
    );
    console.log("PDF export completed successfully!");
  } catch (error) {
    console.error("PDF export failed:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    alert("PDF export failed: " + errorMessage);
  }
};

export const exportHistoricalShiftToPDF = async (
  dateKey: string,
  shiftKey: ShiftKey,
  historyDay: HistoryDay,
  allCountries: CountryDefinition[]
) => {
  const data = prepareHistoricalShiftDataForExport(
    historyDay,
    shiftKey,
    allCountries
  );
  if (!data) return;

  const { jsPDF, autoTable } = await loadPdfLibs();
  const doc = setupDoc(jsPDF, autoTable);
  const reportTitle = data.shiftNameEn;
  const reportDateStr = `Date: ${getEnglishFormattedDate(dateKey)}`;
  let yOffset = 40;

  const didDrawPageHook = (_hookData: Record<string, unknown>) => {
    drawHeader(doc, reportTitle, reportDateStr);
  };

  drawHeader(doc, reportTitle, reportDateStr);

  doc.setFontSize(14);
  doc.setTextColor(PDF_COLORS.SECONDARY);
  doc.text("Shift Statistics", 20, yOffset);
  yOffset += 5;
  doc.setFillColor(PDF_COLORS.LIGHT_GREY);
  doc.roundedRect(
    20,
    yOffset,
    doc.internal.pageSize.getWidth() - 40,
    18,
    3,
    3,
    "F"
  );
  doc.setFontSize(11);
  const statsText = `Concierge: ${data.concierges}  |  Ratings: ${data.ratings}  |  Maps: ${data.maps}  |  Mod: ${data.mod}`;
  doc.text(statsText, doc.internal.pageSize.getWidth() / 2, yOffset + 10, {
    align: "center",
  });
  yOffset += 28;

  doc.setFontSize(14);
  doc.text("Visitor Breakdown by Country", 20, yOffset);
  yOffset += 8;

  const tableRows = data.countries.map((c) => [c.name, c.visitors]);
  if (tableRows.length > 0) {
    tableRows.push([
      {
        content: `Total Visitors`,
        styles: { fontStyle: "bold", halign: "left" },
      },
      {
        content: data.totalVisitors,
        styles: { fontStyle: "bold", halign: "center" },
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ] as any);
  }

  doc.autoTable({
    ...getStyledTableConfig(),
    startY: yOffset,
    head: [["Country", "Number of Visitors"]],
    body: tableRows,
    columnStyles: { 0: { halign: "left" }, 1: { halign: "center" } },
    didDrawPage: didDrawPageHook,
  });

  addFooters(doc);
  doc.save(
    `Marsad_Hist_${data.shiftNameEn.replace(/\s+/g, "_")}_${dateKey.replace(
      /-/g,
      ""
    )}.pdf`
  );
};

export const exportHistoricalDayToPDF = async (
  dateKey: string,
  historyDay: HistoryDay,
  allCountries: CountryDefinition[]
) => {
  const dayReportData = prepareHistoricalDayDataForExport(
    dateKey,
    historyDay,
    allCountries
  );
  if (!dayReportData) return;

  const { jsPDF, autoTable } = await loadPdfLibs();
  const doc = setupDoc(jsPDF, autoTable);
  const total = dayReportData.total;
  const reportTitle = "Historical Day Summary";
  const reportDateStr = `Date: ${dayReportData.dateEn}`;

  const didDrawPageHook = (_hookData: Record<string, unknown>) => {
    drawHeader(doc, reportTitle, reportDateStr);
  };

  // --- Page 1: Summary ---
  drawHeader(doc, reportTitle, reportDateStr);
  let yOffset = 40;

  doc.setFontSize(14);
  doc.setTextColor(PDF_COLORS.SECONDARY);
  doc.text("Day Totals", 20, yOffset);
  yOffset += 5;
  doc.setFillColor(PDF_COLORS.LIGHT_GREY);
  doc.roundedRect(
    20,
    yOffset,
    doc.internal.pageSize.getWidth() - 40,
    18,
    3,
    3,
    "F"
  );
  doc.setFontSize(11);
  const statsText = `Total Visitors: ${total.visitors} | Concierge: ${total.concierges} | Ratings: ${total.ratings} | Maps: ${total.maps} | Mod: ${total.mod}`;
  doc.text(statsText, doc.internal.pageSize.getWidth() / 2, yOffset + 10, {
    align: "center",
  });
  yOffset += 28;

  doc.setFontSize(14);
  doc.text("Visitor Breakdown by Country (Day Total)", 20, yOffset);
  yOffset += 8;
  if (total.countries.length > 0) {
    doc.autoTable({
      ...getStyledTableConfig(),
      startY: yOffset,
      head: [["Country", "Total Visitors"]],
      body: total.countries.map((c: CountryDataForExport) => [
        c.name,
        c.visitors,
      ]),
      columnStyles: { 0: { halign: "left" }, 1: { halign: "center" } },
      didDrawPage: didDrawPageHook,
    });
  }

  // --- Subsequent Pages: One for each shift ---
  CONFIG.SHIFT_ORDER.forEach((shiftKey) => {
    const shiftDataEn = dayReportData.shifts[shiftKey];
    // Only generate a page for shifts that have data.
    if (
      shiftDataEn &&
      (shiftDataEn.totalVisitors > 0 ||
        shiftDataEn.concierges > 0 ||
        shiftDataEn.ratings > 0 ||
        shiftDataEn.maps > 0 ||
        shiftDataEn.mod > 0)
    ) {
      doc.addPage();
      didDrawPageHook({ pageNumber: (doc as any).internal.getNumberOfPages() });
      let yOffsetShiftPage = 40; // Reset yOffset for the new page.

      doc.setFontSize(16);
      doc.setTextColor(PDF_COLORS.PRIMARY);
      doc.text(shiftDataEn.shiftNameEn, 20, yOffsetShiftPage);
      yOffsetShiftPage += 10;

      doc.setFillColor(PDF_COLORS.LIGHT_GREY);
      doc.roundedRect(
        22,
        yOffsetShiftPage,
        doc.internal.pageSize.getWidth() - 44,
        14,
        3,
        3,
        "F"
      );
      doc.setFontSize(11);
      doc.setTextColor(PDF_COLORS.SECONDARY);
      const shiftStatsText = `Visitors: ${shiftDataEn.totalVisitors} | Concierge: ${shiftDataEn.concierges} | Ratings: ${shiftDataEn.ratings} | Maps: ${shiftDataEn.maps} | Mod: ${shiftDataEn.mod}`;
      doc.text(
        shiftStatsText,
        doc.internal.pageSize.getWidth() / 2,
        yOffsetShiftPage + 8,
        { align: "center" }
      );
      yOffsetShiftPage += 24;

      if (shiftDataEn.countries.length > 0) {
        doc.autoTable({
          ...getStyledTableConfig(),
          startY: yOffsetShiftPage,
          head: [["Country", "Visitors"]],
          body: shiftDataEn.countries.map((c: CountryDataForExport) => [
            c.name,
            c.visitors,
          ]),
          columnStyles: { 0: { halign: "left" }, 1: { halign: "center" } },
          margin: { ...getStyledTableConfig().margin, left: 22, right: 22 },
          didDrawPage: didDrawPageHook,
        });
      } else {
        doc.text("No country data for this shift.", 22, yOffsetShiftPage);
      }
    }
  });

  addFooters(doc);
  doc.save(`Marsad_Hist_Day_Summary_${dateKey.replace(/-/g, "")}.pdf`);
};
