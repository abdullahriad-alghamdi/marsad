import path from "path";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "");
  return {
    plugins: [react()],
    // server: {
    //   port: 3000, // You can change this to any port you prefer
    // },
    watch: {
      usePolling: true,
      interval: 100, // Adjust if needed, but 100ms is a good starting point
    },
    build: {
      outDir: "build", // This keeps the output directory similar to Create React App
    },
    define: {
      "process.env.API_KEY": JSON.stringify(env.GEMINI_API_KEY),
      "process.env.GEMINI_API_KEY": JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "."),
      },
    },
  };
});
// vite.config.ts
