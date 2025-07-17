import React, { useState, useEffect, useRef } from 'react';
import { Theme } from '../types.ts';
import { FiClock, FiSun, FiMoon, FiMenu, FiHome, FiFileText, FiLink } from 'react-icons/fi';

type Page = 'dashboard' | 'reports' | 'links';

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
    
    const handleNavigation = (page: Page) => {
        onNavigate(page);
        setIsMenuOpen(false);
    };

    const handleClockClick = () => {
        onClockToggle();
        setIsMenuOpen(false);
    };

    const handleThemeClick = () => {
        onThemeToggle();
        setIsMenuOpen(false);
    };
    
    const themeIcon = theme === 'dark' 
        ? <FiSun className="h-7 w-7 md:h-8 md:w-8" /> 
        : <FiMoon className="h-7 w-7 md:h-8 md:w-8" />;

    const navButtons = [
        { page: 'dashboard' as Page, icon: FiHome, label: 'لوحة التحكم' },
        { page: 'reports' as Page, icon: FiFileText, label: 'التقرير اليومي' },
        { page: 'links' as Page, icon: FiLink, label: 'الروابط' },
    ];

    return (
        <header className="grid grid-cols-2 md:grid-cols-3 items-center mb-6 pb-4 border-b border-border">
            <div className="justify-self-start">
                <h1 className="text-4xl md:text-5xl font-bold text-primary">
                    مرصد
                </h1>
            </div>
            
            <nav className="hidden md:flex justify-center items-center gap-x-2">
                {navButtons.map(nav => (
                    <button
                        key={nav.page}
                        onClick={() => onNavigate(nav.page)}
                        className={`px-4 py-2 flex items-center gap-2 rounded-lg font-bold text-lg transition-colors whitespace-nowrap ${currentPage === nav.page ? 'bg-primary text-white shadow-md' : 'text-light-text dark:text-dark-text hover:bg-primary/10'}`}
                    >
                        <nav.icon className="w-5 h-5" />
                        <span>{nav.label}</span>
                    </button>
                ))}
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
                        <FiClock className="h-7 w-7 md:h-8 md:w-8" />
                    </button>
                    <button 
                        onClick={onThemeToggle} 
                        className="p-2 rounded-full hover:bg-primary/20 transition-colors" 
                        aria-label="Toggle Theme"
                        title="Toggle Theme"
                    >
                        {themeIcon}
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
                        <FiMenu className="w-7 h-7" />
                    </button>

                    {isMenuOpen && (
                        <div className="absolute top-full left-0 mt-2 w-56 bg-light-card dark:bg-dark-card rounded-md shadow-lg border border-border z-20 animate-fade-in-down">
                            <ul className="py-1">
                                {navButtons.map(nav => (
                                     <li key={nav.page}>
                                        <button onClick={() => handleNavigation(nav.page)} className="w-full text-right flex items-center gap-3 px-4 py-3 text-sm text-light-text dark:text-dark-text hover:bg-primary/10 transition-colors">
                                            <nav.icon className="w-5 h-5" />
                                            <span>{nav.label}</span>
                                        </button>
                                    </li>
                                ))}
                                <div className="h-px bg-border my-1"></div>
                                <li>
                                    <button
                                        onClick={handleClockClick}
                                        className="w-full text-right flex items-center gap-3 px-4 py-3 text-sm text-light-text dark:text-dark-text hover:bg-primary/10 transition-colors"
                                    >
                                        <FiClock className="w-5 h-5" />
                                        <span>تبديل الساعة</span>
                                    </button>
                                </li>
                                <li>
                                    <button
                                        onClick={handleThemeClick}
                                        className="w-full text-right flex items-center gap-3 px-4 py-3 text-sm text-light-text dark:text-dark-text hover:bg-primary/10 transition-colors"
                                    >
                                        {theme === 'dark' ? <FiSun className="w-5 h-5"/> : <FiMoon className="w-5 h-5"/>}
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