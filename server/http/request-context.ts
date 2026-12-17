import type { NextFunction, Request, Response } from "express";
import type { CrewDeskDatabase } from "../storage/database.js";
import type { AutomationEngine } from "../agents/automations.js";
import type { BotComputerManager } from "../computer/bot-computer.js";
import type { MeetingAndVoiceEngine } from "../meetings/meetings.js";
import type { BotOrchestrator } from "../agents/orchestrator.js";
import type { PermissionBroker } from "../agents/permissions.js";
import type { ProactiveEngine } from "../agents/proactive.js";
import type { RoutineScheduler } from "../agents/scheduler.js";

export interface ApiRouteContext {
  db: CrewDeskDatabase;
  computer: BotComputerManager;
  permissions: PermissionBroker;
  orchestrator: BotOrchestrator;
  scheduler: RoutineScheduler;
  automationEngine: AutomationEngine;
  proactiveEngine: ProactiveEngine;
  meetingEngine: MeetingAndVoiceEngine;
  emitEvent: (event: string, payload: unknown) => void;
}

export type AsyncRouteHandler = (
  req: Request<Record<string, string>>,
  res: Response,
  next: NextFunction
) => Promise<unknown> | unknown;

export function asyncHandler(fn: AsyncRouteHandler) {
  return (req: Request<Record<string, string>>, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
