import React, { useState, useMemo, useEffect, useRef } from "react";
import { type LinkItem, type LinkCategory } from "../types/types";
import { Cloudinary } from "@cloudinary/url-gen";
import { AdvancedImage } from "@cloudinary/react";
import { fill } from "@cloudinary/url-gen/actions/resize";
import { CONFIG } from "../constants";
import {
  FiMoreVertical,
  FiEdit2,
  FiTrash2,
  FiSearch,
  FiList,
  FiPlus,
} from "react-icons/fi";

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
    cloudName: CONFIG.CLOUDINARY_CLOUD_NAME,
  },
});

const LinkCard: React.FC<{
  link: LinkItem;
  onEdit: (link: LinkItem) => void;
  onDelete: (id: string) => void;
}> = ({ link, onEdit, onDelete }) => {
  const cloudinaryImage = link.imagePublicId
    ? cld
        .image(link.imagePublicId)
        .format("auto")
        .quality("auto")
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
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isMenuOpen]);

  return (
    <div className="link-card">
      <a
        href={link.url}
        target="_blank"
        rel="noopener noreferrer"
        className="link-card__image-link"
      >
        {cloudinaryImage ? (
          <AdvancedImage
            cldImg={cloudinaryImage}
            className="link-card__image"
          />
        ) : (
          <div className="link-card__image link-card__image--empty">بدون صورة</div>
        )}
      </a>
      <div className="link-card__body">
        <a
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className="link-card__title" title={link.name}
        >
          
            {link.name}
        </a>
        <div ref={menuRef} className="link-card__menu-wrap">
          <button onClick={() => setIsMenuOpen((o) => !o)} className="icon-btn" aria-label={`خيارات ${link.name}`} title="خيارات">
            <FiMoreVertical />
          </button>
          {isMenuOpen && (
            <div className="link-card__menu">
              <ul>
                <li>
                  <button
                    onClick={() => {
                      onEdit(link);
                      setIsMenuOpen(false);
                    }}
                    className="link-card__menu-item"
                  >
                    <FiEdit2 />
                    <span>تعديل</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => {
                      onDelete(link.id);
                      setIsMenuOpen(false);
                    }}
                    className="link-card__menu-item link-card__menu-item--danger"
                  >
                    <FiTrash2 />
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
  const [searchTerm, setSearchTerm] = useState("");

  const filteredAndGroupedLinks = useMemo(() => {
    const lowercasedSearchTerm = searchTerm.trim().toLowerCase();

    const filteredLinks = lowercasedSearchTerm
      ? links.filter((link) =>
          link.name.toLowerCase().includes(lowercasedSearchTerm)
        )
      : links;

    const grouped = categories
      .map((category) => ({
        ...category,
        links: filteredLinks.filter((link) => link.categoryId === category.id),
      }))
      .filter((category) => category.links.length > 0);

    // Add an "Uncategorized" group if there are links without a category
    const uncategorizedLinks = filteredLinks.filter(
      (link) =>
        !link.categoryId || !categories.some((c) => c.id === link.categoryId)
    );
    if (uncategorizedLinks.length > 0) {
      grouped.push({
        id: "uncategorized",
        name: "غير مصنف",
        order: 999,
        links: uncategorizedLinks,
      });
    }

    return grouped;
  }, [links, categories, searchTerm]);

  return (
    <main className="animate-fade-in-down">
      <div className="links-toolbar">
        <div className="links-toolbar__search">
          <input
            type="search"
            placeholder="ابحث عن رابط..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input"
          />
          <div className="links-toolbar__search-icon">
            <FiSearch />
          </div>
        </div>

        <div className="links-toolbar__actions">
          <button
            onClick={onManageCategories}
            className="btn-secondary"
          >
            <FiList />
            <span>إدارة التصنيفات</span>
          </button>
          <button
            onClick={onAddLink}
            className="btn-primary"
          >
            <FiPlus />
            <span>إضافة رابط جديد</span>
          </button>
        </div>
      </div>

      {filteredAndGroupedLinks.length > 0 ? (
        <div className="links-groups">
          {filteredAndGroupedLinks.map((category) => (
            <section key={category.id}>
              <h3 className="links-group__title">
                <span>{category.name}</span>
                <span className="links-group__count">{category.links.length}</span>
              </h3>
              <div className="links-grid">
                {category.links.map((link) => (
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
        <div className="links-empty">
          <p>ما لقينا روابط تطابق بحثك — جرّب كلمة ثانية.</p>
        </div>
      )}
    </main>
  );
};

export default React.memo(LinksPage);
