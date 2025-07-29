import React, { useState, useEffect, useRef, useCallback } from "react";
import ReactCrop, {
  centerCrop,
  makeAspectCrop,
  type Crop,
} from "react-image-crop";
import { FiX, FiMenu, FiEdit2, FiTrash2 } from "react-icons/fi";

// Lazy load image crop CSS
import { loadImageCropCSS } from "../utils/cssLoader";

import type {
  ModalState,
  CountryDefinition,
  CountryStat,
  ReviewerDefinition,
  LinkItem,
  LinkCategory,
} from "../types/types.ts";
import { Cloudinary } from "@cloudinary/url-gen";
import { fill } from "@cloudinary/url-gen/actions/resize";
import { CONFIG } from "../constants.ts";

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
  onDeleteByMonth: (year: number, month: number) => void;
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
  onDeleteByMonth,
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
  const [password, setPassword] = useState("");

  // State for Delete by Month modal
  const [selectedYear, setSelectedYear] = useState<number>(0);
  const [selectedMonth, setSelectedMonth] = useState<number>(0);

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

  useEffect(() => {
    const type = modalState.type;
    const data = modalState.data;

    if (type === "deleteMonth") {
      const deleteMonthData = data as { availableYears?: number[] };
      if (deleteMonthData?.availableYears?.length) {
        setSelectedYear(deleteMonthData.availableYears[0]);
        setSelectedMonth(new Date().getMonth() + 1);
      }
    } else if (type === "addEditLink") {
      // Load image crop CSS when opening link modal
      loadImageCropCSS();

      const linkData = data as { link?: LinkItem };
      const linkToEdit = linkData?.link;
      if (linkToEdit) {
        // EDIT MODE
        setLinkName(linkToEdit.name);
        setLinkUrl(linkToEdit.url);
        setLinkCategoryId(linkToEdit.categoryId);
        setLinkImageBase64("");

        if (linkToEdit.imagePublicId) {
          const cld = new Cloudinary({
            cloud: { cloudName: CONFIG.CLOUDINARY_CLOUD_NAME },
          });
          const previewUrl = cld
            .image(linkToEdit.imagePublicId)
            .format("auto")
            .quality("auto")
            .resize(fill().width(200).height(150))
            .toURL();
          setImagePreview(previewUrl);
        } else {
          setImagePreview("");
        }
      } else {
        // ADD MODE
        resetLinkState();
      }
    } else if (type === "manageCategories") {
      resetCategoryState();
    }
  }, [
    modalState.type,
    modalState.data,
    linkCategories,
    resetLinkState,
    resetCategoryState,
  ]);

  const closeModal = () => {
    if (isSubmitting) return;
    setModalState({ type: null });
    setNewItemAr("");
    setNewItemEn("");
    setPassword("");
    setSelectedYear(0);
    setSelectedMonth(0);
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

  const handleDeleteByMonth = () => {
    if (selectedYear > 0 && selectedMonth > 0) {
      onDeleteByMonth(selectedYear, selectedMonth);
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
            <p className="mb-6 text-lg">{modalState.message}</p>
            <button
              onClick={closeModal}
              className="px-6 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg font-bold transition-colors"
            >
              موافق
            </button>
          </>
        );
      case "confirm":
        return (
          <>
            <p className="mb-6 text-lg">{modalState.message}</p>
            <div className="flex justify-center gap-4">
              <button
                onClick={handleConfirm}
                className="px-6 py-2 bg-danger text-white rounded-lg font-bold"
              >
                تأكيد
              </button>
              <button
                onClick={closeModal}
                className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 dark:bg-gray-600 dark:hover:bg-gray-500 dark:text-white rounded-lg font-bold transition-colors"
              >
                إلغاء
              </button>
            </div>
          </>
        );
      case "addCountry":
      case "addReviewer": {
        const isCountry = modalState.type === "addCountry";
        const title = isCountry ? "إضافة دولة جديدة" : "إضافة مراجع جديد";
        const placeholderAr = isCountry
          ? "اسم الدولة (العربية)"
          : "اسم المراجع (العربية)";
        const placeholderEn = isCountry
          ? "اسم الدولة (الإنجليزية)"
          : "اسم المراجع (الإنجليزية)";

        return (
          <>
            <h3 className="text-2xl font-bold mb-6 text-primary">{title}</h3>
            <div className="flex flex-col gap-4">
              <input
                type="text"
                value={newItemAr}
                onChange={(e) => setNewItemAr(e.target.value)}
                placeholder={placeholderAr}
                className="w-full p-3 rounded-lg border border-border bg-gray-50 dark:bg-slate-700 text-light-text dark:text-dark-text focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition"
              />
              <input
                type="text"
                value={newItemEn}
                onChange={(e) => setNewItemEn(e.target.value)}
                placeholder={placeholderEn}
                className="w-full p-3 rounded-lg border border-border bg-gray-50 dark:bg-slate-700 text-light-text dark:text-dark-text focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition"
              />
            </div>
            <div className="flex justify-center gap-4 mt-8">
              <button
                onClick={handleAddItem}
                disabled={isSubmitting}
                className="px-6 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg font-bold disabled:opacity-50 transition-colors"
              >
                {isSubmitting ? "جاري الإضافة..." : "إضافة"}
              </button>
              <button
                onClick={closeModal}
                disabled={isSubmitting}
                className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 dark:bg-gray-600 dark:hover:bg-gray-500 dark:text-white rounded-lg font-bold disabled:opacity-50 transition-colors"
              >
                إلغاء
              </button>
            </div>
          </>
        );
      }
      case "manageCategories": {
        return (
          <>
            <h3 className="text-2xl font-bold mb-6 text-primary">
              إدارة التصنيفات
            </h3>
            <div className="flex flex-col gap-4 text-right">
              {/* Add new category form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAddCategory();
                }}
                className="flex gap-2 mb-4"
              >
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="اسم التصنيف الجديد..."
                  className="flex-grow p-3 rounded-lg border bg-light-bg dark:bg-dark-bg text-light-text dark:text-dark-text border-border"
                />
                <button
                  type="submit"
                  className="px-5 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg font-bold transition-colors"
                >
                  إضافة
                </button>
              </form>

              {/* List of categories */}
              <div className="space-y-2 max-h-80 overflow-y-auto pr-2 -mr-2">
                {managedCategories.map((cat, index) => (
                  <div
                    key={cat.id}
                    draggable
                    onDragStart={() => (dragItem.current = index)}
                    onDragEnter={() => (dragOverItem.current = index)}
                    onDragEnd={handleDragSort}
                    onDragOver={(e) => e.preventDefault()}
                    className={`flex items-center justify-between p-3 rounded-lg cursor-grab transition-all duration-300
                                      ${
                                        dragItem.current === index
                                          ? "opacity-50 scale-105 shadow-lg"
                                          : "bg-light-bg dark:bg-dark-bg"
                                      }`}
                  >
                    <div className="flex items-center gap-3 flex-grow">
                      <FiMenu className="w-5 h-5 text-gray-400" />
                      {editingCategoryId === cat.id ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            handleSaveEditingCategory();
                          }}
                          className="flex-grow"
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
                            className="bg-transparent border-b-2 border-primary w-full focus:outline-none"
                            autoFocus
                          />
                        </form>
                      ) : (
                        <span className="flex-grow">{cat.name}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleStartEditingCategory(cat)}
                        className="p-1 rounded-full text-gray-500 hover:text-primary hover:bg-primary/10 transition-colors"
                      >
                        <FiEdit2 className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => onDeleteCategory?.(cat.id)}
                        className="p-1 rounded-full text-gray-500 hover:text-danger hover:bg-danger/10 transition-colors"
                      >
                        <FiTrash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex justify-center gap-4 mt-8">
              <button
                onClick={closeModal}
                className="px-8 py-3 bg-gray-200 hover:bg-gray-300 text-gray-800 dark:bg-gray-600 dark:hover:bg-gray-500 dark:text-white rounded-lg font-bold transition-colors"
              >
                إغلاق
              </button>
            </div>
          </>
        );
      }
      case "addEditLink": {
        if (isCropping) {
          return (
            <>
              <h3 className="text-2xl font-bold mb-4 text-primary">
                قص الصورة
              </h3>
              {sourceImage && (
                <div className="flex flex-col items-center gap-4">
                  <ReactCrop
                    crop={crop}
                    onChange={(pixelCrop) => setCrop(pixelCrop)}
                    aspect={aspect}
                    className="max-w-full"
                  >
                    <img src={sourceImage} onLoad={onImageLoad} alt="Crop me" />
                  </ReactCrop>
                </div>
              )}
              <canvas ref={previewCanvasRef} className="hidden" />
              <div className="flex justify-center gap-4 mt-6">
                <button
                  onClick={handleSaveCrop}
                  className="px-6 py-2 bg-success text-white rounded-lg font-bold"
                >
                  حفظ القص
                </button>
                <button
                  onClick={handleCancelCrop}
                  className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 dark:bg-gray-600 dark:hover:bg-gray-500 dark:text-white rounded-lg font-bold transition-colors"
                >
                  إلغاء
                </button>
              </div>
            </>
          );
        }

        const linkData = modalState.data as { link?: LinkItem };
        const title = linkData?.link ? "تعديل الرابط" : "إضافة رابط جديد";
        return (
          <>
            <h3 className="text-2xl font-bold mb-6 text-primary">{title}</h3>
            <div className="flex flex-col gap-4 text-right">
              <input
                type="text"
                value={linkName}
                onChange={(e) => setLinkName(e.target.value)}
                placeholder="اسم الرابط"
                className="w-full p-3 rounded-lg border bg-light-bg dark:bg-dark-bg text-light-text dark:text-dark-text border-border"
              />
              <input
                type="url"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://example.com"
                className="w-full p-3 rounded-lg border bg-light-bg dark:bg-dark-bg text-light-text dark:text-dark-text border-border"
                dir="ltr"
              />
              <select
                value={linkCategoryId}
                onChange={(e) => setLinkCategoryId(e.target.value)}
                className="w-full p-3 rounded-lg border bg-light-bg dark:bg-dark-bg text-light-text dark:text-dark-text border-border"
              >
                <option value="" disabled>
                  --اختر تصنيف--
                </option>
                {linkCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>

              <div className="mt-2">
                <label className="text-sm font-semibold mb-2 block">
                  صورة الرابط
                </label>
                <div className="flex items-center gap-4">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="معاينة"
                      className="w-32 h-24 object-cover rounded-lg border-2 border-border"
                    />
                  ) : (
                    <div className="w-32 h-24 bg-gray-200 dark:bg-gray-700 rounded-lg border-2 border-border flex items-center justify-center text-gray-500">
                      صورة الرابط
                    </div>
                  )}
                  <label className="flex-1 cursor-pointer text-center px-6 py-3 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg font-bold transition-colors">
                    <span>{imagePreview ? "تغيير صورة" : "رفع صورة"}</span>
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
            <div className="flex justify-center gap-4 mt-8">
              <button
                onClick={handleLinkSubmit}
                disabled={isSubmitting}
                className="px-8 py-3 bg-primary hover:bg-primary/90 text-white rounded-lg font-bold transition-colors disabled:opacity-50"
              >
                {isSubmitting ? "جاري الحفظ..." : "حفظ"}
              </button>
              <button
                onClick={closeModal}
                disabled={isSubmitting}
                className="px-8 py-3 bg-gray-200 hover:bg-gray-300 text-gray-800 dark:bg-gray-600 dark:hover:bg-gray-500 dark:text-white rounded-lg font-bold transition-colors disabled:opacity-50"
              >
                إلغاء
              </button>
            </div>
          </>
        );
      }
      case "deleteMonth": {
        const deleteMonthData = modalState.data as {
          availableYears?: number[];
        };
        const availableYears = deleteMonthData?.availableYears || [];
        const months = [
          { value: 1, name: "يناير" },
          { value: 2, name: "فبراير" },
          { value: 3, name: "مارس" },
          { value: 4, name: "أبريل" },
          { value: 5, name: "مايو" },
          { value: 6, name: "يونيو" },
          { value: 7, name: "يوليو" },
          { value: 8, name: "أغسطس" },
          { value: 9, name: "سبتمبر" },
          { value: 10, name: "أكتوبر" },
          { value: 11, name: "نوفمبر" },
          { value: 12, name: "ديسمبر" },
        ];

        return (
          <>
            <h3 className="text-xl font-bold mb-6 text-primary">
              حذف بيانات شهر كامل
            </h3>
            <p className="mb-4">
              اختر السنة والشهر لحذف جميع البيانات المسجلة فيه.{" "}
              <strong>لا يمكن التراجع عن هذا الإجراء.</strong>
            </p>
            <div className="flex justify-center items-center gap-4">
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(Number(e.target.value))}
                className="p-2 rounded-lg border bg-light-bg dark:bg-dark-bg text-light-text dark:text-dark-text border-border"
              >
                <option value={0} disabled>
                  اختر الشهر
                </option>
                {months.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.name}
                  </option>
                ))}
              </select>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="p-2 rounded-lg border bg-light-bg dark:bg-dark-bg text-light-text dark:text-dark-text border-border"
              >
                <option value={0} disabled>
                  اختر السنة
                </option>
                {availableYears.map((y: number) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-center gap-4 mt-8">
              <button
                onClick={handleDeleteByMonth}
                disabled={
                  !selectedMonth || !selectedYear || availableYears.length === 0
                }
                className="px-6 py-2 bg-danger text-white rounded-lg font-bold disabled:opacity-50"
              >
                حذف
              </button>
              <button
                onClick={closeModal}
                className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 dark:bg-gray-600 dark:hover:bg-gray-500 dark:text-white rounded-lg font-bold transition-colors"
              >
                إلغاء
              </button>
            </div>
          </>
        );
      }
      case "passwordPrompt": {
        const handlePasswordConfirm = () => {
          modalState.onConfirm?.(password);
          closeModal();
        };
        return (
          <>
            <h3 className="text-xl font-bold mb-4 text-primary">
              الوصول مطلوب
            </h3>
            <p className="mb-6 text-lg">الرجاء إدخال كلمة المرور للمتابعة.</p>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handlePasswordConfirm();
              }}
              placeholder="كلمة المرور"
              className="w-full p-2 rounded-lg border bg-light-bg dark:bg-dark-bg text-light-text dark:text-dark-text border-border text-center"
              dir="ltr"
              autoFocus
            />
            <div className="flex justify-center gap-4 mt-8">
              <button
                onClick={handlePasswordConfirm}
                className="px-6 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg font-bold transition-colors"
              >
                تأكيد
              </button>
              <button
                onClick={closeModal}
                className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 dark:bg-gray-600 dark:hover:bg-gray-500 dark:text-white rounded-lg font-bold transition-colors"
              >
                إلغاء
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
            <h3 className="text-2xl font-bold mb-4 text-primary">{title}</h3>
            <div className="max-h-[60vh] overflow-y-auto pr-4 -mr-4 text-right border-t border-b border-border py-4">
              <ul className="space-y-2">
                {countries.map((country, index) => (
                  <li
                    key={index}
                    className="flex justify-between items-center p-2 bg-light-bg dark:bg-dark-bg rounded-md"
                  >
                    <span className="font-semibold">{country.name}</span>
                    <span className="font-mono text-lg font-bold text-primary bg-primary/10 px-2 rounded-md">
                      {country.visitors}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex justify-center mt-6">
              <button
                onClick={closeModal}
                className="px-8 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 dark:bg-gray-600 dark:hover:bg-gray-500 dark:text-white rounded-lg font-bold transition-colors"
              >
                إغلاق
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
    <div
      className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50"
      onClick={closeModal}
    >
      <div
        className="relative bg-light-card dark:bg-dark-card text-light-text dark:text-dark-text p-6 md:p-8 rounded-lg shadow-xl w-full max-w-lg text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={closeModal}
          className="absolute top-2 right-2 p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          aria-label="إغلاق"
        >
          <FiX className="w-6 h-6" strokeWidth={1.5} />
        </button>
        {renderContent()}
      </div>
    </div>
  );
};

export default React.memo(Modal);
