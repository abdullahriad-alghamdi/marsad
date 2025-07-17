import React, { useState, useMemo, useEffect, useRef } from 'react';
import { LinkItem, LinkCategory } from '../types';
import { Cloudinary } from '@cloudinary/url-gen';
import { AdvancedImage } from '@cloudinary/react';
import { fill } from '@cloudinary/url-gen/actions/resize';
import { CONFIG } from '../constants';
import { FiMoreVertical, FiEdit2, FiTrash2, FiSearch, FiList, FiPlus } from 'react-icons/fi';


interface LinksPageProps {
    links: LinkItem[];
    categories: LinkCategory[];
    onAddLink: () => void;
    onEditLink: (link: LinkItem) => void;
    onDeleteLink: (id: string) => void;
    onManageCategories: () => void;
}

const cld = new Cloudinary({
    cloud: {
        cloudName: CONFIG.CLOUDINARY_CLOUD_NAME
    }
});

const LinkCard: React.FC<{
    link: LinkItem,
    onEdit: (link: LinkItem) => void,
    onDelete: (id: string) => void
}> = ({ link, onEdit, onDelete }) => {
    const cloudinaryImage = link.imagePublicId 
        ? cld.image(link.imagePublicId)
             .format('auto')
             .quality('auto')
             .resize(fill().width(400).height(300))
        : null;

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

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


    return (
        <div className="bg-light-card dark:bg-dark-card rounded-lg shadow-md overflow-hidden border border-border flex flex-col transition-all hover:shadow-xl hover:-translate-y-1">
            <a href={link.url} target="_blank" rel="noopener noreferrer" className="block hover:opacity-90 transition-opacity">
                {cloudinaryImage ? (
                     <AdvancedImage cldImg={cloudinaryImage} className="w-full h-40 object-cover bg-gray-200 dark:bg-gray-700" />
                ) : (
                     <div className="w-full h-40 bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-gray-500">
                        لا توجد صورة
                    </div>
                )}
            </a>
            <div className="p-3 mt-auto bg-light-card/80 dark:bg-dark-card/80 backdrop-blur-sm flex items-center justify-between gap-2">
                <a href={link.url} target="_blank" rel="noopener noreferrer" className="flex-grow min-w-0">
                    <h4 className="font-bold text-lg truncate text-dark-text dark:text-white hover:underline" title={link.name}>{link.name}</h4>
                </a>
                <div ref={menuRef} className="relative flex-shrink-0">
                    <button 
                        onClick={() => setIsMenuOpen(o => !o)} 
                        className="p-2 rounded-full text-light-text dark:text-dark-text hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
                        aria-label={`إجراءات لـ ${link.name}`}
                        title="إجراءات"
                    >
                        <FiMoreVertical className="w-5 h-5" strokeWidth={2} />
                    </button>
                    {isMenuOpen && (
                        <div className="absolute bottom-full right-0 mb-2 w-36 bg-light-card dark:bg-dark-bg rounded-md shadow-lg border border-border z-10 animate-fade-in-down">
                            <ul className="py-1">
                                <li>
                                    <button 
                                        onClick={() => { onEdit(link); setIsMenuOpen(false); }} 
                                        className="w-full text-right flex items-center gap-3 px-4 py-2 text-sm text-light-text dark:text-dark-text hover:bg-primary/10 transition-colors"
                                    >
                                        <FiEdit2 className="w-5 h-5" strokeWidth={1.5} />
                                        <span>تعديل</span>
                                    </button>
                                </li>
                                <li>
                                    <button 
                                        onClick={() => { onDelete(link.id); setIsMenuOpen(false); }} 
                                        className="w-full text-right flex items-center gap-3 px-4 py-2 text-sm text-danger hover:bg-danger/10 transition-colors"
                                    >
                                        <FiTrash2 className="w-5 h-5" strokeWidth={1.5} />
                                        <span>حذف</span>
                                    </button>
                                </li>
                            </ul>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};


const LinksPage: React.FC<LinksPageProps> = ({
    links,
    categories,
    onAddLink,
    onEditLink,
    onDeleteLink,
    onManageCategories,
}) => {
    const [searchTerm, setSearchTerm] = useState('');
    
    const filteredAndGroupedLinks = useMemo(() => {
        const lowercasedSearchTerm = searchTerm.trim().toLowerCase();
        
        const filteredLinks = lowercasedSearchTerm
            ? links.filter(link => link.name.toLowerCase().includes(lowercasedSearchTerm))
            : links;

        const grouped = categories.map(category => ({
            ...category,
            links: filteredLinks.filter(link => link.categoryId === category.id)
        })).filter(category => category.links.length > 0);
        
        // Add an "Uncategorized" group if there are links without a category
        const uncategorizedLinks = filteredLinks.filter(link => !link.categoryId || !categories.some(c => c.id === link.categoryId));
        if (uncategorizedLinks.length > 0) {
            grouped.push({ id: 'uncategorized', name: 'غير مصنف', order: 999, links: uncategorizedLinks });
        }
        
        return grouped;

    }, [links, categories, searchTerm]);

    return (
        <main className="animate-fade-in-down">
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                <div className="relative w-full md:max-w-md">
                    <input 
                        type="search" 
                        placeholder="ابحث عن رابط..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="w-full p-3 pl-10 rounded-lg border bg-light-bg dark:bg-dark-bg text-light-text dark:text-dark-text border-border"
                    />
                     <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                        <FiSearch className="w-5 h-5 text-gray-400" strokeWidth={1.5} />
                    </div>
                </div>

                <div className="flex items-center gap-2">
                     <button 
                        onClick={onManageCategories} 
                        className="flex items-center gap-2 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 dark:bg-gray-600 dark:hover:bg-gray-500 dark:text-white rounded-lg font-bold transition-colors"
                    >
                         <FiList className="w-5 h-5" strokeWidth={1.5} />
                        <span>إدارة التصنيفات</span>
                    </button>
                    <button 
                        onClick={onAddLink} 
                        className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg font-bold transition-colors"
                    >
                         <FiPlus className="w-5 h-5" strokeWidth={1.5} />
                        <span>إضافة رابط جديد</span>
                    </button>
                </div>
            </div>

            {filteredAndGroupedLinks.length > 0 ? (
                <div className="space-y-8">
                    {filteredAndGroupedLinks.map(category => (
                        <section key={category.id}>
                            <h3 className="text-2xl font-bold text-primary mb-4 border-b-2 border-primary/20 pb-2">{category.name}</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                                {category.links.map(link => (
                                    <LinkCard 
                                        key={link.id} 
                                        link={link} 
                                        onEdit={onEditLink}
                                        onDelete={onDeleteLink}
                                    />
                                ))}
                            </div>
                        </section>
                    ))}
                </div>
            ) : (
                <div className="text-center py-16">
                    <p className="text-xl opacity-70">لا توجد روابط تطابق بحثك.</p>
                </div>
            )}
        </main>
    );
};

export default LinksPage;