import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const backend = "http://localhost:3300";

export default defineConfig({
  plugins: [react()],
  server: {
    allowedHosts: [".ngrok-free.dev"], // let ngrok open the dev server
    // Send backend requests on to the backend, so one ngrok link is enough for both
    proxy: {
      "/users/": backend,
      "/verify/": backend,
      "/upload/": backend,
      "/socket.io": { target: backend, ws: true },
    },
  },
});
