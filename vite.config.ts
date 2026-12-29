import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  // public/assets holds the pictures, so the built code gets its own folder.
  build: {
    assetsDir: "build",
    copyPublicDir: !isSsrBuild,
    rollupOptions: isSsrBuild ? {} : { input: ["index.html", "compact/index.html"] },
  },
}));
