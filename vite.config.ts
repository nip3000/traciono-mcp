import { defineConfig } from "vite";
import react from "@tanstack/vite-plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
});
