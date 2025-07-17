import React, {
  useState,
  useEffect,
  useRef,
  forwardRef,
  useImperativeHandle,
} from "react";
import { toast } from "react-toastify";
import SignatureCanvas from "react-signature-canvas";
import { FiEdit3, FiType, FiTrash2 } from 'react-icons/fi';
import { FaEraser } from 'react-icons/fa';

type Tool = "draw" | "text" | "eraser";
type ModalType = "text" | null;

const ICONS = {
  draw: <FiEdit3 className="w-6 h-6" />,
  text: <FiType className="w-6 h-6" />,
  eraser: <FaEraser className="w-6 h-6" />,
  clear: <FiTrash2 className="w-6 h-6" />,
};

const fontOptions = ["Caveat", "Dancing Script", "Permanent Marker", "Tajawal"];

const SignaturePadAdvanced = forwardRef(
  (
    { value, onChange }: { value: string; onChange: (dataUrl: string) => void },
    ref
  ) => {
    const sigCanvas = useRef<any>(null);

    const [activeTool, setActiveTool] = useState<Tool>("draw");
    const [penColor, setPenColor] = useState("#000000");
    const [modal, setModal] = useState<ModalType>(null);
    const [isEraserPickerOpen, setIsEraserPickerOpen] = useState(false);
    const [eraserSize, setEraserSize] = useState(20);
    const [textToAdd, setTextToAdd] = useState("");
    const [selectedFont, setSelectedFont] = useState("Caveat");
    const [textSize, setTextSize] = useState(32);
    const [textPosition, setTextPosition] = useState<{
      x: number;
      y: number;
    } | null>(null);
    const [isEmpty, setIsEmpty] = useState(true);

    const updateEmptyAndNotify = (pad: any) => {
      if (!pad) return;
      const empty = pad.isEmpty();
      setIsEmpty(empty);
      onChange(empty ? "" : pad.toDataURL("image/png"));
    };

    const handleSignatureEnd = () => {
      if (sigCanvas.current) {
        updateEmptyAndNotify(sigCanvas.current);
      }
    };

    const handleClear = () => {
      if (sigCanvas.current) {
        sigCanvas.current.clear();
        setIsEmpty(true);
        onChange(""); // `clear` does not trigger `onEnd`
        setActiveTool("draw");
      }
    };

    useImperativeHandle(ref, () => ({
      isEmpty: () => isEmpty, // Use our own state for accuracy
      toDataURL: (type?: string, quality?: number) =>
        sigCanvas.current ? sigCanvas.current.toDataURL(type, quality) : "",
    }));

    useEffect(() => {
      if (sigCanvas.current) {
        const pad = sigCanvas.current.getSignaturePad();
        if (pad) {
          pad.onEnd = handleSignatureEnd;
        }
      }
    });

    useEffect(() => {
      if (sigCanvas.current) {
        const currentData = isEmpty
          ? ""
          : sigCanvas.current.toDataURL("image/png");
        if (value !== currentData) {
          sigCanvas.current.clear();
          if (value) {
            sigCanvas.current.fromDataURL(value);
            setIsEmpty(false);
          } else {
            setIsEmpty(true);
          }
        }
      }
    }, [value]);

    useEffect(() => {
      const pad = sigCanvas.current?.getSignaturePad();
      if (!pad) return;

      const canvas = sigCanvas.current.getCanvas();

      if (activeTool === "text") {
        sigCanvas.current.off();
        if (canvas) canvas.style.cursor = "crosshair";
        pad._ctx.globalCompositeOperation = "source-over";
      } else {
        sigCanvas.current.on();
        if (canvas) canvas.style.cursor = "default";
      }

      if (activeTool === "draw") {
        pad._ctx.globalCompositeOperation = "source-over";
        pad.minWidth = 0.5;
        pad.maxWidth = 2.5;
        pad.penColor = penColor;
      } else if (activeTool === "eraser") {
        pad._ctx.globalCompositeOperation = "destination-out";
        pad.minWidth = eraserSize;
        pad.maxWidth = eraserSize;
      }
    }, [activeTool, penColor, eraserSize]);

    const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      let newColor = e.target.value;
      if (newColor.toLowerCase() === "#ffffff") {
        newColor = "#000000";
        toast.warn(
          "الحبر الأبيض غير مسموح به لأنه لن يكون مرئيًا في ملف PDF.",
          { position: "top-center" }
        );
      }
      setPenColor(newColor);
      if (activeTool === "draw") {
        const pad = sigCanvas.current?.getSignaturePad();
        if (pad) pad.penColor = newColor;
      }
    };

    const handleTextSubmit = () => {
      const canvas = sigCanvas.current?.getCanvas();
      if (!textToAdd.trim() || !canvas || !textPosition) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.font = `${textSize}px "${selectedFont}", cursive`;
      ctx.fillStyle = penColor;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(textToAdd, textPosition.x, textPosition.y);

      setIsEmpty(false);
      onChange(canvas.toDataURL("image/png"));

      setModal(null);
      setTextToAdd("");
      setTextPosition(null);
      setActiveTool("draw");
    };

    const handleCanvasMouseDown = (e: React.MouseEvent) => {
      if (activeTool !== "text" || !sigCanvas.current) return;
      const canvas = sigCanvas.current.getCanvas();
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setTextPosition({ x, y });
      setModal("text");
    };

    return (
      <div className="sig-pad-advanced-wrapper">
        <div className="sig-toolbar">
          <button
            onClick={() => setActiveTool("draw")}
            className={`sig-tool-btn ${activeTool === "draw" ? "active" : ""}`}
            title="رسم"
          >
            {ICONS.draw}
          </button>
          <button
            onClick={() => setActiveTool("text")}
            className={`sig-tool-btn ${activeTool === "text" ? "active" : ""}`}
            title="إضافة نص"
          >
            {ICONS.text}
          </button>
          <div className="sig-tool-dropdown-wrapper">
            <button
              onClick={() => {
                setActiveTool("eraser");
                setIsEraserPickerOpen((p) => !p);
              }}
              className={`sig-tool-btn ${
                activeTool === "eraser" ? "active" : ""
              }`}
              title="ممحاة"
              disabled={isEmpty}
            >
              {ICONS.eraser}
            </button>
            {isEraserPickerOpen && activeTool === "eraser" && (
              <div className="sig-tool-popover">
                <label htmlFor="eraser-size">الحجم: {eraserSize}</label>
                <input
                  type="range"
                  id="eraser-size"
                  min="2"
                  max="100"
                  value={eraserSize}
                  onChange={(e) => {
                    setActiveTool("eraser");
                    setEraserSize(Number(e.target.value));
                  }}
                />
              </div>
            )}
          </div>
          <input
            type="color"
            value={penColor}
            onChange={handleColorChange}
            className="sig-color-picker"
            title="لون القلم"
          />
          <div className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-1"></div>
          <div className="flex-grow"></div>
          <button
            onClick={handleClear}
            className="sig-tool-btn danger"
            title="مسح الكل"
            disabled={isEmpty}
          >
            {ICONS.clear}
          </button>
        </div>
        <div
          className="signature-area-interactive"
          onMouseDown={handleCanvasMouseDown}
        >
          <SignatureCanvas
            ref={sigCanvas}
            canvasProps={{ className: "w-full h-full" }}
            clearOnResize={false}
          />
        </div>
        {modal === "text" && (
          <div
            className="sig-modal"
            onClick={() => {
              setModal(null);
              setActiveTool("draw");
            }}
          >
            <div
              className="sig-modal-content"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                className="sig-modal-close"
                onClick={() => {
                  setModal(null);
                  setActiveTool("draw");
                }}
              >
                &times;
              </button>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleTextSubmit();
                }}
              >
                <h3 className="text-xl font-bold text-center">
                  إضافة نص للتوقيع
                </h3>
                <div className="sig-modal-font-selector">
                  <label htmlFor="font-select">الخط:</label>
                  <select
                    id="font-select"
                    value={selectedFont}
                    onChange={(e) => setSelectedFont(e.target.value)}
                  >
                    {fontOptions.map((font) => (
                      <option key={font} value={font}>
                        {font}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sig-modal-font-selector">
                  <label htmlFor="font-size-range">الحجم: {textSize}px</label>
                  <input
                    type="range"
                    id="font-size-range"
                    min="16"
                    max="80"
                    value={textSize}
                    onChange={(e) => setTextSize(Number(e.target.value))}
                    className="w-full flex-grow"
                  />
                </div>
                <textarea
                  name="text"
                  autoFocus
                  placeholder="اكتب هنا..."
                  value={textToAdd}
                  onChange={(e) => setTextToAdd(e.target.value)}
                  style={{
                    fontFamily: `"${selectedFont}", cursive`,
                    fontSize: `${textSize}px`,
                    lineHeight: 1.2,
                  }}
                />
                <div className="sig-modal-controls mt-4">
                  <button type="submit" className="btn-generate-pdf">
                    إضافة نص
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }
);

export default SignaturePadAdvanced;