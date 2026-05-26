import { Hono } from "https://deno.land/x/hono@v3.3.4/mod.ts";

export function createRoutes() {
  const app = new Hono();

  app.get("/", (c) => c.text("UNO backend running"));

  return app;
}
