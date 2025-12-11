import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { WebSocketServer } from "./websocket";

let wsServer: WebSocketServer | null = null;

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  wsServer = new WebSocketServer(httpServer);
  
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  return httpServer;
}
