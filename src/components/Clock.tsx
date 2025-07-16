import React, { useState, useEffect } from 'react';

const Clock: React.FC = () => {
    const [time, setTime] = useState(new Date());
    const [is24Hour, setIs24Hour] = useState(localStorage.getItem('is24HourFormat') === 'true');
    const [isArabicDate, setIsArabicDate] = useState(localStorage.getItem('isArabicDateFormat') === 'true');

    useEffect(() => {
        const timerId = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timerId);
    }, []);

    const toggle24Hour = () => {
        const newFormat = !is24Hour;
        localStorage.setItem('is24HourFormat', String(newFormat));
        setIs24Hour(newFormat);
    };

    const toggleDateFormat = () => {
        const newFormat = !isArabicDate;
        localStorage.setItem('isArabicDateFormat', String(newFormat));
        setIsArabicDate(newFormat);
    };
    
    const formatTimeParts = (date: Date) => {
        const timeOptions: Intl.DateTimeFormatOptions = {
            hour: 'numeric',
            minute: '2-digit',
            second: '2-digit',
            hour12: !is24Hour,
            numberingSystem: 'latn'
        };
        
        if (is24Hour) {
            return { time: new Intl.DateTimeFormat('en-GB', timeOptions).format(date), period: null };
        }

        const parts = new Intl.DateTimeFormat('en-US', timeOptions).formatToParts(date);
        let timeValue = '';
        let periodValue = '';

        for (const part of parts) {
            if (part.type === 'dayPeriod') {
                periodValue = part.value;
            } else {
                timeValue += part.value;
            }
        }
        
        const arabicPeriod = periodValue.toUpperCase() === 'AM' ? 'صباحًا' : 'مساءً';

        return { time: timeValue.trim(), period: arabicPeriod };
    };
    
    const formatDate = (date: Date) => {
        if (isArabicDate) {
            return new Intl.DateTimeFormat('ar-SA-u-nu-arab', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).format(date);
        }
        return new Intl.DateTimeFormat('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).format(date);
    };

    const timeData = formatTimeParts(time);

    return (
        <div className="bg-light-card dark:bg-dark-card text-light-text dark:text-dark-text p-4 md:p-6 rounded-lg shadow-lg mb-6 flex flex-col items-center border border-border">
            <div className="text-4xl md:text-5xl font-bold text-primary mb-2 font-mono tracking-wider flex items-baseline gap-x-3" dir="ltr">
                {timeData.period && <span className="text-3xl md:text-4xl font-sans">{timeData.period}</span>}
                <span>{timeData.time}</span>
            </div>
            <div className="text-base md:text-lg opacity-80 mb-4 text-center">{formatDate(time)}</div>
            <div className="flex gap-4">
                <button onClick={toggle24Hour} className="px-4 py-2 bg-transparent hover:bg-primary text-primary hover:text-white border border-primary rounded-lg transition-colors font-semibold">{is24Hour ? 'عرض 12 ساعة' : 'عرض 24 ساعة'}</button>
                <button onClick={toggleDateFormat} className="px-4 py-2 bg-transparent hover:bg-primary text-primary hover:text-white border border-primary rounded-lg transition-colors font-semibold">{isArabicDate ? 'تاريخ ميلادي' : 'تاريخ هجري'}</button>
            </div>
        </div>
    );
};

export default React.memo(Clock);