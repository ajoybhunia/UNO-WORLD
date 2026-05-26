import { Hono } from "https://deno.land/x/hono@v3.3.4/mod.ts";
import { setupWebsocket } from "./websocket.ts";

const app = new Hono();

app.use("*", async (c, next) => {
  await next();
  c.header("Access-Control-Allow-Origin", "*");
  c.header("Access-Control-Allow-Methods", "GET,HEAD,POST,OPTIONS");
  c.header("Access-Control-Allow-Headers", "*");
});

app.options("/:path*", (c) => {
  const headers = new Headers();
  headers.set("Access-Control-Allow-Origin", "*");
  headers.set("Access-Control-Allow-Methods", "GET,HEAD,POST,OPTIONS");
  headers.set("Access-Control-Allow-Headers", "*");
  return c.text("OK", { headers });
});

app.get("/", (c) => c.text("UNO backend running"));

app.get("/ws", (c) => {
  const { response, socket } = Deno.upgradeWebSocket(c.req.raw);
  setupWebsocket(socket);
  return response;
});

Deno.serve({ port: 8080 }, app.fetch);
