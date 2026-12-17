import express, { type NextFunction, type Request, type Response, type Router } from "express";
import type { ApiRouteContext } from "./request-context.js";
import { createBotCapabilitiesRouter } from "./domains/capabilities.routes.js";
import { createIntegrationsRouter } from "./domains/integrations.routes.js";
import { createRuntimeRouter } from "./domains/runtime.routes.js";
import { createSystemRouter } from "./domains/system.routes.js";
import { createTasksCrmRouter } from "./domains/tasks-crm.routes.js";
import { createWorkspaceRouter } from "./domains/workspace.routes.js";

/**
 * Composes all domain API route modules under `/api`.
 * New domains can be registered here without bloating a single file.
 */
export function createApiRouter(ctx: ApiRouteContext): Router {
  const router = express.Router();

  router.use(createSystemRouter(ctx));
  router.use(createWorkspaceRouter(ctx));
  router.use(createTasksCrmRouter(ctx));
  router.use(createBotCapabilitiesRouter(ctx));
  router.use(createRuntimeRouter(ctx));
  router.use(createIntegrationsRouter(ctx));

  // Centralized fallback error handler for async route modules
  router.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const message = err instanceof Error ? err.message : String(err);
    if (!res.headersSent) {
      res.status(500).json({ error: message });
    }
  });

  return router;
}
