import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// O site é publicado em https://thalissakezia.github.io/portfolio/
export default defineConfig({
  base: "/portfolio/",
  plugins: [react()],
  build: {
    target: "es2020",
  },
});
