import React, { useState, useEffect } from "react";
import { FiMinus, FiPlus } from "react-icons/fi";

interface CounterProps {
  label: string;
  value: number;
  onUpdate: (op: "increment" | "decrement" | "set", value?: number) => void;
}

const Counter: React.FC<CounterProps> = ({ label, value, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editingValue, setEditingValue] = useState(String(value));

  useEffect(() => {
    if (!isEditing) setEditingValue(String(value));
  }, [value, isEditing]);

  const handleSet = () => {
    const newValue = parseInt(editingValue, 10);
    if (!isNaN(newValue) && newValue >= 0) onUpdate("set", newValue);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleSet();
    else if (e.key === "Escape") { setIsEditing(false); setEditingValue(String(value)); }
  };

  if (isEditing) {
    return (
      <div className="counter">
        <div className="counter__label">{label}</div>
        <div className="counter__row">
          <input type="number" value={editingValue} onChange={(e) => setEditingValue(e.target.value)} onBlur={handleSet} onKeyDown={handleKeyDown} autoFocus className="counter__input" />
        </div>
      </div>
    );
  }

  return (
    <div className="counter">
      <div className="counter__label">{label}</div>
      <div className="counter__row" dir="ltr">
        <button onClick={() => onUpdate("decrement")} className="counter__btn" aria-label={`Decrease ${label}`}><FiMinus strokeWidth={2.5} /></button>
        <div onClick={() => setIsEditing(true)} className="counter__value" title="اضغط للتعديل">{value}</div>
        <button onClick={() => onUpdate("increment")} className="counter__btn" aria-label={`Increase ${label}`}><FiPlus strokeWidth={2.5} /></button>
      </div>
    </div>
  );
};

export default React.memo(Counter);
