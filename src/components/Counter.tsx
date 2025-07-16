


import React, { useState, useEffect } from 'react';

interface CounterProps {
    label: string;
    value: number;
    onUpdate: (op: 'increment' | 'decrement' | 'set', value?: number) => void;
}

const Counter: React.FC<CounterProps> = ({ label, value, onUpdate }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editingValue, setEditingValue] = useState(String(value));

    // Sync state if prop changes from parent
    useEffect(() => {
        if (!isEditing) {
            setEditingValue(String(value));
        }
    }, [value, isEditing]);

    const handleSet = () => {
        const newValue = parseInt(editingValue, 10);
        if (!isNaN(newValue) && newValue >= 0) {
            onUpdate('set', newValue);
        }
        setIsEditing(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleSet();
        } else if (e.key === 'Escape') {
            setIsEditing(false);
            setEditingValue(String(value)); // Revert to original value on escape
        }
    };
    
    if (isEditing) {
        return (
             <div className="text-center p-3 bg-primary/5 dark:bg-primary/10 rounded-lg flex flex-col items-center justify-around min-h-[7.5rem]">
                <div className="font-semibold opacity-80 mb-2">{label}</div>
                <div className="flex items-center justify-center h-[4.25rem]">
                    <input
                        type="number"
                        value={editingValue}
                        onChange={(e) => setEditingValue(e.target.value)}
                        onBlur={handleSet}
                        onKeyDown={handleKeyDown}
                        autoFocus
                        className="text-5xl font-bold text-primary w-28 text-center font-mono bg-light-bg dark:bg-dark-bg border-2 border-primary rounded-lg py-1"
                    />
                </div>
            </div>
        )
    }

    return (
        <div className="text-center p-3 bg-primary/5 dark:bg-primary/10 rounded-lg flex flex-col items-center justify-around min-h-[7.5rem]">
            <div className="font-semibold opacity-80 mb-2">{label}</div>
            <div className="flex items-center justify-center gap-4 h-[4.25rem]" dir="ltr">
                <button
                    onClick={() => onUpdate('decrement')}
                    className="p-2 rounded-full bg-gray-200 dark:bg-gray-600 text-light-text dark:text-dark-text hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors"
                    aria-label={`Decrease ${label}`}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14" />
                    </svg>
                </button>
                <div
                    onClick={() => setIsEditing(true)}
                    className="text-5xl font-bold text-primary w-20 text-center font-mono cursor-pointer rounded-lg py-1 hover:bg-primary/10 transition-colors flex items-center justify-center"
                    title="اضغط للتعديل"
                >
                    {value}
                </div>
                <button
                    onClick={() => onUpdate('increment')}
                    className="p-2 rounded-full bg-gray-200 dark:bg-gray-600 text-light-text dark:text-dark-text hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors"
                    aria-label={`Increase ${label}`}
                >
                   <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                     <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                   </svg>
                </button>
            </div>
        </div>
    );
};

export default React.memo(Counter);