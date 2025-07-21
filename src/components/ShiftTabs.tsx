import React, { forwardRef } from "react";
import { CONFIG } from "../constants.ts";
import type { ShiftKey } from "../types/types.ts";

interface ShiftTabsProps {
  currentShiftKey: ShiftKey;
}

const ShiftTabs = forwardRef<HTMLDivElement, ShiftTabsProps>(
  ({ currentShiftKey }, ref) => {
    return (
      <div
        ref={ref}
        dir="rtl"
        className="flex bg-light-card dark:bg-dark-card rounded-lg mb-6 shadow-md"
      >
        {CONFIG.SHIFT_ORDER.map((key) => (
          <div
            key={key}
            className={`flex-1 p-4 text-center font-bold transition-colors duration-300 relative
                        ${
                          currentShiftKey === key
                            ? "text-primary"
                            : "text-light-text/60 dark:text-dark-text/60 cursor-not-allowed"
                        }`}
          >
            {CONFIG.SHIFT_NAMES_AR[key]}
            {currentShiftKey === key && (
              <span className="absolute bottom-0 left-0 right-0 h-1 bg-primary rounded-t-full"></span>
            )}
          </div>
        ))}
      </div>
    );
  }
);

ShiftTabs.displayName = "ShiftTabs";

export default React.memo(ShiftTabs);
