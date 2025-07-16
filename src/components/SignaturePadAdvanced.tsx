import React, {
  useState,
  useEffect,
  useRef,
  forwardRef,
  useImperativeHandle,
} from "react";
import { toast } from "react-toastify";
import SignatureCanvas from "react-signature-canvas";

type Tool = "draw" | "text" | "eraser";
type ModalType = "text" | null;

const ICONS = {
  draw: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="w-6 h-6"
    >
      <path d="M20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L15.13,5.12L18.88,8.87M3,17.25V21H6.75L17.81,9.94L14.06,6.19L3,17.25Z" />
    </svg>
  ),
  text: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="w-6 h-6"
    >
      <path d="M9.62,12L12,5.67L14.37,12M11,3L5.5,17H7.5L8.62,14H15.37L16.5,17H18.5L13,3H11Z" />
    </svg>
  ),
  eraser: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="w-6 h-6"
    >
      <path d="M16.24,3.56L11.07,8.73L6.88,4.54L5.46,5.96L9.65,10.15L5.46,14.34L6.88,15.76L11.07,11.57L15.26,15.76L16.68,14.34L12.49,10.15L17.66,4.97L16.24,3.56M20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L13.84,6.41L17.59,10.16L20.71,7.04C21.1,6.65 21.1,6 20.71,5.63Z" />
    </svg>
  ),
  clear: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="w-6 h-6"
    >
      <path d="M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19V4M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z" />
    </svg>
  ),
};

const fontOptions = ["Caveat", "Dancing Script", "Permanent Marker", "Tajawal"];

const SignaturePadAdvanced = forwardRef(
  (
    {
      value,
      onChange,
      theme,
    }: { value: string; onChange: (dataUrl: string) => void; theme: string },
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
          "White ink is not allowed as it will not be visible on the PDF.",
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
            title="Draw"
          >
            {ICONS.draw}
          </button>
          <button
            onClick={() => setActiveTool("text")}
            className={`sig-tool-btn ${activeTool === "text" ? "active" : ""}`}
            title="Add Text"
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
              title="Eraser"
              disabled={isEmpty}
            >
              {ICONS.eraser}
            </button>
            {isEraserPickerOpen && activeTool === "eraser" && (
              <div className="sig-tool-popover">
                <label htmlFor="eraser-size">Size: {eraserSize}</label>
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
            title="Pen Color"
          />
          <div className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-1"></div>
          <div className="flex-grow"></div>
          <button
            onClick={handleClear}
            className="sig-tool-btn danger"
            title="Clear All"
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
                  Add Text to Signature
                </h3>
                <div className="sig-modal-font-selector">
                  <label htmlFor="font-select">Font:</label>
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
                  <label htmlFor="font-size-range">Size: {textSize}px</label>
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
                  placeholder="Type here..."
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
                    Add Text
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
