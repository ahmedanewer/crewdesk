import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import cors from "cors";
import express from "express";
import { WebSocketServer, WebSocket } from "ws";
import { acpBridge } from "./protocols/cli-discovery.js";
import { handleDeskLinkRpc } from "./protocols/protocol.js";
import { createAppContainer } from "./app/container.js";
import type { CrewDeskDatabase } from "./storage/database.js";
import type { AutomationEngine } from "./agents/automations.js";
import type { BotComputerManager } from "./computer/bot-computer.js";
import type { BotOrchestrator } from "./agents/orchestrator.js";
import type { PermissionBroker } from "./agents/permissions.js";
import type { ProactiveEngine } from "./agents/proactive.js";
import type { RoutineScheduler } from "./agents/scheduler.js";
import { createApiRouter } from "./http/router.js";
import { createStandupRouter } from "./http/standup.routes.js";

export interface CrewDeskServerHandle {
  port: number;
  dataDir: string;
  db: CrewDeskDatabase;
  computer: BotComputerManager;
  permissions: PermissionBroker;
  orchestrator: BotOrchestrator;
  scheduler: RoutineScheduler;
  proactiveEngine: ProactiveEngine;
  automationEngine: AutomationEngine;
  close: () => Promise<void>;
}

export async function createCrewDeskServer(options?: {
  port?: number;
  dataDir?: string;
}): Promise<CrewDeskServerHandle> {
  const port = options?.port ?? Number(process.env.CREWDESK_PORT || 43110);
  const dataDir =
    options?.dataDir ||
    process.env.CREWDESK_DATA_DIR ||
    path.join(os.homedir(), ".crewdesk");

  const container = createAppContainer(dataDir);
  const {
    db,
    eventBus,
    emitEvent,
    computer,
    permissions,
    orchestrator,
    scheduler,
    proactiveEngine,
    automationEngine,
    meetingEngine,
    brain,
    docs,
    tts,
    voices,
    standup,
  } = container;

  const app = express();
  app.use(cors());
  app.use(express.json({ limit: "10mb" }));

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: "/ws" });

  wss.on("connection", (ws) => {
    eventBus.registerClient(ws);
    ws.send(JSON.stringify({ event: "deskLink.ready", payload: { protocol: "DeskLink/1.0" } }));

    ws.on("message", async (raw) => {
      try {
        const msg = JSON.parse(raw.toString("utf8"));
        if (msg?.method) {
          const isAcpMethod =
            msg.method === "initialize" ||
            String(msg.method).startsWith("session/");
          const notify = (m: unknown) => {
            if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(m));
          };
          const resp = isAcpMethod
            ? await acpBridge.handleIncomingAcpRpc(
                db,
                msg,
                async (botId, prompt, overrides, onEvent) =>
                  orchestrator
                    .handleUserMessage({
                      targetType: "bot",
                      targetId: botId,
                      content: prompt,
                      senderName: "ACP IDE Client",
                      overrideModel: overrides?.model,
                      onEvent,
                    })
                    .then((r) => ({ content: r.replies[0]?.content || "" })),
                notify
              )
            : await handleDeskLinkRpc(db, msg, async (botId, prompt) =>
                orchestrator.handleUserMessage({
                  targetType: "bot",
                  targetId: botId,
                  content: prompt,
                  senderName: "DeskLink WebSocket Client",
                })
              );
          if (resp) ws.send(JSON.stringify(resp));
        }
      } catch {
        // Ignore malformed WS frames
      }
    });
  });

  app.use("/api", createStandupRouter({ db, brain, docs, tts, voices, standup, emitEvent }));
  app.use(
    "/api",
    createApiRouter({
      db,
      computer,
      permissions,
      orchestrator,
      scheduler,
      automationEngine,
      proactiveEngine,
      meetingEngine,
      emitEvent,
    })
  );

  // Serve built frontend static bundle when available
  const distDir = path.resolve(__dirname, "..", "dist");
  if (fs.existsSync(path.join(distDir, "index.html"))) {
    app.use(express.static(distDir));
    app.get("/{*splat}", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  await new Promise<void>((resolve) => {
    server.listen(port, "127.0.0.1", () => resolve());
  });

  const addr = server.address();
  const actualPort = typeof addr === "object" && addr ? addr.port : port;

  return {
    port: actualPort,
    dataDir,
    db,
    computer,
    permissions,
    orchestrator,
    scheduler,
    proactiveEngine,
    automationEngine,
    close: async () => {
      wss.close();
      await new Promise<void>((resolve) => server.close(() => resolve()));
      await container.shutdown();
    },
  };
}

const entryArg = process.argv[1] ? path.resolve(process.argv[1]) : "";
const isMain =
  (typeof require !== "undefined" && typeof module !== "undefined" && require.main === module) ||
  entryArg.endsWith(path.join("server", "main.ts")) ||
  entryArg.endsWith(path.join("dist-server", "main.js"));

if (isMain) {
  createCrewDeskServer()
    .then((handle) => {
      console.log(`[CrewDesk DeskLink Server] Listening on http://127.0.0.1:${handle.port} (dataDir: ${handle.dataDir})`);
    })
    .catch((err) => {
      console.error("[CrewDesk Server] Failed to start:", err);
      process.exit(1);
    });
}
