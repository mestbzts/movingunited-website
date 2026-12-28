import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";


// https://vitejs.dev/config/
export default defineConfig(({ mode, isSsrBuild }) => ({
  // Bundle dependencies into the build-time renderer.
  ssr: isSsrBuild ? { noExternal: true } : undefined,
  // Empty partner slots show while developing and on Vercel previews, never on the live site.
  define: {
    __SHOW_PARTNER_SLOTS__: JSON.stringify(mode === "development" || process.env.VERCEL_ENV === "preview"),
  },
  server: {
    historyApiFallback: true,
    host: "::",
    port: 8080,
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
