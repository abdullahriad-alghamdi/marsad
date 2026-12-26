import React, { useState, useEffect, useRef, useCallback } from "react";
import ReactCrop, {
  centerCrop,
  makeAspectCrop,
  type Crop,
} from "react-image-crop";
import { FiX, FiMenu, FiEdit2, FiTrash2 } from "react-icons/fi";


import type {
  ModalState,
  CountryDefinition,
  CountryStat,
  ReviewerDefinition,
  LinkItem,
  LinkCategory,
} from "../types/types.ts";

interface ModalProps {
  modalState: ModalState;
  setModalState: React.Dispatch<React.SetStateAction<ModalState>>;
  onAddNewCountry: (
    arabicName: string,
    englishName: string
  ) => Promise<CountryDefinition | null>;
  onAddNewReviewer: (
    arabicName: string,
    englishName: string
  ) => Promise<ReviewerDefinition | null>;
  onSaveLink?: (
    linkData: Omit<LinkItem, "id" | "imagePublicId"> & {
      id?: string;
      imageToUpload?: string;
      imagePublicId?: string;
    }
  ) => Promise<void>;
  linkCategories?: LinkCategory[];
  onAddCategory?: (name: string) => void;
  onUpdateCategory?: (id: string, name: string) => void;
  onDeleteCategory?: (id: string) => void;
  onUpdateCategoryOrder?: (categories: LinkCategory[]) => void;
}

const Modal: React.FC<ModalProps> = ({
  modalState,
  setModalState,
  onAddNewCountry,
  onAddNewReviewer,
  onSaveLink,
  linkCategories = [],
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  onUpdateCategoryOrder,
}) => {
  const [newItemAr, setNewItemAr] = useState("");
  const [newItemEn, setNewItemEn] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // State for Add/Edit Link modal
  const [linkName, setLinkName] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [linkCategoryId, setLinkCategoryId] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [linkImageBase64, setLinkImageBase64] = useState("");

  // State for Manage Categories modal
  const [managedCategories, setManagedCategories] = useState<LinkCategory[]>(
    []
  );
  const [newCategoryName, setNewCategoryName] = useState("");
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(
    null
  );
  const [editingCategoryName, setEditingCategoryName] = useState("");
  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);

  // State for Image Cropper
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [isCropping, setIsCropping] = useState(false);
  const [crop, setCrop] = useState<Crop>();
  const aspect = 4 / 3;
  const imgRef = useRef<HTMLImageElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);

  const resetLinkState = useCallback(() => {
    setLinkName("");
    setLinkUrl("");
    setLinkCategoryId(linkCategories.length > 0 ? linkCategories[0].id : "");
    setImagePreview("");
    setLinkImageBase64("");
    setIsCropping(false);
    setSourceImage(null);
    setCrop(undefined);
  }, [linkCategories]);

  const resetCategoryState = useCallback(() => {
    setManagedCategories([...linkCategories].sort((a, b) => a.order - b.order));
    setNewCategoryName("");
    setEditingCategoryId(null);
    setEditingCategoryName("");
  }, [linkCategories]);

  // This effect handles opening the cropper modal when a source image is set
  useEffect(() => {
    if (sourceImage) {
      setIsCropping(true);
    }
  }, [sourceImage]);

  const closeModal = () => {
    if (isSubmitting) return;
    setModalState({ type: null });
    setNewItemAr("");
    setNewItemEn("");
    resetLinkState();
    resetCategoryState();
  };

  const handleConfirm = () => {
    if (modalState.onConfirm) {
      modalState.onConfirm();
    }
    closeModal();
  };

  const handleAddItem = async () => {
    setIsSubmitting(true);
    let addedItem = null;
    if (modalState.type === "addCountry") {
      addedItem = await onAddNewCountry(newItemAr, newItemEn);
    } else if (modalState.type === "addReviewer") {
      addedItem = await onAddNewReviewer(newItemAr, newItemEn);
    }
    setIsSubmitting(false);
    if (addedItem) {
      closeModal();
    }
  };

  const handleLinkSubmit = async () => {
    if (!onSaveLink || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const linkData = modalState.data as { link?: LinkItem };
      const linkFormData = {
        id: linkData?.link?.id,
        name: linkName,
        url: linkUrl,
        categoryId: linkCategoryId,
        imagePublicId: linkData?.link?.imagePublicId,
        imageToUpload: linkImageBase64,
      };
      await onSaveLink(linkFormData);
      closeModal();
    } catch (_error) {
      // Handle error appropriately - could show toast notification
      setIsSubmitting(false);
      return;
    }
    setIsSubmitting(false);
  };

  // --- Category Management Handlers ---
  const handleAddCategory = () => {
    if (newCategoryName.trim() && onAddCategory) {
      onAddCategory(newCategoryName.trim());
      setNewCategoryName("");
    }
  };

  const handleStartEditingCategory = (category: LinkCategory) => {
    setEditingCategoryId(category.id);
    setEditingCategoryName(category.name);
  };

  const handleCancelEditingCategory = () => {
    setEditingCategoryId(null);
    setEditingCategoryName("");
  };

  const handleSaveEditingCategory = () => {
    if (editingCategoryId && editingCategoryName.trim() && onUpdateCategory) {
      onUpdateCategory(editingCategoryId, editingCategoryName.trim());
    }
    handleCancelEditingCategory();
  };

  const handleDragSort = () => {
    if (dragItem.current === null || dragOverItem.current === null) return;
    const newCategories = [...managedCategories];
    const [reorderedItem] = newCategories.splice(dragItem.current, 1);
    newCategories.splice(dragOverItem.current, 0, reorderedItem);

    dragItem.current = null;
    dragOverItem.current = null;

    setManagedCategories(newCategories);
    onUpdateCategoryOrder?.(newCategories);
  };

  // --- Cropper Functions ---
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setCrop(undefined); // Makes crop preview update between images.
      const reader = new FileReader();
      reader.addEventListener("load", () => {
        const imageDataUrl = reader.result?.toString() || "";
        // Set the uncropped image first. This becomes the fallback if crop is cancelled.
        setImagePreview(imageDataUrl);
        setLinkImageBase64(imageDataUrl);
        // Setting the source image will trigger the useEffect to open the cropper.
        setSourceImage(imageDataUrl);
      });
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  function onImageLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    imgRef.current = e.currentTarget;
    const { width, height } = e.currentTarget;

    // Create an initial crop area in pixels instead of percent
    const initialPixelCrop = centerCrop(
      makeAspectCrop(
        {
          unit: "px",
          width: width * 0.9, // Start with a 90% width crop
        },
        aspect,
        width,
        height
      ),
      width,
      height
    );
    setCrop(initialPixelCrop);
  }

  const handleSaveCrop = () => {
    const image = imgRef.current;
    const canvas = previewCanvasRef.current;
    if (!image || !canvas || !crop) {
      throw new Error("Crop canvas does not exist");
    }

    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("No 2d context");
    }

    canvas.width = crop.width * scaleX;
    canvas.height = crop.height * scaleY;

    ctx.drawImage(
      image,
      crop.x * scaleX,
      crop.y * scaleY,
      crop.width * scaleX,
      crop.height * scaleY,
      0,
      0,
      canvas.width,
      canvas.height
    );

    const base64Image = canvas.toDataURL("image/jpeg");
    setLinkImageBase64(base64Image);
    setImagePreview(base64Image);

    // Close the cropper and clear the source to prevent re-opening.
    setIsCropping(false);
    setSourceImage(null);
  };

  const handleCancelCrop = () => {
    // When cancelling, simply hide the cropper.
    // The `imagePreview` and `linkImageBase64` states already hold the
    // original, uncropped image from `handleFileChange`.
    setIsCropping(false);
    setSourceImage(null);
  };

  const renderContent = () => {
    switch (modalState.type) {
      case "alert":
        return (
          <>
            <p className="modal__message">{modalState.message}</p>
            <button
              onClick={closeModal}
              className="btn btn-primary"
            >
              Ù…ÙˆØ§ÙÙ‚
            </button>
          </>
        );
      case "confirm":
        return (
          <>
            <p className="modal__message">{modalState.message}</p>
            <div className="modal__actions">
              <button
                onClick={handleConfirm}
                className="btn btn-danger"
              >
                {modalState.confirmLabel ?? "ØªØ£ÙƒÙŠØ¯"}
              </button>
              <button
                onClick={closeModal}
                className="btn btn-secondary"
              >
                ØªØ±Ø§Ø¬Ø¹
              </button>
            </div>
          </>
        );
      case "addCountry":
      case "addReviewer": {
        const isCountry = modalState.type === "addCountry";
        const title = isCountry ? "Ø¥Ø¶Ø§ÙØ© Ø¯ÙˆÙ„Ø© Ø¬Ø¯ÙŠØ¯Ø©" : "Ø¥Ø¶Ø§ÙØ© Ù…Ø±Ø§Ø¬Ø¹ Ø¬Ø¯ÙŠØ¯";
        const placeholderAr = isCountry
          ? "Ø§Ø³Ù… Ø§Ù„Ø¯ÙˆÙ„Ø© (Ø§Ù„Ø¹Ø±Ø¨ÙŠØ©)"
          : "Ø§Ø³Ù… Ø§Ù„Ù…Ø±Ø§Ø¬Ø¹ (Ø§Ù„Ø¹Ø±Ø¨ÙŠØ©)";
        const placeholderEn = isCountry
          ? "Ø§Ø³Ù… Ø§Ù„Ø¯ÙˆÙ„Ø© (Ø§Ù„Ø¥Ù†Ø¬Ù„ÙŠØ²ÙŠØ©)"
          : "Ø§Ø³Ù… Ø§Ù„Ù…Ø±Ø§Ø¬Ø¹ (Ø§Ù„Ø¥Ù†Ø¬Ù„ÙŠØ²ÙŠØ©)";

        return (
          <>
            <h3 className="modal__title">{title}</h3>
            <div className="modal__form">
              <input
                type="text"
                value={newItemAr}
                onChange={(e) => setNewItemAr(e.target.value)}
                placeholder={placeholderAr}
                className="modal__input"
              />
              <input
                type="text"
                value={newItemEn}
                onChange={(e) => setNewItemEn(e.target.value)}
                placeholder={placeholderEn}
                className="modal__input"
              />
            </div>
            <div className="modal__actions">
              <button
                onClick={handleAddItem}
                disabled={isSubmitting}
                className="btn btn-primary"
              >
                {isSubmitting ? "Ù†Ø¶ÙŠÙ Ø§Ù„Ø¢Ù†â€¦" : "Ø¥Ø¶Ø§ÙØ©"}
              </button>
              <button
                onClick={closeModal}
                disabled={isSubmitting}
                className="btn btn-secondary"
              >
                Ø¥Ù„ØºØ§Ø¡
              </button>
            </div>
          </>
        );
      }
      case "manageCategories": {
        return (
          <>
            <h3 className="modal__title">
              Ø¥Ø¯Ø§Ø±Ø© Ø§Ù„ØªØµÙ†ÙŠÙØ§Øª
            </h3>
            <div className="modal__form">
              {/* Add new category form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAddCategory();
                }}
                className="modal__add-row"
              >
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="Ø§Ø³Ù… Ø§Ù„ØªØµÙ†ÙŠÙ Ø§Ù„Ø¬Ø¯ÙŠØ¯..."
                  className="modal__input"
                />
                <button
                  type="submit"
                  className="btn btn-primary"
                >
                  Ø¥Ø¶Ø§ÙØ©
                </button>
              </form>

              {/* List of categories */}
              <div className="modal__list">
                {managedCategories.map((cat, index) => (
                  <div
                    key={cat.id}
                    draggable
                    onDragStart={() => (dragItem.current = index)}
                    onDragEnter={() => (dragOverItem.current = index)}
                    onDragEnd={handleDragSort}
                    onDragOver={(e) => e.preventDefault()}
                    className="modal__category-item"
                  >
                    <div className="modal__category-row">
                      <FiMenu className="modal__icon-muted" />
                      {editingCategoryId === cat.id ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            handleSaveEditingCategory();
                          }}
                          className="modal__inline-form"
                        >
                          <input
                            type="text"
                            value={editingCategoryName}
                            onChange={(e) =>
                              setEditingCategoryName(e.target.value)
                            }
                            onBlur={handleSaveEditingCategory}
                            onKeyDown={(e) => {
                              if (e.key === "Escape")
                                handleCancelEditingCategory();
                            }}
                            className="modal__inline-input"
                            autoFocus
                          />
                        </form>
                      ) : (
                        <span className="modal__category-name">{cat.name}</span>
                      )}
                    </div>
                    <div className="modal__row">
                      <button
                        type="button"
                        onClick={() => handleStartEditingCategory(cat)}
                        className="modal__icon-btn"
                        aria-label="ØªØ¹Ø¯ÙŠÙ„"
                      >
                        <FiEdit2 className="modal__icon" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCategory?.(cat.id)}
                        className="modal__icon-btn modal__icon-btn--danger"
                        aria-label="Ø­Ø°Ù"
                      >
                        <FiTrash2 className="modal__icon" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="modal__actions">
              <button
                onClick={closeModal}
                className="btn btn-secondary"
              >
                Ø¥ØºÙ„Ø§Ù‚
              </button>
            </div>
          </>
        );
      }
      case "addEditLink": {
        if (isCropping) {
          return (
            <>
              <h3 className="modal__title">
                Ù‚Øµ Ø§Ù„ØµÙˆØ±Ø©
              </h3>
              {sourceImage && (
                <div className="modal__crop">
                  <ReactCrop
                    crop={crop}
                    onChange={(pixelCrop) => setCrop(pixelCrop)}
                    aspect={aspect}
                    className="modal__crop-img"
                  >
                    <img src={sourceImage} onLoad={onImageLoad} alt="Crop me" />
                  </ReactCrop>
                </div>
              )}
              <canvas ref={previewCanvasRef} className="hidden" />
              <div className="modal__actions">
                <button
                  onClick={handleSaveCrop}
                  className="btn btn-success"
                >
                  Ø­ÙØ¸ Ø§Ù„Ù‚Øµ
                </button>
                <button
                  onClick={handleCancelCrop}
                  className="btn btn-secondary"
                >
                  Ø¥Ù„ØºØ§Ø¡
                </button>
              </div>
            </>
          );
        }

        const linkData = modalState.data as { link?: LinkItem };
        const title = linkData?.link ? "ØªØ¹Ø¯ÙŠÙ„ Ø§Ù„Ø±Ø§Ø¨Ø·" : "Ø¥Ø¶Ø§ÙØ© Ø±Ø§Ø¨Ø· Ø¬Ø¯ÙŠØ¯";
        return (
          <>
            <h3 className="modal__title">{title}</h3>
            <div className="modal__form">
              <input
                type="text"
                value={linkName}
                onChange={(e) => setLinkName(e.target.value)}
                placeholder="Ø§Ø³Ù… Ø§Ù„Ø±Ø§Ø¨Ø·"
                className="modal__input"
              />
              <input
                type="url"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://example.com"
                className="modal__input"
                dir="ltr"
              />
              <select
                value={linkCategoryId}
                onChange={(e) => setLinkCategoryId(e.target.value)}
                className="modal__input"
              >
                <option value="" disabled>
                  --Ø§Ø®ØªØ± ØªØµÙ†ÙŠÙ--
                </option>
                {linkCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>

              <div>
                <label className="modal__label">
                  ØµÙˆØ±Ø© Ø§Ù„Ø±Ø§Ø¨Ø·
                </label>
                <div className="modal__image-row">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Ù…Ø¹Ø§ÙŠÙ†Ø©"
                      className="modal__image-preview"
                    />
                  ) : (
                    <div className="modal__image-placeholder">
                      ØµÙˆØ±Ø© Ø§Ù„Ø±Ø§Ø¨Ø·
                    </div>
                  )}
                  <label className="btn-secondary modal__file-btn">
                    <span>{imagePreview ? "ØªØºÙŠÙŠØ± ØµÙˆØ±Ø©" : "Ø±ÙØ¹ ØµÙˆØ±Ø©"}</span>
                    <input
                      type="file"
                      onChange={handleFileChange}
                      accept="image/*"
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>
            <div className="modal__actions">
              <button
                onClick={handleLinkSubmit}
                disabled={isSubmitting}
                className="btn btn-primary"
              >
                {isSubmitting ? "Ù†Ø­ÙØ¸ Ø§Ù„Ø¢Ù†â€¦" : "Ø­ÙØ¸"}
              </button>
              <button
                onClick={closeModal}
                disabled={isSubmitting}
                className="btn btn-secondary"
              >
                Ø¥Ù„ØºØ§Ø¡
              </button>
            </div>
          </>
        );
      }
      case "showCountries": {
        const { title, countries } = modalState.data as {
          title: string;
          countries: CountryStat[];
        };
        return (
          <>
            <h3 className="modal__title">{title}</h3>
            <div className="modal__countries">
              <ul className="modal__list-compact">
                {countries.map((country, index) => (
                  <li
                    key={index}
                    className="modal__country-item"
                  >
                    <span className="font-semibold">{country.name}</span>
                    <span className="modal__country-count">
                      {country.visitors}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="modal__actions">
              <button
                onClick={closeModal}
                className="btn btn-secondary"
              >
                Ø¥ØºÙ„Ø§Ù‚
              </button>
            </div>
          </>
        );
      }
      default:
        return null;
    }
  };

  if (!modalState.type) {
    return null;
  }

  return (
    <div className="modal-backdrop" onClick={closeModal}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={closeModal}
          className="modal__close"
          aria-label="Ø¥ØºÙ„Ø§Ù‚"
        >
          <FiX strokeWidth={1.5} />
        </button>
        {renderContent()}
      </div>
    </div>
  );
};

export default React.memo(Modal);

