import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: "build",
    chunkSizeWarningLimit: 1000, // Increase warning limit to 1MB
    cssCodeSplit: true, // Enable CSS code splitting
    reportCompressedSize: true, // Show compressed sizes
    rollupOptions: {
      output: {
        // Optimize asset file names
        assetFileNames: (assetInfo) => {
          const extType = assetInfo.name?.split(".").pop();
          if (extType === "css") {
            return "assets/css/[name]-[hash][extname]";
          }
          return "assets/[name]-[hash][extname]";
        },
        manualChunks: (id) => {
          // Core React libraries
          if (id.includes("react") || id.includes("react-dom")) {
            return "react-vendor";
          }

          // State management
          if (id.includes("@reduxjs/toolkit") || id.includes("react-redux")) {
            return "redux-vendor";
          }

          // Firebase services - handle Firebase modules more carefully
          if (id.includes("firebase")) {
            return "firebase-vendor";
          }

          // Heavy export/processing libraries
          if (id.includes("exceljs") || id.includes("jspdf")) {
            return "export-vendor";
          }

          // Image/Canvas processing libraries
          if (
            id.includes("html2canvas") ||
            id.includes("react-image-crop") ||
            id.includes("react-signature-canvas")
          ) {
            return "image-vendor";
          }

          // UI/Icon libraries
          if (
            id.includes("react-icons") ||
            id.includes("react-toastify") ||
            id.includes("flag-icons")
          ) {
            return "ui-vendor";
          }

          // Cloudinary services
          if (id.includes("@cloudinary")) {
            return "cloudinary-vendor";
          }

          // Default vendor chunk for other node_modules
          if (id.includes("node_modules")) {
            return "vendor";
          }
        },
      },
    },
  },
});
