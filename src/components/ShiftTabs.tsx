import React, { forwardRef } from "react";
import { CONFIG } from "../constants.ts";
import type { ShiftKey } from "../types/types.ts";

interface ShiftTabsProps {
  currentShiftKey: ShiftKey;
}

const ShiftTabs = forwardRef<HTMLDivElement, ShiftTabsProps>(
  ({ currentShiftKey }, ref) => {
    return (
      <div ref={ref} dir="rtl" className="shift-tabs">
        {CONFIG.SHIFT_ORDER.map((key) => (
          <div key={key} className={`shift-tab ${currentShiftKey === key ? "is-active" : ""}`}>
            {CONFIG.SHIFT_NAMES_AR[key]}
            {currentShiftKey === key && <span className="shift-tab__indicator"></span>}
          </div>
        ))}
      </div>
    );
  }
);

ShiftTabs.displayName = "ShiftTabs";

export default React.memo(ShiftTabs);
