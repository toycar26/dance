import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";
import { agentApiPlugin } from "./server/agent.mjs";
import { panhuMediaPlugin } from "./server/shows.mjs";

export default defineConfig({
  plugins: [agentApiPlugin(), panhuMediaPlugin(), react()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    host: "127.0.0.1",
    port: 5173,
    watch: {
      // 成片体积大，不交给文件监视。开发服务器启动时仍会把它登记进 public 目录。
      ignored: ["**/database/**", "**/*.mp4"],
    },
  },
  preview: {
    host: "127.0.0.1",
    port: 4173,
  },
});
