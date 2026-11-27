import { defineConfig, type Connect, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import {
  prepareBookingIndexHtml,
  stripRuntimeCrossOrigin,
} from "./src/widgets/booking/indexHtml";

/** Убирает crossorigin. Имя скрипта остаётся index-<hash>.js. */
function bookingIndexHtml(): Plugin {
  return {
    name: "booking-index-html",
    apply: "build",
    enforce: "post",
    transformIndexHtml: {
      order: "post",
      handler(html) {
        return prepareBookingIndexHtml(html);
      },
    },
    renderChunk(code) {
      const next = stripRuntimeCrossOrigin(code);
      if (next === code) return null;
      return { code: next, map: null };
    },
  };
}

function isIndexDocument(url: string | undefined): boolean {
  const path = (url ?? "").split("?")[0];
  if (path.includes("/assets/")) return false;
  return path === "/" || path.endsWith("/") || path.endsWith("/index.html");
}

/** index.html не кешируется. Файлы index-<hash>.js браузер может хранить: имя меняется вместе со сборкой. */
function indexHtmlNoCache(): Plugin {
  const apply: Connect.NextHandleFunction = (req, res, next) => {
    if (isIndexDocument(req.url)) {
      res.setHeader("Cache-Control", "no-cache");
    }
    next();
  };
  return {
    name: "index-html-no-cache",
    configureServer(server) {
      server.middlewares.use(apply);
    },
    configurePreviewServer(server) {
      server.middlewares.use(apply);
    },
  };
}

export default defineConfig({
  plugins: [react(), bookingIndexHtml(), indexHtmlNoCache()],
  server: {
    host: "127.0.0.1",
    port: 5173,
  },
  build: {
    sourcemap: true,
    // Иначе Vite сам вставляет <link rel="modulepreload" crossorigin>,
    // и iPhone снова может не открыть скрипт со второго раза.
    modulePreload: false,
    rollupOptions: {
      output: {
        entryFileNames: "assets/[name]-[hash].js",
        chunkFileNames: "assets/[name]-[hash].js",
        assetFileNames: "assets/[name]-[hash][extname]",
      },
    },
  },
});
