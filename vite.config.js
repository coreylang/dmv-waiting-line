import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Relative base so the built site works from any GitHub Pages path
// (e.g. https://<user>.github.io/dmv-waiting-line/) without hard-coding the repo name.
export default defineConfig({
  base: "./",
  plugins: [react()],
});
