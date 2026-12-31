import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [tailwindcss(), reactRouter()],
  resolve: {
    tsconfigPaths: true,
  },
  optimizeDeps: {
    entries: ["app/**/*.{ts,tsx}"],
    include: ["@base-ui/react/button", "class-variance-authority"],
  },
  server: {
    proxy: {
      "/api/": {
        target: "http://localhost:3000", 
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },
});
 