import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
    },
  },
  // Keeps the existing variable names in Vercel/Amplify/.env.local working.
  envPrefix: "NEXT_PUBLIC_",
  server: { host: "0.0.0.0", port: 3000, strictPort: true },
  preview: { host: "0.0.0.0", port: 4173, strictPort: true },
  // The GeoTIFF decoder worker of the client-side imagery
  // (@developmentseed/geotiff) uses top-level await, which the default iife
  // worker format does not support.
  worker: { format: "es" },
});
