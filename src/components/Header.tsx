import React, { useState, useEffect, useRef } from 'react';
import { Theme } from '../types.ts';

type Page = 'dashboard' | 'reports';

interface HeaderProps {
    theme: Theme;
    onThemeToggle: () => void;
    onClockToggle: () => void;
    currentPage: Page;
    onNavigate: (page: Page) => void;
}

const Header: React.FC<HeaderProps> = ({ theme, onThemeToggle, onClockToggle, currentPage, onNavigate }) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsMenuOpen(false);
            }
        };

        if (isMenuOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isMenuOpen]);

    const handleMenuToggle = () => setIsMenuOpen(prev => !prev);
    
    const handleClockClick = () => {
        onClockToggle();
        setIsMenuOpen(false);
    };

    const handleThemeClick = () => {
        onThemeToggle();
        setIsMenuOpen(false);
    };
    
    const handleDashboardClick = () => {
        onNavigate('dashboard');
        setIsMenuOpen(false);
    };

    const handleReportsClick = () => {
        onNavigate('reports');
        setIsMenuOpen(false);
    };
    
    const reportIcon = (className: string) => (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
    );
    
    const dashboardIcon = (className: string) => (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
          <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h7.5" />
        </svg>
    );

    const clockIcon = (className: string) => (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
        </svg>
    );

    const themeIcon = (className: string) => theme === 'dark' ? (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z" />
        </svg>
    ) : (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z" />
        </svg>
    );

    return (
        <header className="grid grid-cols-2 md:grid-cols-3 items-center mb-6 pb-4 border-b border-border">
            <div className="justify-self-start">
                <h1 className="text-4xl md:text-5xl font-bold text-primary">
                    مرصد
                </h1>
            </div>
            
            <nav className="hidden md:flex justify-center items-center gap-x-2">
                <button
                    onClick={() => onNavigate('dashboard')}
                    className={`px-4 py-2 flex items-center gap-2 rounded-lg font-bold text-lg transition-colors ${currentPage === 'dashboard' ? 'bg-primary text-white shadow-md' : 'text-light-text dark:text-dark-text hover:bg-primary/10'}`}
                >
                    {dashboardIcon("w-6 h-6")}
                    <span>لوحة التحكم</span>
                </button>
                <button
                    onClick={() => onNavigate('reports')}
                    className={`px-4 py-2 flex items-center gap-2 rounded-lg font-bold text-lg transition-colors ${currentPage === 'reports' ? 'bg-primary text-white shadow-md' : 'text-light-text dark:text-dark-text hover:bg-primary/10'}`}
                >
                    {reportIcon("w-6 h-6")}
                    <span>التقرير اليومي</span>
                </button>
            </nav>

            <div className="justify-self-end flex items-center">
                {/* Desktop Icons */}
                <div className="hidden md:flex items-center gap-2 md:gap-4">
                    <button 
                        onClick={onClockToggle} 
                        className="p-2 rounded-full hover:bg-primary/20 transition-colors" 
                        aria-label="Toggle Clock"
                        title="Toggle Clock"
                    >
                        {clockIcon("h-7 w-7 md:h-8 md:w-8")}
                    </button>
                    <button 
                        onClick={onThemeToggle} 
                        className="p-2 rounded-full hover:bg-primary/20 transition-colors" 
                        aria-label="Toggle Theme"
                        title="Toggle Theme"
                    >
                        {themeIcon("h-7 w-7 md:h-8 md:w-8")}
                    </button>
                </div>

                {/* Mobile Burger Menu */}
                <div ref={menuRef} className="md:hidden relative">
                    <button
                        onClick={handleMenuToggle}
                        className="p-2 rounded-full hover:bg-primary/20 transition-colors"
                        aria-label="Open Menu"
                        aria-expanded={isMenuOpen}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-7 h-7">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                        </svg>
                    </button>

                    {isMenuOpen && (
                        <div className="absolute top-full left-0 mt-2 w-56 bg-light-card dark:bg-dark-card rounded-md shadow-lg border border-border z-20 animate-fade-in-down">
                            <ul className="py-1">
                                <li>
                                    <button onClick={handleDashboardClick} className="w-full text-right flex items-center gap-3 px-4 py-3 text-sm text-light-text dark:text-dark-text hover:bg-primary/10 transition-colors">
                                        {dashboardIcon("w-6 h-6")}
                                        <span>لوحة التحكم</span>
                                    </button>
                                </li>
                                 <li>
                                    <button onClick={handleReportsClick} className="w-full text-right flex items-center gap-3 px-4 py-3 text-sm text-light-text dark:text-dark-text hover:bg-primary/10 transition-colors">
                                        {reportIcon("w-6 h-6")}
                                        <span>التقرير اليومي</span>
                                    </button>
                                </li>
                                <div className="h-px bg-border my-1"></div>
                                <li>
                                    <button
                                        onClick={handleClockClick}
                                        className="w-full text-right flex items-center gap-3 px-4 py-3 text-sm text-light-text dark:text-dark-text hover:bg-primary/10 transition-colors"
                                    >
                                        {clockIcon("w-6 h-6")}
                                        <span>تبديل الساعة</span>
                                    </button>
                                </li>
                                <li>
                                    <button
                                        onClick={handleThemeClick}
                                        className="w-full text-right flex items-center gap-3 px-4 py-3 text-sm text-light-text dark:text-dark-text hover:bg-primary/10 transition-colors"
                                    >
                                        {themeIcon("w-6 h-6")}
                                        <span>تبديل المظهر</span>
                                    </button>
                                </li>
                            </ul>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};

export default React.memo(Header);