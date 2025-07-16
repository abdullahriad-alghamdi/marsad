
import React from 'react';
import { CONFIG } from '../constants.ts';
import { ShiftKey } from '../types.ts';

interface ShiftTabsProps {
    currentShiftKey: ShiftKey;
    onShiftChange: (key: ShiftKey) => void;
}

const ShiftTabs: React.FC<ShiftTabsProps> = ({ currentShiftKey, onShiftChange }) => {
    return (
        <div className="flex bg-light-card dark:bg-dark-card rounded-lg mb-6 shadow-md">
            {CONFIG.SHIFT_ORDER.map(key => (
                <button 
                    key={key} 
                    onClick={() => onShiftChange(key)} 
                    className={`flex-1 p-4 text-center font-bold transition-all duration-300 relative
                        ${currentShiftKey === key 
                            ? 'text-primary' 
                            : 'hover:bg-primary/10'
                        }`
                    }
                >
                    {CONFIG.SHIFT_NAMES_AR[key]}
                    {currentShiftKey === key && (
                        <span className="absolute bottom-0 left-0 right-0 h-1 bg-primary rounded-t-full"></span>
                    )}
                </button>
            ))}
        </div>
    );
};

export default React.memo(ShiftTabs);
