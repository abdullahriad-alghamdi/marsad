import React, { useEffect, useRef, useState } from "react";
import { FiCalendar, FiChevronLeft, FiChevronRight } from "react-icons/fi";

const AR_LOCALE = "ar-EG-u-nu-latn";

const toISODate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;

const parseISODate = (value: string): Date | null => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
};

const WEEKDAYS = Array.from({ length: 7 }, (_, i) =>
  new Intl.DateTimeFormat(AR_LOCALE, { weekday: "short" }).format(
    new Date(2023, 0, 1 + i)
  )
);

interface DatePickerProps {
  value: string; // yyyy-mm-dd or ""
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
}

const DatePicker: React.FC<DatePickerProps> = ({
  value,
  onChange,
  placeholder = "اختر التاريخ",
  ariaLabel = "اختر التاريخ",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const today = new Date();
  const selected = parseISODate(value);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const base = selected ?? today;
    setViewYear(base.getFullYear());
    setViewMonth(base.getMonth());
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const shiftMonth = (delta: number) => {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  const monthName = new Intl.DateTimeFormat(AR_LOCALE, {
    month: "long",
    year: "numeric",
  }).format(new Date(viewYear, viewMonth, 1));

  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const displayValue = selected
    ? new Intl.DateTimeFormat(AR_LOCALE, {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(selected)
    : placeholder;

  const selectDay = (day: number) => {
    onChange(toISODate(new Date(viewYear, viewMonth, day)));
    setIsOpen(false);
  };

  return (
    <div className="date-picker" ref={rootRef}>
      <button
        type="button"
        className="input date-picker__toggle"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-label={ariaLabel}
      >
        <span className={selected ? undefined : "date-picker__placeholder"}>
          {displayValue}
        </span>
        <FiCalendar className="modal__icon" />
      </button>

      {isOpen && (
        <div className="date-picker__panel" role="dialog" aria-label={ariaLabel}>
          <div className="date-picker__head">
            <button
              type="button"
              className="modal__icon-btn"
              onClick={() => shiftMonth(-1)}
              aria-label="الشهر السابق"
            >
              <FiChevronRight className="modal__icon" />
            </button>
            <span className="date-picker__month">{monthName}</span>
            <button
              type="button"
              className="modal__icon-btn"
              onClick={() => shiftMonth(1)}
              aria-label="الشهر التالي"
            >
              <FiChevronLeft className="modal__icon" />
            </button>
          </div>

          <div className="date-picker__week" aria-hidden="true">
            {WEEKDAYS.map((day, i) => (
              <span key={i}>{day}</span>
            ))}
          </div>

          <div className="date-picker__grid">
            {cells.map((day, i) =>
              day === null ? (
                <span key={`empty-${i}`} className="date-picker__day is-empty" />
              ) : (
                <button
                  key={day}
                  type="button"
                  className={[
                    "date-picker__day",
                    toISODate(new Date(viewYear, viewMonth, day)) ===
                    toISODate(today)
                      ? "is-today"
                      : "",
                    selected && day === selected.getDate() && viewMonth === selected.getMonth() && viewYear === selected.getFullYear()
                      ? "is-selected"
                      : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={() => selectDay(day)}
                >
                  {day}
                </button>
              )
            )}
          </div>

          {value && (
            <button
              type="button"
              className="btn btn-secondary btn-sm date-picker__clear"
              onClick={() => {
                onChange("");
                setIsOpen(false);
              }}
            >
              مسح التاريخ
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default DatePicker;
