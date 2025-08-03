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
        manualChunks: {
          // Keep React core separate and stable
          react: ["react", "react-dom"],
          // Keep Redux separate
          redux: ["@reduxjs/toolkit", "react-redux"],
          // Export libraries
          "export-libs": ["exceljs", "jspdf", "jspdf-autotable"],
          // Image processing
          "image-libs": [
            "html2canvas",
            "react-image-crop",
            "react-signature-canvas",
          ],
          // UI libraries
          "ui-libs": ["react-icons", "react-toastify", "flag-icons"],
          // Cloudinary
          cloudinary: ["@cloudinary/react", "@cloudinary/url-gen"],
          // Crypto
          crypto: ["crypto-js"],
        },
      },
    },
  },
});
