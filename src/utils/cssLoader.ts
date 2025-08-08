// Lazy load CSS for react-image-crop only when needed
export const loadImageCropCSS = () => {
  if (
    typeof document !== "undefined" &&
    !document.querySelector("#image-crop-css")
  ) {
    import("react-image-crop/dist/ReactCrop.css");
  }
};
