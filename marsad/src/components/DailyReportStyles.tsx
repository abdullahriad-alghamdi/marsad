const DailyReportStyles = () => (
  <style>{`
        :root {
            /* Map Marsad variables to the report's variables for style integration */
            --primary-color: var(--c-primary);
            --primary-hover: #0a58ca;
            --secondary-color: #6c757d;
            --secondary-hover: #5a6268;
            --success-color: var(--c-success);
            --danger-color: var(--c-danger);
            --bg-color: var(--c-bg);
            --card-bg: var(--c-card);
            --border-color: var(--c-border);
            --text-color: var(--c-text);
            --label-color: var(--c-text);
            --font-family: 'Tajawal', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
            --box-shadow: 0 4px 12px rgba(0,0,0,0.08);
            --border-radius: 12px;

            /* High-contrast status colors, matched to the image */
            --status-working-bg: #D5EAD7;
            --status-not-working-bg: #F4CDD0;
            --status-needs-repair-bg: #D1E6F9;
            --status-na-bg: #E9ECEF;
            --status-action-taken-bg: #FFE5B4;
            --status-text-color: #212529;
        }

        .dark {
            --primary-hover: #80bbfd;
            --secondary-color: #a0aec0;
            --secondary-hover: #718096;
            --label-color: var(--c-text);
            --box-shadow: 0 4px 12px rgba(0,0,0,0.25);
        }

        /* --- Base & Interactive Form Styles --- */
        .interactive-form {
            max-width: 900px;
            margin: 0 auto;
            padding: 2rem 1rem 120px 1rem;
            font-family: var(--font-family);
            display: flex;
            flex-direction: column;
            gap: 0;
        }
        .app-header { text-align: center; margin-bottom: 2rem; }
        .app-header h1 { margin: 0; font-size: 2.5rem; color: var(--text-color); font-weight: 800; }
        .app-header p { margin: 0; font-size: 1.2rem; color: var(--label-color); opacity: 0.8; }

        .interactive-form .form-section h2 {
            display: none;
        }

        .tab-content-wrapper .form-section {
            animation: fadeIn 0.4s ease;
        }

        .card {
            background-color: var(--card-bg);
            border-radius: var(--border-radius);
            padding: 2rem;
            box-shadow: var(--box-shadow);
            display: flex;
            flex-direction: column;
            gap: 2rem;
            border: 1px solid var(--border-color);
        }
        .grid-2-col { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; }
        .grid-responsive-5-col { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 1.5rem; }

        .input-group { display: flex; flex-direction: column; gap: 0.75rem; }
        .input-group label { font-weight: 600; font-size: 1.1rem; color: var(--label-color); }
        .input-group input[type="text"], .input-group input[type="number"], .input-group textarea {
            width: 100%; padding: 0.85rem 1rem; border: 1px solid var(--border-color); border-radius: 8px; font-size: 1rem;
            transition: border-color 0.2s, box-shadow 0.2s; box-sizing: border-box;
            background-color: var(--c-bg);
            color: var(--c-text);
        }
        .input-group input[type="text"]:focus, .input-group input[type="number"]:focus, .input-group textarea:focus {
            outline: none; border-color: var(--primary-color); box-shadow: 0 0 0 3px color-mix(in srgb, var(--primary-color) 25%, transparent);
        }
        .input-group textarea { resize: vertical; min-height: 80px; }

        /* Tab Navigation Styles */
        .tabs-container {
            display: flex;
            position: sticky;
            top: 1rem;
            background-color: var(--card-bg);
            z-index: 10;
            box-shadow: 0 4px 12px rgba(0,0,0,0.05);
            border-radius: var(--border-radius);
            margin-bottom: 2rem;
            border: 1px solid var(--border-color);
        }
        .dark .tabs-container {
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        }
        .tab-button {
            flex: 1;
            padding: 1rem 1.5rem;
            font-size: 1rem;
            font-weight: 700;
            text-align: center;
            cursor: pointer;
            border: none;
            background-color: transparent;
            color: var(--label-color);
            transition: background-color 0.2s, color 0.2s, border-color 0.3s;
            border-bottom: 4px solid transparent;
            position: relative;
        }
        .tab-button:hover {
            background-color: color-mix(in srgb, var(--primary-color) 10%, transparent);
        }
        .tab-button.active {
            color: var(--primary-color);
            border-bottom-color: var(--primary-color);
        }

        /* Reviewer Selector Styles */
        .reviewer-selector-container { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; width: 100%; padding: 8px; border: 1px solid var(--border-color); border-radius: 8px; background-color: var(--c-bg); min-height: 54px; }
        .selected-reviewers-tags { display: flex; flex-wrap: wrap; gap: 6px; }
        .reviewer-tag { display: flex; align-items: center; background-color: var(--primary-color); color: white; padding: 6px 10px; border-radius: 6px; font-size: 0.9em; font-weight: 500; }
        .reviewer-tag button { background: none; border: none; color: white; font-size: 1.3em; margin-right: 8px; cursor: pointer; padding: 0; line-height: 1; opacity: 0.7; transition: opacity 0.2s; }
        .reviewer-tag button:hover { opacity: 1; }
        .search-input-wrapper { position: relative; flex-grow: 1; min-width: 200px; }
        .reviewer-search-input { width: 100%; padding: 0.5rem; border: none; background: transparent; font-size: 1rem; color: var(--text-color); }
        .reviewer-search-input:focus { outline: none; }
        .search-results-dropdown { position: absolute; top: 100%; left: 0; right: 0; background-color: var(--card-bg); border: 1px solid var(--border-color); border-top: none; border-radius: 0 0 8px 8px; z-index: 100; max-height: 200px; overflow-y: auto; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
        .search-result-item { padding: 12px 14px; cursor: pointer; text-align: right; }
        .search-result-item:hover { background-color: color-mix(in srgb, var(--primary-color) 10%, transparent); }
        .search-result-item.add-new { font-style: italic; color: var(--primary-color); }

        /* Accordion Checklist Styles */
        .accordion-container { display: flex; flex-direction: column; gap: 1rem; }
        .checklist-item-accordion {
            background: color-mix(in srgb, var(--c-bg) 50%, var(--c-card) 50%); border: 1px solid var(--border-color); border-radius: var(--border-radius);
            transition: all 0.3s ease-in-out; overflow: hidden;
        }
        .checklist-item-accordion.open { box-shadow: var(--box-shadow); border-color: color-mix(in srgb, var(--primary-color) 50%, var(--border-color) 50%); }
        .accordion-header {
            display: flex; align-items: center; justify-content: space-between; width: 100%; padding: 1rem 1.5rem; background: transparent;
            border: none; text-align: right; cursor: pointer; font-size: 1.1rem; font-weight: 600;
        }
        .dark .accordion-header:hover { background-color: color-mix(in srgb, var(--primary-color) 15%, transparent); }
        .accordion-header:hover { background-color: color-mix(in srgb, var(--primary-color) 8%, transparent); }
        .item-title { flex-grow: 1; color: var(--text-color); }
        .status-indicators { display: flex; gap: 0.5rem; margin: 0 1rem; }
        .indicator { width: 14px; height: 14px; border-radius: 50%; border: 1px solid rgba(0,0,0,0.1); }
        .indicator-working { background-color: var(--status-working-bg); }
        .indicator-not-working { background-color: var(--status-not-working-bg); }
        .indicator-needs-repair { background-color: var(--status-needs-repair-bg); }
        .indicator-na { background-color: var(--status-na-bg); }
        .indicator-action-taken { background-color: var(--status-action-taken-bg); }

        .accordion-icon { font-size: 1.5rem; font-weight: 400; color: var(--primary-color); transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
        .checklist-item-accordion.open .accordion-icon { transform: rotate(45deg); }
        .accordion-body {
            padding: 0 1.5rem 1.5rem 1.5rem; display: flex; flex-direction: column;
            gap: 1.5rem; animation: fadeIn 0.5s ease; border-top: 1px solid var(--border-color); margin-top: 1rem; padding-top: 1.5rem;
        }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }

        .status-selector-label { font-weight: 600; color: var(--label-color); margin-bottom: 0.5rem; display: block; }
        .segmented-control { display: flex; flex-wrap: wrap; gap: 8px; }
        .segmented-control .status-btn {
            flex-grow: 1; padding: 0.75rem 0.5rem; font-size: 0.9rem; border: 1px solid var(--border-color); background-color: var(--card-bg);
            color: var(--label-color); cursor: pointer; transition: all 0.2s; border-radius: 8px; text-align: center;
        }
        .segmented-control .status-btn:hover { background-color: color-mix(in srgb, var(--border-color) 20%, transparent); border-color: color-mix(in srgb, var(--border-color) 50%, transparent); }
        .segmented-control .status-btn.active { color: var(--status-text-color); border-color: transparent; font-weight: bold; transform: translateY(-1px); box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .segmented-control .status-btn.status-working.active { background-color: var(--status-working-bg); }
        .segmented-control .status-btn.status-not-working.active { background-color: var(--status-not-working-bg); }
        .segmented-control .status-btn.status-needs-repair.active { background-color: var(--status-needs-repair-bg); }
        .segmented-control .status-btn.status-na.active { background-color: var(--status-na-bg); }

        .action-btn {
            padding: 0.75rem 1rem; font-size: 1rem; border: 1px solid var(--border-color); background-color: var(--card-bg);
            color: var(--label-color); cursor: pointer; transition: all 0.2s; border-radius: 8px; font-weight: 600;
        }
        .action-btn.active {
            background-color: var(--status-action-taken-bg); color: var(--status-text-color); border-color: var(--status-action-taken-bg);
        }

        /* --- Advanced Signature Pad Styles --- */
        .sig-pad-advanced-wrapper {
            display: flex; flex-direction: column;
            border: 1px solid var(--border-color);
            border-radius: var(--border-radius); overflow: hidden; background-color: var(--c-bg);
        }
        .sig-toolbar {
            display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem;
            padding: 0.5rem; background-color: var(--card-bg); border-bottom: 1px solid var(--border-color);
        }
        .sig-tool-btn {
            background-color: transparent; border: none; padding: 0.5rem; border-radius: 6px; cursor: pointer;
            transition: background-color 0.2s; color: var(--text-color); display: flex; align-items: center; justify-content: center;
        }
        .sig-tool-btn:focus { outline: none; }
        .sig-tool-btn:focus-visible {
            outline: none;
            box-shadow: 0 0 0 2px var(--card-bg), 0 0 0 4px var(--primary-color);
        }
        .sig-tool-btn:hover { background-color: color-mix(in srgb, var(--primary-color) 15%, transparent); }
        .sig-tool-btn.active { background-color: color-mix(in srgb, var(--primary-color) 25%, transparent); color: var(--primary-color); }
        .sig-tool-btn.danger:hover { background-color: color-mix(in srgb, var(--danger-color) 15%, transparent); color: var(--danger-color); }
        .sig-tool-btn svg { width: 24px; height: 24px; }
        .sig-color-picker { border: none; background: none; width: 32px; height: 32px; padding: 2px; border-radius: 6px; cursor: pointer; }
        .sig-color-picker::-webkit-color-swatch-wrapper { padding: 0; }
        .sig-color-picker::-webkit-color-swatch { border: 1px solid var(--border-color); border-radius: 4px; }
        .sig-tool-dropdown-wrapper { position: relative; }
        .sig-tool-popover {
            position: absolute; bottom: 100%; left: 50%; transform: translateX(-50%);
            margin-bottom: 0.5rem; z-index: 20;
            background-color: var(--card-bg); border: 1px solid var(--border-color); border-radius: 8px;
            box-shadow: var(--box-shadow); padding: 0.5rem; display: flex; flex-direction: column; gap: 0.25rem;
            animation: fadeIn 0.2s ease;
            width: 200px;
        }
        .sig-tool-popover { padding: 1rem; width: 200px; gap: 0.5rem; }
        .sig-tool-popover label { font-size: 0.9rem; font-weight: 500; text-align: center; }
        .sig-tool-popover input[type="range"] { width: 100%; }

        .signatures-grid-interactive {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 2rem;
        }
        .signature-area-interactive {
            height: 200px;
            background: #f0f2f5;
            flex-grow: 1;
            transition: border-color 0.2s;
            position: relative;
        }
        .dark .signature-area-interactive {
            background: #f0f2f5;
        }
        .signature-area-interactive canvas { width: 100%; height: 100%; display: block; touch-action: none; }
        .signature-area-interactive.move-cursor { cursor: move; }

        /* Signature Modal (Camera / Text) */
        .sig-modal {
            position: fixed; inset: 0; background-color: rgba(0,0,0,0.7); display: flex;
            align-items: center; justify-content: center; z-index: 1000; backdrop-filter: blur(5px);
            animation: fadeIn 0.3s ease;
        }
        .sig-modal-content {
            background-color: var(--card-bg); color: var(--text-color); padding: 2rem; border-radius: var(--border-radius);
            box-shadow: 0 10px 30px rgba(0,0,0,0.2); max-width: 90vw; max-height: 90vh; display: flex; flex-direction: column; gap: 1rem;
            position: relative;
        }
        .sig-modal-close {
            position: absolute; top: 0.75rem; right: 0.75rem; background: none; border: none; font-size: 1.5rem;
            cursor: pointer; color: var(--label-color); opacity: 0.7; transition: opacity 0.2s;
        }
        .sig-modal-close:hover { opacity: 1; }

        .sig-modal-font-selector { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 1rem; }
        .sig-modal-font-selector label { font-weight: 600; }
        .sig-modal-font-selector select {
            padding: 0.5rem; border-radius: 6px; border: 1px solid var(--border-color);
            background-color: var(--c-bg); color: var(--text-color); flex-grow: 1;
        }

        .sig-modal-content textarea {
            font-size: 2.5rem; line-height: 1.2;
            width: 500px; max-width: 80vw; min-height: 150px; background-color: var(--c-bg);
            color: var(--text-color); border: 1px solid var(--border-color); border-radius: 8px; padding: 1rem;
        }
        .sig-modal-controls { display: flex; justify-content: center; gap: 1rem; }


        /* Controls Bar */
        .controls-bar {
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            background: color-mix(in srgb, var(--card-bg) 90%, transparent);
            backdrop-filter: blur(10px);
            -webkit-backdrop-filter: blur(10px);
            padding: 1rem 1.5rem;
            border-top: 1px solid var(--border-color);
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: nowrap;
            gap: 1rem;
            z-index: 10;
        }
        .btn-generate-pdf, .btn-secondary-report {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            padding: 0.8rem 1.75rem;
            font-size: 1.1rem;
            border-radius: 8px;
            border: 1px solid transparent;
            cursor: pointer;
            font-weight: 700;
            transition: all 0.2s;
            white-space: nowrap;
        }
        .btn-generate-pdf {
            background-color: var(--primary-color);
            color: white;
        }
        .btn-generate-pdf:hover {
            background-color: var(--primary-hover);
            transform: translateY(-2px);
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
        }
        .btn-secondary-report {
            border: 1px solid var(--border-color);
            background-color: var(--card-bg);
            color: var(--text-color);
        }
        .btn-secondary-report:hover {
            background-color: color-mix(in srgb, var(--primary-color) 10%, transparent);
            border-color: color-mix(in srgb, var(--primary-color) 40%, transparent);
            transform: translateY(-2px);
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
        }
        .btn-secondary-report svg, .btn-generate-pdf svg {
            width: 1.25rem;
            height: 1.25rem;
            transition: transform 0.2s ease-out;
        }
        .btn-secondary-report:hover svg {
            transform: translateX(-4px);
        }

        @media (max-width: 900px) {
            .interactive-form { padding: 1rem 0.5rem 120px 0.5rem; }
            .card { padding: 1.5rem; }
            .grid-2-col, .grid-responsive-5-col { grid-template-columns: 1fr; gap: 1.5rem; }
            
            .tabs-container {
                display: none;
            }
            .app-header h1 {
                display: none;
            }
        }

        @media (max-width: 480px) {
            .tab-button {
                padding: 1rem;
            }
             .controls-bar {
                padding: 0.75rem 1rem;
            }
        }

        /* --- PDF Template Styles --- */
        /* These styles are specifically for the hidden HTML element that html2canvas captures.
           They should use explicit values instead of CSS variables for maximum reliability and consistency. */
        .pdf-template-container {
            width: 210mm; /* A4 width */
            min-height: 297mm; /* A4 height */
            padding: 0; /* No padding for maximum width */
            background: white; /* Ensure a white background for print */
            color: black; /* Ensure black text for print */
            font-family: 'Calibri', 'Segoe UI', Arial, sans-serif;
            box-sizing: border-box; /* Crucial for correct padding calculation */
        }
        .pdf-template-container * { box-sizing: border-box; }
        .pdf-template-container h1 {
            text-align: center;
            font-size: 24px; /* Larger heading for PDF */
            margin-bottom: 20px;
            color: black;
            font-weight: bold;
        }
        .pdf-template-container table {
            width: 100%;
            border-collapse: collapse;
            table-layout: fixed;
            margin-bottom: 20px; /* Consistent spacing */
        }
        .pdf-template-container td, .pdf-template-container th {
            border: 1px solid black;
            padding: 8px 12px; /* Slightly increased padding for readability */
            font-size: 12px; /* Adjusted font size for PDF */
            color: black;
            vertical-align: middle;
        }

        .pdf-template-container .header-table .label {
            font-weight: normal;
            width: 120px; /* Fixed width for labels */
            color: black;
            text-align: left;
            padding-left: 10px;
            font-size: 12px;
        }
        .pdf-template-container .header-table td {
            height: 35px; /* Consistent row height */
            font-size: 14px; /* Adjusted font size */
            font-weight: bold;
            text-align: center;
            color: black;
        }

        .pdf-template-container .main-table,
        .pdf-template-container .data-table-main,
        .pdf-template-container .remarks-signature-table {
            margin-top: 20px;
        }

        .pdf-template-container .main-table th {
            font-weight: bold;
            background-color: #f2f2f2; /* Use explicit color */
            color: black;
            text-align: center;
            padding: 10px;
        }
        .pdf-template-container .main-table .item-col { width: 35%; }
        .pdf-template-container .main-table .details-col { width: 30%; }
        .pdf-template-container .item-name { text-align: left; padding-left: 10px; color: black; }

        .pdf-template-container .main-table th.item-col, .pdf-template-container .main-table th.details-col { font-weight: normal; }
        .pdf-template-container .main-table .status-col { width: 7%; text-align: center;  }
        .pdf-template-container .main-table th.status-col {
            font-size: 10px; /* Slightly smaller for status headers */
            font-weight: bold;
            line-height: 1.2;
            color: #212529; /* Use explicit color */
        }
        .pdf-template-container .main-table td.status-col {
            font-family: 'Segoe UI Symbol', sans-serif;
            font-size: 20px; /* Smaller checkmark */
            color: #1D812A;
            font-weight: bold;
            text-align: center;
        }

        .pdf-template-container .main-table th.h-working { background-color: #D5EAD7; } /* Explicit color */
        .pdf-template-container .main-table th.h-not-working { background-color: #F4CDD0; } /* Explicit color */
        .pdf-template-container .main-table th.h-needs-repair { background-color: #D1E6F9; } /* Explicit color */
        .pdf-template-container .main-table th.h-na { background-color: #E9ECEF; } /* Explicit color */
        .pdf-template-container .main-table th.h-action-taken { background-color: #FFE5B4; } /* Explicit color */

        .pdf-template-container .data-table-main th {
            font-weight: bold;
            background-color: #f2f2f2;
            color: black;
            text-align: center;
            vertical-align: middle;
            
        }
        .pdf-template-container .data-table-main td {
            height: 30px; /* Reduced height slightly */
            font-size: 16px; /* Adjusted font size */
            font-weight: bold;
            text-align: center;
            vertical-align: middle;
            color: black;
        }

        .pdf-template-container .remarks-signature-table td { vertical-align: top; padding: 8px; }
        .pdf-template-container .remarks-signature-table .label { width: 120px; text-align: left; padding-left: 10px; font-weight: normal; }
        .pdf-template-container .remarks-box {
            font-size: 12px;
            min-height: 70px; /* Adjusted height */
            text-align: left;
            padding: 5px;
            color: black;
            // border: 1px solid #eee; /* Added border for clarity */
            // background: #f9f9f9; /* Added background */
            white-space: pre-wrap; /* Preserve formatting and wrap text */
            word-wrap: break-word; /* Ensure long words break */
        }

        .pdf-template-container .signatures-grid-pdf { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; padding: 5px; }
        .pdf-template-container .signature-area-pdf {
            // border: 1px solid #eee; /* Added border for visible area */
            height: 80px; /* Adjusted height for signature area */
            width: 100%;
            display: flex; /* Centering the canvas */
            justify-content: center;
            align-items: center;
            overflow: hidden; /* Ensure content doesn't spill */
        }
        .pdf-template-container .signature-area-pdf canvas {
            max-width: 100%; /* Ensure canvas scales within its container */
            max-height: 100%;
            object-fit: contain; /* Maintain aspect ratio */
            display: block;
        }
    `}</style>
);

export default DailyReportStyles;
